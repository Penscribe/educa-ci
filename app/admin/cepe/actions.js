"use server";
import {redirect} from "next/navigation";
import {admin} from "@/lib/admin";import {exigerAdmin} from "@/lib/garde";
const txt=(f,k,n)=>String(f.get(k)||"").trim().slice(0,n);
const ev=(id,k,m)=>redirect(`/admin/cepe/${id}?${k}=${encodeURIComponent(m)}`);
const liste=(k,m)=>redirect(`/admin/cepe?${k}=${encodeURIComponent(m)}`);
export async function creerEpreuve(f){
await exigerAdmin();const titre=txt(f,"titre",120);const d=Math.min(180,Math.max(5,Number(f.get("duree"))||30));
if(!titre)liste("erreur","Le titre est obligatoire");
const {data,error}=await admin().from("epreuves").insert({titre,duree_min:d}).select("id").single();
if(error)liste("erreur",error.message);redirect(`/admin/cepe/${data.id}`)}
export async function basculerEpreuve(f){
await exigerAdmin();const a=admin();const id=Number(f.get("id"));
const {data:e}=await a.from("epreuves").select("publie").eq("id",id).single();
if(!e.publie){const {count}=await a.from("epreuve_questions").select("id",{count:"exact",head:true}).eq("epreuve_id",id);if(!count)ev(id,"erreur","Ajoute des questions avant de publier")}
await a.from("epreuves").update({publie:!e.publie}).eq("id",id);ev(id,"ok",e.publie?"Examen retiré (brouillon)":"Examen publié")}
export async function supprimerEpreuve(f){
await exigerAdmin();await admin().from("epreuves").delete().eq("id",Number(f.get("id")));liste("ok","Examen supprimé")}
export async function ajouterQuestion(f){
await exigerAdmin();const a=admin();const eid=Number(f.get("epreuve"));
const champs=[1,2,3,4].map(i=>txt(f,"c"+i,120));const k=Number(f.get("bonne"));const enonce=txt(f,"enonce",500);
if(!enonce||champs.filter(Boolean).length<2||!champs[k-1])ev(eid,"erreur","Il faut un énoncé, 2 choix minimum et une bonne réponse remplie");
const choix=champs.filter(Boolean);const bonne=champs.slice(0,k-1).filter(Boolean).length;
const {data,error}=await a.from("epreuve_questions").insert({epreuve_id:eid,matiere_id:Number(f.get("matiere")),enonce,choix,points:Math.min(5,Math.max(1,Number(f.get("points"))||1))}).select("id").single();
if(error)ev(eid,"erreur",error.message);
await a.from("epreuve_corriges").insert({question_id:data.id,bonne_reponse:bonne,explication:txt(f,"explication",300)||null});ev(eid,"ok","Question ajoutée")}
export async function supprimerQuestion(f){
await exigerAdmin();const a=admin();const id=Number(f.get("id"));
const {data:q}=await a.from("epreuve_questions").select("epreuve_id").eq("id",id).single();
await a.from("epreuve_questions").delete().eq("id",id);ev(q.epreuve_id,"ok","Question supprimée")}
export async function genererQuestions(f){
const u=await exigerAdmin();const a=admin();const eid=Number(f.get("epreuve"));const mid=Number(f.get("matiere"));
const {data:m}=await a.from("matieres").select("nom").eq("id",mid).single();
const theme=txt(f,"theme",120);const nombre=Math.min(5,Math.max(1,Number(f.get("nombre"))||3));
if(!m||!theme)ev(eid,"erreur","Indique une matière et un thème");
let items;
try{const r=await fetch(`${process.env.AI_SERVICE_URL}/exercices`,{method:"POST",headers:{"Content-Type":"application/json","X-Service-Secret":process.env.SERVICE_SECRET},body:JSON.stringify({eleve_id:u.id,classe:"CM2",matiere:m.nom,theme,nombre})});
const d=await r.json();if(!r.ok)throw new Error(typeof d.detail==="string"?d.detail:"Erreur du service IA");items=d.exercices}
catch(e){ev(eid,"erreur",e.message||"Service IA indisponible")}
let n=0;
for(const it of Array.isArray(items)?items:[]){
const ch=Array.isArray(it.choix)?it.choix.map(x=>String(x).slice(0,120)).slice(0,4):[];const b=Number(it.bonne_reponse);
if(typeof it.enonce!=="string"||ch.length<2||!Number.isInteger(b)||b<0||b>=ch.length)continue;
const {data,error}=await a.from("epreuve_questions").insert({epreuve_id:eid,matiere_id:mid,enonce:it.enonce.slice(0,500),choix:ch}).select("id").single();
if(error)continue;
await a.from("epreuve_corriges").insert({question_id:data.id,bonne_reponse:b,explication:typeof it.explication==="string"?it.explication.slice(0,300):null});n++}
ev(eid,n?"ok":"erreur",n?`${n} question(s) ajoutée(s) : relis-les avant de publier l'examen`:"Aucune question exploitable, réessaie")}
