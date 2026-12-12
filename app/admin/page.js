import Link from "next/link";
import {exigerAdmin} from "@/lib/garde";import {admin} from "@/lib/admin";import {creerCours} from "./actions";
const C=["CP1","CP2","CE1","CE2","CM1","CM2"];const ch="mt-1 w-full rounded-xl border p-2";
export default async function Admin({searchParams:sp}){
await exigerAdmin();const a=admin();
const n=r=>a.from("profils").select("id",{count:"exact",head:true}).eq("role",r);
const [{count:np},{count:ne},{count:nx},{data:mat},{data:cours}]=await Promise.all([n("parent"),n("eleve"),a.from("exercices").select("id",{count:"exact",head:true}),a.from("matieres").select("id,nom").order("id"),a.from("cours").select("id,titre,classe,matiere_id").order("classe").order("id")]);
const nom=id=>mat?.find(m=>m.id===id)?.nom;
return <main className="mx-auto max-w-4xl p-6"><h1 className="font-titre text-3xl font-extrabold">Administration</h1>
<div className="mt-4 grid gap-3 sm:grid-cols-4">{[["Parents",np],["Élèves",ne],["Cours",cours?.length],["Exercices",nx]].map(([t,v])=><div key={t} className="rounded-3xl bg-white p-4"><p className="text-sm">{t}</p><p className="font-titre text-3xl font-bold">{v??0}</p></div>)}</div>
<Link href="/admin/utilisateurs" className="mt-4 inline-block rounded-xl bg-ciel px-4 py-2 font-bold text-white">Parents et élèves</Link> <Link href="/admin/cepe" className="ml-2 mt-4 inline-block rounded-xl bg-soleil px-4 py-2 font-bold">Examens CEPE</Link>
{sp.ok&&<p className="mt-4 rounded-2xl bg-menthe p-3 font-bold text-white">{sp.ok}</p>}{sp.erreur&&<p role="alert" className="mt-4 rounded-2xl bg-soleil/30 p-3 font-bold">{sp.erreur}</p>}
<h2 className="mt-8 font-titre text-2xl font-bold">Cours</h2>
<div className="mt-3 space-y-5">{C.map(cl=>{const l=(cours??[]).filter(c=>c.classe===cl);return <section key={cl}><h3 className="font-titre text-lg font-bold text-ciel">{cl}</h3>{l.length?l.map(c=><Link key={c.id} href={`/admin/cours/${c.id}`} className="mt-1 block rounded-2xl bg-white p-3 hover:shadow-md">{c.titre} <span className="text-sm">· {nom(c.matiere_id)}</span></Link>):<p className="text-sm">Aucun cours.</p>}</section>})}</div>
<section className="mt-8 rounded-3xl bg-nuit p-6 text-white"><h2 className="font-titre text-2xl font-bold">Nouveau cours</h2>
<form action={creerCours} className="mt-3 grid gap-3 text-nuit sm:grid-cols-2"><select name="classe" className={ch}>{C.map(c=><option key={c}>{c}</option>)}</select>
<select name="matiere" className={ch}>{mat?.map(m=><option key={m.id} value={m.id}>{m.nom}</option>)}</select>
<input name="titre" required maxLength={120} placeholder="Titre du cours" className={ch+" sm:col-span-2"}/>
<textarea name="contenu" rows={6} placeholder="Contenu de la leçon (**mot** pour le gras, une ligne par paragraphe)" className={ch+" sm:col-span-2"}/>
<button className="rounded-xl bg-soleil py-2 font-bold sm:col-span-2">Créer et ajouter des exercices</button></form></section></main>}
