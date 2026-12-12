import Link from "next/link";import {notFound} from "next/navigation";
import {exigerAdmin} from "@/lib/garde";import {admin} from "@/lib/admin";
import {modifierCours,supprimerCours,ajouterExercice,basculerPublication,supprimerExercice,genererExercices} from "../../actions";
const C=["CP1","CP2","CE1","CE2","CM1","CM2"];const ch="mt-1 w-full rounded-xl border p-2";
export default async function CoursAdmin({params,searchParams:sp}){
await exigerAdmin();const a=admin();
const {data:c}=await a.from("cours").select("*").eq("id",params.id).single();if(!c)notFound();
const [{data:mat},{data:ex}]=await Promise.all([a.from("matieres").select("id,nom").order("id"),a.from("exercices").select("id,enonce,choix,publie").eq("cours_id",c.id).order("id")]);
const {data:cor}=ex?.length?await a.from("corriges").select("*").in("exercice_id",ex.map(e=>e.id)):{data:[]};
return <main className="mx-auto max-w-3xl p-6"><Link href="/admin" className="font-bold text-ciel">← Administration</Link>
<h1 className="mt-3 font-titre text-3xl font-extrabold">{c.titre}</h1>
{sp.ok&&<p className="mt-3 rounded-2xl bg-menthe p-3 font-bold text-white">{sp.ok}</p>}{sp.erreur&&<p role="alert" className="mt-3 rounded-2xl bg-soleil/30 p-3 font-bold">{sp.erreur}</p>}
<form action={modifierCours} className="mt-4 grid gap-3 rounded-3xl bg-white p-5 sm:grid-cols-2"><input type="hidden" name="id" value={c.id}/>
<select name="classe" defaultValue={c.classe} className={ch}>{C.map(x=><option key={x}>{x}</option>)}</select>
<select name="matiere" defaultValue={c.matiere_id} className={ch}>{mat?.map(m=><option key={m.id} value={m.id}>{m.nom}</option>)}</select>
<input name="titre" defaultValue={c.titre} required maxLength={120} className={ch+" sm:col-span-2"}/>
<textarea name="contenu" defaultValue={c.contenu??""} rows={8} className={ch+" sm:col-span-2"}/>
<button className="rounded-xl bg-ciel py-2 font-bold text-white sm:col-span-2">Enregistrer le cours</button></form>
<h2 className="mt-8 font-titre text-2xl font-bold">Exercices ({ex?.length??0})</h2>
<div className="mt-3 space-y-3">{ex?.map(e=>{const k=cor?.find(x=>x.exercice_id===e.id);return <div key={e.id} className="rounded-3xl bg-white p-4">
<p className="font-bold">{e.enonce} <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${e.publie?"bg-menthe text-white":"bg-soleil"}`}>{e.publie?"publié":"brouillon"}</span></p>
<ul className="mt-1">{e.choix?.map((o,i)=><li key={i}>{i===k?.bonne_reponse?"✅":"▫️"} {o}</li>)}</ul>{k?.explication&&<p className="text-sm">{k.explication}</p>}
<div className="mt-2 flex gap-2"><form action={basculerPublication}><input type="hidden" name="id" value={e.id}/><button className="rounded-xl bg-brume px-3 py-1 font-bold">{e.publie?"Retirer":"Publier"}</button></form>
<form action={supprimerExercice}><input type="hidden" name="id" value={e.id}/><button className="rounded-xl bg-soleil/40 px-3 py-1 font-bold">Supprimer</button></form></div></div>})}</div>
<section className="mt-6 rounded-3xl bg-nuit p-5 text-white"><h3 className="font-titre text-xl font-bold">Ajouter un exercice</h3>
<form action={ajouterExercice} className="mt-3 grid gap-2 text-nuit"><input type="hidden" name="cours" value={c.id}/>
<input name="enonce" required maxLength={500} placeholder="Question" className={ch}/>
{[1,2,3,4].map(i=><input key={i} name={"c"+i} required={i<3} maxLength={120} placeholder={`Choix ${i}${i>2?" (facultatif)":""}`} className={ch}/>)}
<select name="bonne" className={ch}>{[1,2,3,4].map(i=><option key={i} value={i}>Bonne réponse : choix {i}</option>)}</select>
<input name="explication" maxLength={300} placeholder="Explication affichée si l'élève se trompe" className={ch}/>
<button className="rounded-xl bg-soleil py-2 font-bold">Ajouter</button></form></section>
<section className="mt-4 rounded-3xl bg-white p-5"><h3 className="font-titre text-xl font-bold">Brouillons avec l'IA</h3><p className="text-sm">Les exercices générés restent en brouillon : relis-les avant de les publier.</p>
<form action={genererExercices} className="mt-3 flex flex-wrap gap-2"><input type="hidden" name="cours" value={c.id}/>
<input name="theme" required maxLength={120} placeholder="Thème (ex. la table de 4)" className={ch+" flex-1"}/><select name="nombre" className="rounded-xl border p-2">{[1,2,3,4,5].map(i=><option key={i}>{i}</option>)}</select>
<button className="rounded-xl bg-ciel px-4 py-2 font-bold text-white">Générer</button></form></section>
<details className="mt-6"><summary className="cursor-pointer font-bold text-soleil">Supprimer ce cours</summary><form action={supprimerCours} className="mt-2"><input type="hidden" name="id" value={c.id}/><button className="rounded-xl bg-soleil px-4 py-2 font-bold">Oui, supprimer le cours et ses exercices</button></form></details></main>}
