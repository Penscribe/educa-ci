import {redirect,notFound} from "next/navigation";import Link from "next/link";
import {serveur} from "@/lib/supabase";
export default async function Matiere({params}){
const s=serveur();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/enfant/connexion");
const {data:p}=await s.from("profils").select("role,classe").eq("id",user.id).single();if(p?.role!=="eleve")redirect("/");
const {data:m}=await s.from("matieres").select("nom").eq("id",params.id).single();if(!m)notFound();
const {data:cs}=await s.from("cours").select("id,titre").eq("matiere_id",params.id).eq("classe",p.classe).order("id");
return <main className="mx-auto max-w-2xl p-6"><Link href="/eleve" className="font-bold text-ciel">← Mon espace</Link>
<h1 className="mt-3 font-titre text-3xl font-extrabold">{m.nom} · {p.classe}</h1>
<div className="mt-5 space-y-3">{cs?.length?cs.map(c=><Link key={c.id} href={`/eleve/cours/${c.id}`} className="block rounded-3xl border-l-8 border-menthe bg-white p-5 font-titre text-lg font-bold hover:shadow-md">{c.titre}</Link>):<p>Pas encore de cours pour cette matière en {p.classe}. Reviens bientôt !</p>}</div></main>}
