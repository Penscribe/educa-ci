"use server";
import bcrypt from "bcryptjs";
import {redirect} from "next/navigation";
import {serveur} from "@/lib/supabase";
import {admin,emailEnfant,mdpEnfant,nouvelId} from "@/lib/admin";
const CLASSES=["CP1","CP2","CE1","CE2","CM1","CM2"];
const txt=(f,k,n)=>String(f.get(k)||"").trim().slice(0,n);
async function parent(){const s=serveur();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/parent/acces");
const {data:p}=await s.from("profils").select("role").eq("id",user.id).single();if(p?.role!=="parent")redirect("/");return user}
export async function ajouterEnfant(f){
const u=await parent();const prenom=txt(f,"prenom",40),classe=txt(f,"classe",3),code=txt(f,"code",4);
if(!prenom||!CLASSES.includes(classe)||!/^\d{4}$/.test(code))redirect("/parent?erreur="+encodeURIComponent("Formulaire incomplet"));
const a=admin();const hash=await bcrypt.hash(code,10);let ident,uid,derniere="";
for(let i=0;i<5&&!uid;i++){ident=nouvelId();
const {data,error}=await a.auth.admin.createUser({email:emailEnfant(ident),password:mdpEnfant(ident),email_confirm:true,app_metadata:{enfant:true}});
if(error){derniere=error.message;continue}uid=data.user.id}
if(!uid)redirect("/parent?erreur="+encodeURIComponent("Création impossible : "+derniere));
const {error:e1}=await a.from("profils").upsert({id:uid,telephone:null,role:"eleve",prenom,nom:txt(f,"nom",40)||null,classe,etablissement:txt(f,"etablissement",80)||null,identifiant:ident,parent_id:u.id},{onConflict:"id"});
const {error:e2}=e1?{error:e1}:await a.from("codes_enfants").insert({eleve_id:uid,pin_hash:hash});
if(e1||e2){await a.auth.admin.deleteUser(uid);redirect("/parent?erreur="+encodeURIComponent("Création impossible : "+(e1||e2).message))}
redirect(`/parent?cree=${ident}&p=${encodeURIComponent(prenom)}`)}
export async function modifierEnfant(f){
const u=await parent();const classe=txt(f,"classe",3);const prenom=txt(f,"prenom",40);
if(!prenom||!CLASSES.includes(classe))redirect("/parent?erreur="+encodeURIComponent("Formulaire incomplet"));
await admin().from("profils").update({prenom,nom:txt(f,"nom",40)||null,classe,etablissement:txt(f,"etablissement",80)||null}).eq("id",txt(f,"id",40)).eq("parent_id",u.id).eq("role","eleve");
redirect("/parent?ok="+encodeURIComponent("Informations enregistrées"))}
export async function reinitialiserCode(f){
const u=await parent();const code=txt(f,"code",4);const id=txt(f,"id",40);
if(!/^\d{4}$/.test(code))redirect("/parent?erreur="+encodeURIComponent("Le code doit avoir 4 chiffres"));
const a=admin();const {data:e}=await a.from("profils").select("id").eq("id",id).eq("parent_id",u.id).maybeSingle();
if(!e)redirect("/parent?erreur="+encodeURIComponent("Enfant introuvable"));
await a.from("codes_enfants").upsert({eleve_id:id,pin_hash:await bcrypt.hash(code,10),tentatives:0,verrou_jusqu:null});
redirect("/parent?ok="+encodeURIComponent("Nouveau code enregistré"))}
export async function deconnexion(){await serveur().auth.signOut();redirect("/")}
