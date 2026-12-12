"use server";
import {redirect} from "next/navigation";
import {serveur} from "@/lib/supabase";import {admin} from "@/lib/admin";
async function eleveCM2(){const s=serveur();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/enfant/connexion");
const {data:p}=await s.from("profils").select("role,classe,points").eq("id",user.id).single();if(p?.role!=="eleve"||p.classe!=="CM2")redirect("/eleve");return {s,user,p}}
export async function demarrer(f){
const {s,user}=await eleveCM2();const id=Number(f.get("epreuve"));
const {data:ep}=await s.from("epreuves").select("id").eq("id",id).eq("publie",true).maybeSingle();if(!ep)redirect("/eleve/cepe");
await admin().from("passages").insert({eleve_id:user.id,epreuve_id:id});
redirect(`/eleve/cepe/${id}`)}
export async function terminer(f){
const {s,user,p}=await eleveCM2();const a=admin();
const {data:ps}=await a.from("passages").select("id,epreuve_id,debut").eq("id",Number(f.get("passage"))).eq("eleve_id",user.id).is("fin",null).maybeSingle();
if(!ps)redirect("/eleve/cepe");
const {data:ep}=await a.from("epreuves").select("duree_min").eq("id",ps.epreuve_id).single();
const {data:qs}=await a.from("epreuve_questions").select("id,matiere_id,points").eq("epreuve_id",ps.epreuve_id);
const {data:cor}=await a.from("epreuve_corriges").select("question_id,bonne_reponse").in("question_id",(qs??[]).map(q=>q.id));
const rep={},par={};let tot=0,gain=0;
for(const q of qs??[]){const v=f.get("q_"+q.id);rep[q.id]=v===null?null:Number(v);
const ok=rep[q.id]===cor?.find(k=>k.question_id===q.id)?.bonne_reponse;const m=(par[q.matiere_id]??={g:0,t:0});m.t+=q.points;tot+=q.points;if(ok){m.g+=q.points;gain+=q.points}}
const note=tot?Math.round(gain/tot*200)/10:0;
const ecoule=Math.round((Date.now()-new Date(ps.debut).getTime())/1000);const hors=ecoule>ep.duree_min*60+120;
await a.from("passages").update({fin:new Date().toISOString(),note,hors_temps:hors,details:{rep,par}}).eq("id",ps.id);
if(!hors){
await a.from("activites").insert(Object.entries(par).map(([mid,m],i)=>({eleve_id:user.id,matiere_id:Number(mid),type:"cepe",score:Math.round(100*m.g/m.t),duree_sec:i===0?Math.min(ecoule,ep.duree_min*60):0,details:{passage:ps.id}})));
await a.from("profils").update({points:(p.points??0)+Math.round(note*5)}).eq("id",user.id);
const {data:bs}=await a.from("badges").select("nom").eq("eleve_id",user.id);const a1=n=>bs?.some(b=>b.nom===n);
const nv=[];if(!a1("Premier examen blanc"))nv.push("Premier examen blanc");if(note>=14&&!a1("Mention Bien"))nv.push("Mention Bien");
if(nv.length)await a.from("badges").insert(nv.map(nom=>({eleve_id:user.id,nom})))}
redirect(`/eleve/cepe/${ps.epreuve_id}?resultat=1`)}
