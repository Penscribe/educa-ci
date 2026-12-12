import {redirect,notFound} from "next/navigation";import Link from "next/link";
import {serveur} from "@/lib/supabase";import {admin} from "@/lib/admin";import Texte from "@/app/Texte";import {soumettre} from "../../actions";
export default async function Cours({params,searchParams}){
const s=serveur();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/enfant/connexion");
const {data:p}=await s.from("profils").select("role,classe").eq("id",user.id).single();if(p?.role!=="eleve")redirect("/");
const {data:c}=await s.from("cours").select("id,titre,contenu,classe,matiere_id,matieres(nom)").eq("id",params.id).single();
if(!c||c.classe!==p.classe)notFound();
const {data:ex}=await s.from("exercices").select("id,enonce,choix").eq("cours_id",c.id).eq("publie",true).order("id");
let res=null;
if(searchParams.resultat){const {data:act}=await s.from("activites").select("score,details").eq("eleve_id",user.id).eq("cours_id",c.id).eq("type","exercice").order("created_at",{ascending:false}).limit(1).maybeSingle();
if(act){const {data:cor}=await admin().from("corriges").select("exercice_id,bonne_reponse,explication").in("exercice_id",(ex??[]).map(e=>e.id));res={score:act.score,rep:act.details?.reponses??[],cor:cor??[]}}}
return <main className="mx-auto max-w-2xl p-6"><Link href={`/eleve/matiere/${c.matiere_id}`} className="font-bold text-ciel">← {c.matieres?.nom}</Link>
<h1 className="mt-3 font-titre text-3xl font-extrabold">{c.titre}</h1>
<div className="mt-4 rounded-3xl bg-white p-5 text-lg"><Texte t={c.contenu}/></div>
{res&&<section className="mt-6 rounded-3xl bg-menthe/15 p-5"><h2 className="font-titre text-2xl font-bold">{res.score===100?"Bravo, sans faute ! 🌟":`Ton score : ${res.score}/100`}</h2>
{(ex??[]).map((e,i)=>{const k=res.cor.find(x=>x.exercice_id===e.id);const ok=res.rep[i]===k?.bonne_reponse;return <div key={e.id} className="mt-3"><p className="font-bold">{ok?"✅":"❌"} {e.enonce}</p>{!ok&&<p>Bonne réponse : <b>{e.choix?.[k?.bonne_reponse]}</b>. {k?.explication}</p>}</div>})}</section>}
<h2 className="mt-8 font-titre text-2xl font-bold">À toi de jouer !</h2>
{ex?.length?<form action={soumettre} className="mt-3 space-y-5"><input type="hidden" name="cours" value={c.id}/><input type="hidden" name="debut" value={Date.now()}/>
{ex.map((e,i)=><fieldset key={e.id} className="rounded-3xl bg-white p-5"><legend className="px-1 font-bold">{i+1}. {e.enonce}</legend>
{(e.choix??[]).map((o,j)=><label key={j} className="mt-2 block cursor-pointer rounded-2xl border-2 border-brume p-3 text-lg has-[:checked]:border-ciel has-[:checked]:bg-ciel has-[:checked]:text-white"><input type="radio" name={`q_${e.id}`} value={j} required className="mr-2"/>{o}</label>)}</fieldset>)}
<button className="w-full rounded-2xl bg-soleil py-4 font-titre text-xl font-bold">Valider mes réponses</button></form>:<p className="mt-2">Pas encore d'exercices pour ce cours.</p>}</main>}
