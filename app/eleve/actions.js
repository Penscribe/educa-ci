"use server";
import {redirect} from "next/navigation";
import {serveur} from "@/lib/supabase";
import {admin} from "@/lib/admin";
export async function soumettre(f){
const s=serveur();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/enfant/connexion");
const {data:p}=await s.from("profils").select("role,classe,points").eq("id",user.id).single();
if(p?.role!=="eleve")redirect("/");
const {data:c}=await s.from("cours").select("id,matiere_id,classe").eq("id",Number(f.get("cours"))).single();
if(!c||c.classe!==p.classe)redirect("/eleve");
const {data:ex}=await s.from("exercices").select("id").eq("cours_id",c.id).eq("publie",true).order("id");
if(!ex?.length)redirect("/eleve");
const a=admin();
const {data:cor}=await a.from("corriges").select("exercice_id,bonne_reponse").in("exercice_id",ex.map(e=>e.id));
const rep=ex.map(e=>{const v=f.get("q_"+e.id);return v===null?null:Number(v)});
const bonnes=ex.filter((e,i)=>rep[i]===cor?.find(k=>k.exercice_id===e.id)?.bonne_reponse).length;
const score=Math.round(100*bonnes/ex.length);
const duree=Math.min(3600,Math.max(0,Math.round((Date.now()-Number(f.get("debut")))/1000)||0));
await a.from("activites").insert({eleve_id:user.id,matiere_id:c.matiere_id,cours_id:c.id,type:"exercice",score,duree_sec:duree,details:{reponses:rep}});
await a.from("profils").update({points:(p.points??0)+10*bonnes}).eq("id",user.id);
const {data:bs}=await a.from("badges").select("nom").eq("eleve_id",user.id);const a1=n=>bs?.some(b=>b.nom===n);
const nv=[];if(!a1("Premier exercice"))nv.push("Premier exercice");if(score===100&&!a1("Sans faute"))nv.push("Sans faute");
if(nv.length)await a.from("badges").insert(nv.map(nom=>({eleve_id:user.id,nom})));
redirect(`/eleve/cours/${c.id}?resultat=1`)}
