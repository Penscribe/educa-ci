import {redirect} from "next/navigation";import Link from "next/link";
import {serveur} from "@/lib/supabase";
export default async function Cepe(){
const s=serveur();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/enfant/connexion");
const {data:p}=await s.from("profils").select("role,classe").eq("id",user.id).single();if(p?.role!=="eleve")redirect("/");
if(p.classe!=="CM2")return <main className="mx-auto max-w-2xl p-6"><Link href="/eleve" className="font-bold text-ciel">← Mon espace</Link><p className="mt-4">La préparation au CEPE est réservée aux élèves de CM2.</p></main>;
const [{data:eps},{data:ps}]=await Promise.all([s.from("epreuves").select("id,titre,duree_min").eq("publie",true).order("id"),s.from("passages").select("epreuve_id,note").eq("eleve_id",user.id).eq("abandon",false).eq("hors_temps",false).not("fin","is",null)]);
return <main className="mx-auto max-w-2xl p-6"><Link href="/eleve" className="font-bold text-ciel">← Mon espace</Link>
<h1 className="mt-3 font-titre text-3xl font-extrabold">Préparation au CEPE</h1><p className="mt-1">Entraîne-toi avec des examens blancs chronométrés, comme le jour J.</p>
<div className="mt-5 space-y-3">{eps?.length?eps.map(e=>{const n=(ps??[]).filter(x=>x.epreuve_id===e.id).map(x=>Number(x.note));return <Link key={e.id} href={`/eleve/cepe/${e.id}`} className="block rounded-3xl border-l-8 border-soleil bg-white p-5 hover:shadow-md"><b className="font-titre text-lg">{e.titre}</b><p className="text-sm">{e.duree_min} minutes · {n.length?`Meilleure note : ${Math.max(...n)}/20`:"pas encore tenté"}</p></Link>}):<p>Aucun examen blanc disponible pour le moment.</p>}</div></main>}
