import Link from "next/link";import {notFound} from "next/navigation";
import {exigerAdmin} from "@/lib/garde";import {admin} from "@/lib/admin";
import {basculerEpreuve,supprimerEpreuve,ajouterQuestion,supprimerQuestion,genererQuestions} from "../actions";
const ch="mt-1 w-full rounded-xl border p-2";
export default async function EpreuveAdmin({params,searchParams:sp}){
await exigerAdmin();const a=admin();
const {data:e}=await a.from("epreuves").select("*").eq("id",params.id).single();if(!e)notFound();
const [{data:mat},{data:qs}]=await Promise.all([a.from("matieres").select("id,nom").order("id"),a.from("epreuve_questions").select("id,matiere_id,enonce,choix,points").eq("epreuve_id",e.id).order("id")]);
const {data:cor}=qs?.length?await a.from("epreuve_corriges").select("*").in("question_id",qs.map(q=>q.id)):{data:[]};
const nom=id=>mat?.find(m=>m.id===id)?.nom;
const sel=<select name="matiere" className={ch}>{mat?.map(m=><option key={m.id} value={m.id}>{m.nom}</option>)}</select>;
return <main className="mx-auto max-w-3xl p-6"><Link href="/admin/cepe" className="font-bold text-ciel">← Examens blancs</Link>
<h1 className="mt-3 font-titre text-3xl font-extrabold">{e.titre}</h1><p>{e.duree_min} minutes · <b>{e.publie?"publié (visible par les CM2)":"brouillon"}</b></p>
{sp.ok&&<p className="mt-3 rounded-2xl bg-menthe p-3 font-bold text-white">{sp.ok}</p>}{sp.erreur&&<p role="alert" className="mt-3 rounded-2xl bg-soleil/30 p-3 font-bold">{sp.erreur}</p>}
<form action={basculerEpreuve} className="mt-3"><input type="hidden" name="id" value={e.id}/><button className="rounded-xl bg-ciel px-4 py-2 font-bold text-white">{e.publie?"Retirer l'examen":"Publier l'examen"}</button></form>
<h2 className="mt-6 font-titre text-2xl font-bold">Questions ({qs?.length??0})</h2>
<div className="mt-3 space-y-3">{qs?.map(q=>{const k=cor?.find(x=>x.question_id===q.id);return <div key={q.id} className="rounded-3xl bg-white p-4"><p className="font-bold"><span className="text-ciel">{nom(q.matiere_id)}</span> · {q.enonce} ({q.points} pt)</p>
<ul>{q.choix.map((o,i)=><li key={i}>{i===k?.bonne_reponse?"✅":"▫️"} {o}</li>)}</ul>{k?.explication&&<p className="text-sm">{k.explication}</p>}
<form action={supprimerQuestion} className="mt-2"><input type="hidden" name="id" value={q.id}/><button className="rounded-xl bg-soleil/40 px-3 py-1 font-bold">Supprimer</button></form></div>})}</div>
<section className="mt-6 rounded-3xl bg-nuit p-5 text-white"><h3 className="font-titre text-xl font-bold">Ajouter une question</h3>
<form action={ajouterQuestion} className="mt-3 grid gap-2 text-nuit"><input type="hidden" name="epreuve" value={e.id}/>{sel}
<input name="enonce" required maxLength={500} placeholder="Question" className={ch}/>
{[1,2,3,4].map(i=><input key={i} name={"c"+i} required={i<3} maxLength={120} placeholder={`Choix ${i}${i>2?" (facultatif)":""}`} className={ch}/>)}
<select name="bonne" className={ch}>{[1,2,3,4].map(i=><option key={i} value={i}>Bonne réponse : choix {i}</option>)}</select>
<input name="points" type="number" min={1} max={5} defaultValue={1} className={ch} aria-label="Points"/><input name="explication" maxLength={300} placeholder="Explication de la correction" className={ch}/>
<button className="rounded-xl bg-soleil py-2 font-bold">Ajouter</button></form></section>
<section className="mt-4 rounded-3xl bg-white p-5"><h3 className="font-titre text-xl font-bold">Générer avec l'IA</h3><p className="text-sm">L'examen reste en brouillon tant que tu ne l'as pas relu et publié.</p>
<form action={genererQuestions} className="mt-3 flex flex-wrap gap-2"><input type="hidden" name="epreuve" value={e.id}/>{sel}<input name="theme" required maxLength={120} placeholder="Thème" className={ch+" flex-1"}/><select name="nombre" className="rounded-xl border p-2">{[1,2,3,4,5].map(i=><option key={i}>{i}</option>)}</select><button className="rounded-xl bg-ciel px-4 py-2 font-bold text-white">Générer</button></form></section>
<details className="mt-6"><summary className="cursor-pointer font-bold text-soleil">Supprimer cet examen</summary><form action={supprimerEpreuve} className="mt-2"><input type="hidden" name="id" value={e.id}/><button className="rounded-xl bg-soleil px-4 py-2 font-bold">Oui, supprimer l'examen et les copies des élèves</button></form></details></main>}
