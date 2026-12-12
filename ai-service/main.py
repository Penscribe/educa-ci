"""Service IA d'EDUCA CI : répétiteur, photo des devoirs, génération d'exercices."""
import hmac, json, logging, os, time
from collections import defaultdict
from typing import Literal, Optional

from fastapi import Depends, FastAPI, Header, HTTPException
from openai import OpenAI
from pydantic import BaseModel, Field

log = logging.getLogger("uvicorn.error")
app = FastAPI(title="EDUCA CI - service IA")
client = OpenAI(api_key=os.getenv("AI_API_KEY") or "absente", base_url=os.getenv("AI_BASE_URL"))
MODELE = os.getenv("AI_MODEL", "gemini-3.5-flash-lite")
LIMITE = int(os.getenv("LIMITE_PAR_JOUR", "30"))
Classe = Literal["CP1", "CP2", "CE1", "CE2", "CM1", "CM2"]
_usage: dict = defaultdict(lambda: [0, 0])  # eleve -> [jour, compteur] (remis à zéro au redémarrage)


def verifier(x_service_secret: str = Header(default="")):
    secret = os.getenv("SERVICE_SECRET", "")
    if not secret or not hmac.compare_digest(x_service_secret, secret):
        raise HTTPException(401, "Accès refusé.")


def quota(eleve_id: str):
    jour = int(time.time() // 86400)
    u = _usage[eleve_id]
    if u[0] != jour:
        u[0], u[1] = jour, 0
    if u[1] >= LIMITE:
        raise HTTPException(429, "Tu as atteint ta limite du jour. Reviens demain !")
    u[1] += 1


def systeme(classe: str) -> str:
    return (
        f"Tu es un répétiteur bienveillant pour un élève ivoirien de {classe} (programme du primaire de Côte d'Ivoire). "
        "Phrases courtes, mots simples, exemples ivoiriens (FCFA, marché, attiéké). "
        "Si une image est fournie, réponds ainsi : 1) Consigne reformulée 2) Explication progressive "
        "3) Méthode 4) Correction 5) Exercice similaire. N'aborde que le travail scolaire. Réponds en français. "
        "Écris en texte simple, sans titres Markdown ni lignes de séparation, et évite les comparaisons forcées. "
        "Si l'écriture de l'élève est difficile à lire, dis-le et donne seulement la correction attendue, sans inventer ce qu'il a écrit."
    )


def appeler(messages, max_tokens: int = 900, **kw) -> str:
    try:
        r = client.chat.completions.create(model=MODELE, messages=messages, max_tokens=max_tokens, **kw)
        return r.choices[0].message.content or ""
    except Exception as e:
        log.error("Erreur du fournisseur IA (modèle=%s) : %s", MODELE, e)
        raise HTTPException(502, "Le répétiteur est indisponible, réessaie dans un instant.")


class DemandeTuteur(BaseModel):
    eleve_id: str
    classe: Classe
    question: Optional[str] = Field(default=None, max_length=2000)
    image: Optional[str] = Field(default=None, max_length=6_000_000)  # data URL


@app.post("/tutor", dependencies=[Depends(verifier)])
def tuteur(d: DemandeTuteur):
    if not d.question and not d.image:
        raise HTTPException(400, "Écris une question ou ajoute une photo.")
    quota(d.eleve_id)
    contenu = [{"type": "text", "text": d.question or "Analyse cet exercice."}]
    if d.image:
        contenu.append({"type": "image_url", "image_url": {"url": d.image}})
    rep = appeler([{"role": "system", "content": systeme(d.classe)}, {"role": "user", "content": contenu}])
    return {"reponse": rep}


class DemandeExercices(BaseModel):
    eleve_id: str
    classe: Classe
    matiere: str = Field(max_length=40)
    theme: str = Field(max_length=120)
    nombre: int = Field(default=3, ge=1, le=5)


@app.post("/exercices", dependencies=[Depends(verifier)])
def exercices(d: DemandeExercices):
    quota(d.eleve_id)
    consigne = (
        f"Crée {d.nombre} questions à choix multiples de {d.matiere} sur « {d.theme} » pour la classe {d.classe}. "
        'Réponds UNIQUEMENT en JSON : {"exercices":[{"enonce":"...","choix":["...","...","..."],"bonne_reponse":0,"explication":"..."}]} '
        "avec 3 choix. bonne_reponse est la position (0, 1 ou 2) de la bonne réponse et doit varier d'une question à l'autre."
    )
    txt = appeler([{"role": "system", "content": systeme(d.classe)}, {"role": "user", "content": consigne}], max_tokens=1800)
    try:
        return json.loads(txt.strip().removeprefix("```json").removesuffix("```").strip())
    except ValueError:
        raise HTTPException(502, "Les exercices n'ont pas pu être générés, réessaie.")


@app.get("/sante")
def sante():
    return {"ok": True}
