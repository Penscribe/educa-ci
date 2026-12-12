import {redirect,notFound} from "next/navigation";import Link from "next/link";
import {serveur} from "@/lib/supabase";import {admin} from "@/lib/admin";import Minuteur from "./Minuteur";import {demarrer,terminer} from "../actions";
const appr=n=>n>=16?"Très bien":n>=14?"Bien":n>=12?"Assez bien":n>=10?"Passable":"À retravailler";
export default async function Epreuve({params,searchParams:sp}){
const s=serveur();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/enfant/connexion");
const {data:p}=await s.from("profils").select("role,classe").eq("id",user.id).single();if(p?.role!=="eleve"||p.classe!=="CM2")redirect("/eleve");
const {data:ep}=await s.from("epreuves").select("id,titre,duree_min").eq("id",params.id).eq("publie",true).maybeSingle();if(!ep)notFound();
let {data:cur}=await s.from("passages").select("id,debut").eq("eleve_id",user.id).eq("epreuve_id",ep.id).is("fin",null).maybeSingle();
if(cur){const fin=new Date(cur.debut).getTime()+ep.duree_min*60000;if(Date.now()>fin+600000){await admin().from("passages").update({fin:new Date().toISOString(),abandon:true}).eq("id",cur.id);cur=null}}
const {data:qs}=await s.from("epreuve_questions").select("id,matiere_id,enonce,choix,matieres(nom)").eq("epreuve_id",ep.id).order("id");
const retour=<Link href="/eleve/cepe" className="font-bold text-ciel">← Examens blancs</Link>;
if(cur){const reste=Math.max(0,Math.floor((new Date(cur.debut).getTime()+ep.duree_min*60000-Date.now())/1000));
return <main className="mx-auto max-w-2xl p-6"><Minuteur reste={reste} formId="examen"/><h1 className="mt-4 font-titre text-2xl font-extrabold">{ep.titre}</h1>
<form id="examen" action={terminer} className="mt-4 space-y-5"><input type="hidden" name="passage" value={cur.id}/>
{qs?.map((q,i)=><fieldset key={q.id} className="rounded-3xl bg-white p-5"><legend className="px-1 font-bold"><span className="text-ciel">{q.matieres?.nom}</span> · {i+1}. {q.enonce}</legend>
{q.choix.map((o,j)=><label key={j} className="mt-2 block cursor-pointer rounded-2xl border-2 border-brume p-3 text-lg has-[:checked]:border-ciel has-[:checked]:bg-ciel has-[:checked]:text-white"><input type="radio" name={`q_${q.id}`} value={j} className="mr-2"/>{o}</label>)}</fieldset>)}
<button className="w-full rounded-2xl bg-menthe py-4 font-titre text-xl font-bold text-white">Rendre ma copie</button></form></main>}
if(sp.resultat){
const {data:r}=await s.from("passages").select("note,details,hors_temps").eq("eleve_id",user.id).eq("epreuve_id",ep.id).eq("abandon",false).not("fin","is",null).order("fin",{ascending:false}).limit(1).maybeSingle();
if(r){const {data:cor}=await admin().from("epreuve_corriges").select("*").in("question_id",(qs??[]).map(q=>q.id));const nm=id=>qs?.find(q=>q.matiere_id===Number(id))?.matieres?.nom;
return <main className="mx-auto max-w-2xl p-6">{retour}<h1 className="mt-3 font-titre text-3xl font-extrabold">{ep.titre}</h1>
<section className="mt-4 rounded-3xl bg-white p-6 text-center"><p className="font-titre text-5xl font-extrabold text-ciel">{Number(r.note)}/20</p><p className="mt-1 text-xl font-bold">{appr(Number(r.note))}</p>
{r.hors_temps&&<p className="mt-2 rounded-xl bg-soleil/30 p-2">Temps dépassé : cette note ne compte pas dans tes statistiques.</p>}
<div className="mt-4 flex justify-center gap-6">{Object.entries(r.details?.par??{}).map(([id,m])=><p key={id}><b>{nm(id)}</b><br/>{Math.round(m.g/m.t*200)/10}/20</p>)}</div></section>
<h2 className="mt-6 font-titre text-xl font-bold">La correction</h2>
{qs?.map((q,i)=>{const k=cor?.find(x=>x.question_id===q.id);const ok=r.details?.rep?.[q.id]===k?.bonne_reponse;return <div key={q.id} className="mt-3 rounded-2xl bg-white p-4"><p className="font-bold">{ok?"✅":"❌"} {i+1}. {q.enonce}</p>{!ok&&<p>Bonne réponse : <b>{q.choix[k?.bonne_reponse]}</b>. {k?.explication}</p>}</div>})}</main>}}
return <main className="mx-auto max-w-2xl p-6">{retour}<h1 className="mt-3 font-titre text-3xl font-extrabold">{ep.titre}</h1>
<div className="mt-4 rounded-3xl bg-white p-6"><p className="text-lg">⏱ {ep.duree_min} minutes · {qs?.length??0} questions</p>
<p className="mt-2">Le chronomètre démarre dès que tu appuies sur le bouton. Quand le temps est écoulé, ta copie est rendue automatiquement. Bonne chance !</p>
{qs?.length?<form action={demarrer} className="mt-4"><input type="hidden" name="epreuve" value={ep.id}/><button className="rounded-2xl bg-soleil px-8 py-4 font-titre text-xl font-bold">Commencer l'examen</button></form>:<p className="mt-3">Cet examen n'a pas encore de questions.</p>}</div></main>}
