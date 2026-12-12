"use client";
import {useState} from "react";
const gras=t=>t.split(/\*\*(.+?)\*\*/g).map((p,i)=>i%2?<strong key={i}>{p}</strong>:p.replace(/\*/g,""));
function Texte({t}){return <div className="mt-6 space-y-2 rounded-3xl bg-white p-5 leading-relaxed">{t.split("\n").map((l,i)=>{const s=l.trim();if(!s)return null;
if(/^-{3,}$/.test(s))return <hr key={i} className="my-3 border-nuit/10"/>;
if(s.startsWith("#"))return <h3 key={i} className="mt-3 font-titre text-lg font-bold text-ciel">{gras(s.replace(/^#+\s*/,""))}</h3>;
if(/^[*-]\s/.test(s))return <p key={i} className="pl-4">• {gras(s.slice(2))}</p>;
return <p key={i}>{gras(s)}</p>})}</div>}
export default function Tuteur(){
const [q,setQ]=useState("");const [img,setImg]=useState(null);const [rep,setRep]=useState("");const [ch,setCh]=useState(false);
const lire=f=>{if(!f)return;const r=new FileReader();r.onload=()=>setImg(r.result);r.readAsDataURL(f)};
async function envoyer(){setCh(true);setRep("");
try{const r=await fetch("/api/tutor",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({classe:"CE2",question:q,image:img})});const d=await r.json();setRep(d.reponse||d.erreur)}catch{setRep("Connexion impossible. Vérifie internet et réessaie.")}setCh(false)}
return <main className="mx-auto max-w-2xl p-6"><h1 className="font-titre text-3xl font-extrabold">Répétiteur IA</h1>
<textarea value={q} onChange={e=>setQ(e.target.value)} rows={4} placeholder="Écris ta question ou ton exercice" className="mt-4 w-full rounded-xl border p-3"/>
<input type="file" accept="image/*" capture="environment" onChange={e=>lire(e.target.files[0])} className="mt-3 block" aria-label="Photographier ou importer un devoir"/>
<p className="mt-1 text-sm">Photographie seulement l'exercice : pas de visage, et n'écris pas ton nom sur la photo.</p>
{img&&<img src={img} alt="Devoir importé" className="mt-3 max-h-48 rounded-xl"/>}
<button onClick={envoyer} disabled={ch||(!q&&!img)} className="mt-4 rounded-2xl bg-soleil px-6 py-3 font-bold disabled:opacity-50">{ch?"Je réfléchis…":"Expliquer"}</button>
{rep&&<Texte t={rep}/>}</main>}
