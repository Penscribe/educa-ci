"use server";
import {redirect} from "next/navigation";
import {admin} from "@/lib/admin";import {exigerAdmin} from "@/lib/garde";
const C=["CP1","CP2","CE1","CE2","CM1","CM2"];
const txt=(f,k,n)=>String(f.get(k)||"").trim().slice(0,n);
const vers=(id,k,m)=>redirect(`/admin/cours/${id}?${k}=${encodeURIComponent(m)}`);
const acc=(k,m)=>redirect(`/admin?${k}=${encodeURIComponent(m)}`);
const ut=(k,m)=>redirect(`/admin/utilisateurs?${k}=${encodeURIComponent(m)}`);
export async function creerCours(f){
await exigerAdmin();const classe=txt(f,"classe",3),titre=txt(f,"titre",120);
if(!C.includes(classe)||!titre)acc("erreur","Classe et titre obligatoires");
const {data,error}=await admin().from("cours").insert({classe,titre,matiere_id:Number(f.get("matiere")),contenu:txt(f,"contenu",8000)}).select("id").single();
if(error)acc("erreur",error.message);redirect(`/admin/cours/${data.id}`)}
export async function modifierCours(f){
await exigerAdmin();const id=Number(f.get("id")),classe=txt(f,"classe",3),titre=txt(f,"titre",120);
if(!C.includes(classe)||!titre)vers(id,"erreur","Classe et titre obligatoires");
const {error}=await admin().from("cours").update({classe,titre,matiere_id:Number(f.get("matiere")),contenu:txt(f,"contenu",8000)}).eq("id",id);
vers(id,error?"erreur":"ok",error?error.message:"Cours enregistré")}
export async function supprimerCours(f){
await exigerAdmin();const a=admin();const id=Number(f.get("id"));
await a.from("activites").update({cours_id:null}).eq("cours_id",id);
await a.from("exercices").delete().eq("cours_id",id);
const {error}=await a.from("cours").delete().eq("id",id);
if(error)vers(id,"erreur",error.message);acc("ok","Cours supprimé")}
export async function ajouterExercice(f){
await exigerAdmin();const a=admin();const cid=Number(f.get("cours"));
const champs=[1,2,3,4].map(i=>txt(f,"c"+i,120));const k=Number(f.get("bonne"));const enonce=txt(f,"enonce",500);
if(!enonce||champs.filter(Boolean).length<2||!champs[k-1])vers(cid,"erreur","Il faut un énoncé, 2 choix minimum et une bonne réponse remplie");
const choix=champs.filter(Boolean);const bonne=champs.slice(0,k-1).filter(Boolean).length;
const {data,error}=await a.from("exercices").insert({cours_id:cid,enonce,choix,publie:true}).select("id").single();
if(error)vers(cid,"erreur",error.message);
await a.from("corriges").insert({exercice_id:data.id,bonne_reponse:bonne,explication:txt(f,"explication",300)||null});
vers(cid,"ok","Exercice ajouté")}
export async function basculerPublication(f){
await exigerAdmin();const a=admin();const id=Number(f.get("id"));
const {data:e}=await a.from("exercices").select("cours_id,publie").eq("id",id).single();
await a.from("exercices").update({publie:!e.publie}).eq("id",id);
vers(e.cours_id,"ok",e.publie?"Exercice retiré (brouillon)":"Exercice publié")}
export async function supprimerExercice(f){
await exigerAdmin();const a=admin();const id=Number(f.get("id"));
const {data:e}=await a.from("exercices").select("cours_id").eq("id",id).single();
await a.from("exercices").delete().eq("id",id);vers(e.cours_id,"ok","Exercice supprimé")}
export async function genererExercices(f){
const u=await exigerAdmin();const a=admin();const cid=Number(f.get("cours"));
const {data:c}=await a.from("cours").select("classe,matieres(nom)").eq("id",cid).single();
const theme=txt(f,"theme",120);const nombre=Math.min(5,Math.max(1,Number(f.get("nombre"))||3));
if(!c||!theme)vers(cid,"erreur","Indique un thème");
let items;
try{const r=await fetch(`${process.env.AI_SERVICE_URL}/exercices`,{method:"POST",headers:{"Content-Type":"application/json","X-Service-Secret":process.env.SERVICE_SECRET},body:JSON.stringify({eleve_id:u.id,classe:c.classe,matiere:c.matieres?.nom||"",theme,nombre})});
const d=await r.json();if(!r.ok)throw new Error(typeof d.detail==="string"?d.detail:"Erreur du service IA");items=d.exercices}
catch(e){vers(cid,"erreur",e.message||"Service IA indisponible")}
let n=0;
for(const it of Array.isArray(items)?items:[]){
const ch=Array.isArray(it.choix)?it.choix.map(x=>String(x).slice(0,120)).slice(0,4):[];const b=Number(it.bonne_reponse);
if(typeof it.enonce!=="string"||ch.length<2||!Number.isInteger(b)||b<0||b>=ch.length)continue;
const {data,error}=await a.from("exercices").insert({cours_id:cid,enonce:it.enonce.slice(0,500),choix:ch,publie:false}).select("id").single();
if(error)continue;
await a.from("corriges").insert({exercice_id:data.id,bonne_reponse:b,explication:typeof it.explication==="string"?it.explication.slice(0,300):null});n++}
vers(cid,n?"ok":"erreur",n?`${n} brouillon(s) ajouté(s) : relis-les puis publie-les`:"Aucun exercice exploitable, réessaie")}
export async function supprimerUtilisateur(f){
const me=await exigerAdmin();const a=admin();const id=String(f.get("id")||"");
if(id===me.id)ut("erreur","Tu ne peux pas supprimer ton propre compte");
const {data:p}=await a.from("profils").select("role").eq("id",id).maybeSingle();
if(!p||p.role==="admin")ut("erreur","Suppression impossible");
if(p.role==="parent"){const {count}=await a.from("profils").select("id",{count:"exact",head:true}).eq("parent_id",id);if(count)ut("erreur","Supprime d'abord les comptes de ses enfants")}
const {error}=await a.auth.admin.deleteUser(id);
ut(error?"erreur":"ok",error?error.message:"Compte et données supprimés")}
