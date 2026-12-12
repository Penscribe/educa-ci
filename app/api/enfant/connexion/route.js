import bcrypt from "bcryptjs";
import {serveur} from "@/lib/supabase";
import {admin,emailEnfant,mdpEnfant} from "@/lib/admin";
const FAUX=bcrypt.hashSync("0000",10);
export async function POST(req){
const {identifiant,code}=await req.json().catch(()=>({}));
const id=String(identifiant||"").trim().toUpperCase();const err=(m,s=401)=>Response.json({erreur:m},{status:s});
if(!/^EDU-\d{6}$/.test(id)||!/^\d{4}$/.test(String(code)))return err("Identifiant ou code incorrect.");
const a=admin();
const {data:p}=await a.from("profils").select("id").eq("identifiant",id).eq("role","eleve").maybeSingle();
const {data:c}=p?await a.from("codes_enfants").select("*").eq("eleve_id",p.id).maybeSingle():{data:null};
if(c?.verrou_jusqu&&new Date(c.verrou_jusqu)>new Date())return err("Trop d'essais. Demande à tes parents ou réessaie dans 15 minutes.",429);
const ok=await bcrypt.compare(String(code),c?.pin_hash||FAUX);
if(!ok||!c){if(c){const t=c.tentatives+1;await a.from("codes_enfants").update(t>=5?{tentatives:0,verrou_jusqu:new Date(Date.now()+15*60000).toISOString()}:{tentatives:t}).eq("eleve_id",p.id)}return err("Identifiant ou code incorrect.")}
await a.from("codes_enfants").update({tentatives:0,verrou_jusqu:null}).eq("eleve_id",p.id);
const {error}=await serveur().auth.signInWithPassword({email:emailEnfant(id),password:mdpEnfant(id)});
if(error)return err("Connexion impossible, réessaie.",500);
return Response.json({ok:true})}
