"use client";
import {useState} from "react";import {useRouter} from "next/navigation";
export default function Connexion(){
const r=useRouter();const [num,setNum]=useState("");const [code,setCode]=useState("");const [err,setErr]=useState("");const [ch,setCh]=useState(false);
async function valider(){setCh(true);setErr("");
try{const res=await fetch("/api/enfant/connexion",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({identifiant:"EDU-"+num,code})});const d=await res.json();
if(res.ok)r.push("/eleve");else{setErr(d.erreur);setCode("")}}catch{setErr("Pas de connexion internet.")}setCh(false)}
return <main className="mx-auto max-w-sm p-6"><h1 className="font-titre text-3xl font-extrabold">Salut ! Connecte-toi</h1>
<label className="mt-6 block font-bold">Ton identifiant EDUCA CI
<div className="mt-1 flex items-center rounded-2xl border bg-white px-4 text-xl"><span className="font-bold text-ciel">EDU-</span><input value={num} onChange={e=>setNum(e.target.value.replace(/\D/g,"").slice(0,6))} inputMode="numeric" placeholder="002581" className="w-full bg-transparent p-3 outline-none"/></div></label>
<p className="mt-5 font-bold">Ton code secret</p>
<div className="mt-2 flex justify-center gap-3" aria-label={`${code.length} chiffres saisis sur 4`}>{[0,1,2,3].map(i=><span key={i} className={`h-5 w-5 rounded-full ${i<code.length?"bg-ciel":"bg-nuit/20"}`}/>)}</div>
<div className="mt-4 grid grid-cols-3 gap-3">{[1,2,3,4,5,6,7,8,9].map(n=><button key={n} onClick={()=>setCode(c=>c.length<4?c+n:c)} className="rounded-2xl bg-white py-4 font-titre text-2xl font-bold active:bg-ciel active:text-white">{n}</button>)}
<button onClick={()=>setCode("")} className="rounded-2xl bg-white py-4 font-bold text-soleil">Effacer</button>
<button onClick={()=>setCode(c=>c.length<4?c+"0":c)} className="rounded-2xl bg-white py-4 font-titre text-2xl font-bold">0</button>
<button onClick={()=>setCode(c=>c.slice(0,-1))} className="rounded-2xl bg-white py-4 font-bold" aria-label="Retour">⌫</button></div>
{err&&<p role="alert" className="mt-4 rounded-xl bg-soleil/20 p-3 font-bold">{err}</p>}
<button onClick={valider} disabled={ch||num.length<6||code.length<4} className="mt-5 w-full rounded-2xl bg-menthe py-4 font-titre text-xl font-bold text-white disabled:opacity-40">{ch?"Un instant…":"C'est parti !"}</button>
<p className="mt-4 text-center text-sm">Tu as oublié ton code ? Demande à tes parents.</p></main>}
