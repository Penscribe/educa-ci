import Link from "next/link";
import {exigerAdmin} from "@/lib/garde";import {admin} from "@/lib/admin";import {creerEpreuve} from "./actions";
const ch="mt-1 w-full rounded-xl border p-2";
export default async function AdminCepe({searchParams:sp}){
await exigerAdmin();const {data:eps}=await admin().from("epreuves").select("id,titre,duree_min,publie").order("id");
return <main className="mx-auto max-w-3xl p-6"><Link href="/admin" className="font-bold text-ciel">← Administration</Link><h1 className="mt-3 font-titre text-3xl font-extrabold">Examens blancs CEPE</h1>
{sp.ok&&<p className="mt-3 rounded-2xl bg-menthe p-3 font-bold text-white">{sp.ok}</p>}{sp.erreur&&<p role="alert" className="mt-3 rounded-2xl bg-soleil/30 p-3 font-bold">{sp.erreur}</p>}
<div className="mt-4 space-y-2">{eps?.map(e=><Link key={e.id} href={`/admin/cepe/${e.id}`} className="block rounded-2xl bg-white p-3 hover:shadow-md">{e.titre} · {e.duree_min} min <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${e.publie?"bg-menthe text-white":"bg-soleil"}`}>{e.publie?"publié":"brouillon"}</span></Link>)}</div>
<section className="mt-6 rounded-3xl bg-nuit p-5 text-white"><h2 className="font-titre text-xl font-bold">Nouvel examen blanc</h2>
<form action={creerEpreuve} className="mt-3 flex flex-wrap gap-2 text-nuit"><input name="titre" required maxLength={120} placeholder="Titre" className={ch+" flex-1"}/><input name="duree" type="number" min={5} max={180} defaultValue={30} className="w-24 rounded-xl border p-2" aria-label="Durée en minutes"/><button className="rounded-xl bg-soleil px-4 py-2 font-bold">Créer</button></form></section></main>}
