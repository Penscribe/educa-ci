# EDUCA CI
Architecture : Next.js (interface) + FastAPI (IA, dossier ai-service) + Supabase.
## Service IA
cd ai-service && python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt && cp .env.example .env
uvicorn main:app --reload   # puis exporter les variables du .env
## Interface
npm install, copier .env.example en .env.local (SERVICE_SECRET identique des deux côtés), npm run dev
## Supabase
Exécuter supabase/schema.sql dans le SQL Editor.
## Service IA avec Podman (alternative au venv)
cd ai-service
podman machine init && podman machine start   # une seule fois sur Mac
podman build -t educa-ia .
podman run --rm -p 8000:8000 --env-file .env educa-ia
## Comptes parents et enfants
Exécuter aussi supabase/schema2.sql. Ajouter SUPABASE_SERVICE_ROLE_KEY (clé Secret, serveur uniquement) et CHILD_AUTH_SECRET dans .env.local.
Pour créer un administrateur : dans Supabase, table profils, passer role à admin pour votre compte.
