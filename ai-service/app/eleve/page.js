import {redirect} from "next/navigation";import Link from "next/link";
import {serveur} from "@/lib/supabase";import {deconnexion} from "../parent/actions";
export default async function Eleve(){
const s=serveur();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/enfant/connexion");
const {data:p}=await s.from("profils").select("role,prenom,classe,points").eq("id",user.id).single();
if(!p)redirect("/enfant/connexion");if(p.role==="parent")redirect("/parent");
const [{data:mat},{data:cours},{data:acts},{data:badges}]=await Promise.all([s.from("matieres").select("id,nom"),s.from("cours").select("id,matiere_id").eq("classe",p.classe),s.from("activites").select("score").eq("eleve_id",user.id).not("score","is",null),s.from("badges").select("nom").eq("eleve_id",user.id)]);
const m=acts?.length?Math.round(acts.reduce((t,x)=>t+x.score,0)/acts.length):null;
return <main className="mx-auto max-w-4xl p-6"><div className="flex items-center justify-between"><h1 className="font-titre text-3xl font-extrabold">Salut {p.prenom} ! · {p.classe}</h1>
<form action={deconnexion}><button className="rounded-xl bg-white px-4 py-2 font-bold">Quitter</button></form></div>
<p className="mt-2 text-lg">⭐ {p.points??0} points · Ma moyenne : {m==null?"pas encore de note":`${m}/100`}</p>
<h2 className="mt-6 font-titre text-xl font-bold">Mes matières</h2>
<div className="mt-3 grid gap-3 sm:grid-cols-2">{(mat??[]).map(x=><Link key={x.id} href={`/eleve/matiere/${x.id}`} className="block rounded-3xl border-l-8 border-ciel bg-white p-5 hover:shadow-md"><b className="font-titre text-lg">{x.nom}</b><p className="text-sm">{(cours??[]).filter(c=>c.matiere_id===x.id).length} cours disponibles</p></Link>)}</div>
<div className="mt-5 flex flex-wrap gap-3"><Link href="/tuteur" className="rounded-2xl bg-ciel px-6 py-3 font-bold text-white">Mon répétiteur IA</Link>
{p.classe==="CM2"&&<Link href="/eleve/cepe" className="rounded-2xl bg-soleil px-6 py-3 font-bold">Préparation au CEPE</Link>}</div>
<h2 className="mt-6 font-titre text-xl font-bold">Mes récompenses</h2>
<p className="mt-2">{badges?.length?badges.map(b=>"🏅 "+b.nom).join("  "):"Fais des exercices pour gagner tes premiers badges !"}</p></main>}
