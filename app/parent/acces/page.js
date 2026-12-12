"use client";
import {useState} from "react";import {useRouter} from "next/navigation";import {navigateur} from "@/lib/navigateur";
const ch="mt-1 w-full rounded-xl border p-3";
export default function Acces(){
const r=useRouter();const [mode,setMode]=useState("connexion");const [msg,setMsg]=useState("");const [occ,setOcc]=useState(false);
async function envoyer(e){e.preventDefault();setOcc(true);setMsg("");const f=new FormData(e.target);const sb=navigateur();
const email=f.get("email"),password=f.get("mdp");
if(mode==="connexion"){const {error}=await sb.auth.signInWithPassword({email,password});if(error)setMsg("E-mail ou mot de passe incorrect.");else r.push("/parent")}
else{const {data,error}=await sb.auth.signUp({email,password,options:{data:{prenom:f.get("prenom"),nom:f.get("nom"),telephone:f.get("tel")}}});
if(error)setMsg(error.message);else if(data.session)r.push("/parent");else setMsg("Compte créé. Ouvre l'e-mail de confirmation que nous t'avons envoyé, puis connecte-toi.")}
setOcc(false)}
return <main className="mx-auto max-w-md p-6"><h1 className="font-titre text-3xl font-extrabold">Espace parent</h1>
<div className="mt-4 flex gap-2">{["connexion","inscription"].map(m=><button key={m} onClick={()=>setMode(m)} className={`rounded-xl px-4 py-2 font-bold ${mode===m?"bg-nuit text-white":"bg-white"}`}>{m==="connexion"?"Se connecter":"Créer un compte"}</button>)}</div>
<form onSubmit={envoyer} className="mt-5 space-y-3">
{mode==="inscription"&&<><label className="block font-bold">Prénom<input name="prenom" required maxLength={40} className={ch}/></label><label className="block font-bold">Nom<input name="nom" required maxLength={40} className={ch}/></label><label className="block font-bold">Téléphone<input name="tel" required type="tel" pattern="[0-9+ ]{8,20}" placeholder="07 00 00 00 00" className={ch}/></label></>}
<label className="block font-bold">E-mail<input name="email" type="email" required className={ch}/></label>
<label className="block font-bold">Mot de passe (8 caractères minimum)<input name="mdp" type="password" required minLength={8} className={ch}/></label>
<button disabled={occ} className="w-full rounded-2xl bg-ciel py-3 font-bold text-white disabled:opacity-50">{mode==="connexion"?"Me connecter":"Créer mon compte gratuit"}</button></form>
{msg&&<p role="alert" className="mt-4 rounded-xl bg-white p-3 font-bold">{msg}</p>}</main>}
