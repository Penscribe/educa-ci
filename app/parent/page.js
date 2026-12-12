import {redirect} from "next/navigation";
import {serveur} from "@/lib/supabase";
import {ajouterEnfant,modifierEnfant,reinitialiserCode,deconnexion} from "./actions";
const C=["CP1","CP2","CE1","CE2","CM1","CM2"];const ch="mt-1 w-full rounded-xl border p-2";
const moy=l=>l.length?Math.round(l.reduce((s,x)=>s+x,0)/l.length):null;
function stats(a){const par={};a.filter(x=>x.score!=null).forEach(x=>{(par[x.matieres?.nom||"Autre"]??=[]).push(x.score)});
const mat=Object.entries(par).map(([n,l])=>({n,m:moy(l),k:l.length}));
return {moyenne:moy(a.filter(x=>x.score!=null).map(x=>x.score)),mat,exos:a.filter(x=>x.type==="exercice"||x.type==="cepe").length,min:Math.round(a.reduce((s,x)=>s+(x.duree_sec||0),0)/60),diff:mat.filter(x=>x.k>=2&&x.m<50).map(x=>x.n)}}
export default async function Parent({searchParams:sp}){
const s=serveur();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/parent/acces");
const {data:me}=await s.from("profils").select("role,prenom").eq("id",user.id).single();
if(!me)redirect("/parent/acces");if(me.role==="eleve")redirect("/eleve");
const {data:enf}=await s.from("profils").select("id,prenom,nom,classe,etablissement,identifiant,points").eq("parent_id",user.id).order("created_at");
const ids=(enf??[]).map(e=>e.id);
const {data:acts}=ids.length?await s.from("activites").select("eleve_id,type,score,duree_sec,matieres(nom)").in("eleve_id",ids):{data:[]};
return <main className="mx-auto max-w-4xl p-6"><div className="flex items-center justify-between"><h1 className="font-titre text-3xl font-extrabold">Bonjour {me.prenom}</h1>
<form action={deconnexion}><button className="rounded-xl bg-white px-4 py-2 font-bold">Se déconnecter</button></form></div>
{sp.cree&&<p className="mt-4 rounded-2xl bg-menthe p-4 font-bold text-white">Compte de {sp.p} créé. Identifiant : {sp.cree}. Note-le avec le code secret choisi.</p>}
{sp.ok&&<p className="mt-4 rounded-2xl bg-menthe p-3 font-bold text-white">{sp.ok}</p>}
{sp.erreur&&<p role="alert" className="mt-4 rounded-2xl bg-soleil/30 p-3 font-bold">{sp.erreur}</p>}
<div className="mt-6 space-y-5">{(enf??[]).map(e=>{const st=stats((acts??[]).filter(a=>a.eleve_id===e.id));return(
<section key={e.id} className="rounded-3xl bg-white p-5"><h2 className="font-titre text-2xl font-bold">{e.prenom} {e.nom} · {e.classe}</h2>
<p className="text-sm">Identifiant : <b>{e.identifiant}</b> · ⭐ {e.points??0} points</p>
{st.exos+st.mat.length===0?<p className="mt-3">Aucune activité pour l'instant. Les résultats apparaîtront ici dès que {e.prenom} fera des exercices.</p>:
<div className="mt-3 grid gap-3 sm:grid-cols-3"><p><b>Moyenne</b><br/>{st.moyenne??"–"}/100</p><p><b>Exercices réalisés</b><br/>{st.exos}</p><p><b>Temps d'apprentissage</b><br/>{st.min} min</p></div>}
{st.mat.map(m=><div key={m.n} className="mt-2"><div className="flex justify-between text-sm"><span>{m.n}</span><span>{m.m}/100</span></div><div className="h-2 rounded-full bg-brume"><div className="h-2 rounded-full bg-menthe" style={{width:`${m.m}%`}}/></div></div>)}
{st.diff.length>0&&<p className="mt-3 rounded-xl bg-soleil/20 p-3">À renforcer : <b>{st.diff.join(", ")}</b></p>}
<details className="mt-4"><summary className="cursor-pointer font-bold text-ciel">Modifier ou changer le code</summary>
<form action={modifierEnfant} className="mt-3 grid gap-2 sm:grid-cols-2"><input type="hidden" name="id" value={e.id}/>
<input name="prenom" defaultValue={e.prenom} required maxLength={40} className={ch} aria-label="Prénom"/><input name="nom" defaultValue={e.nom??""} maxLength={40} className={ch} aria-label="Nom"/>
<select name="classe" defaultValue={e.classe} className={ch} aria-label="Classe">{C.map(c=><option key={c}>{c}</option>)}</select><input name="etablissement" defaultValue={e.etablissement??""} maxLength={80} className={ch} aria-label="Établissement"/>
<button className="rounded-xl bg-ciel py-2 font-bold text-white sm:col-span-2">Enregistrer</button></form>
<form action={reinitialiserCode} className="mt-3 flex gap-2"><input type="hidden" name="id" value={e.id}/><input name="code" required inputMode="numeric" pattern="\d{4}" maxLength={4} placeholder="Nouveau code (4 chiffres)" className={ch}/><button className="rounded-xl bg-soleil px-4 font-bold">Changer</button></form></details></section>)})}</div>
<section className="mt-8 rounded-3xl bg-nuit p-6 text-white"><h2 className="font-titre text-2xl font-bold">Ajouter un enfant</h2>
<form action={ajouterEnfant} className="mt-3 grid gap-3 sm:grid-cols-2 text-nuit">
<input name="prenom" required maxLength={40} placeholder="Prénom" className={ch}/><input name="nom" maxLength={40} placeholder="Nom (facultatif)" className={ch}/>
<select name="classe" required className={ch}>{C.map(c=><option key={c}>{c}</option>)}</select><input name="etablissement" maxLength={80} placeholder="Établissement (facultatif)" className={ch}/>
<input name="code" required inputMode="numeric" pattern="\d{4}" maxLength={4} placeholder="Code secret à 4 chiffres" className={ch}/>
<button className="rounded-xl bg-soleil py-2 font-bold">Créer le compte</button></form></section></main>}
