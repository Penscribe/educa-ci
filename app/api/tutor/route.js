import {serveur} from "@/lib/supabase";
export async function POST(req){
const s=serveur();const {data:{user}}=await s.auth.getUser();
if(!user)return Response.json({erreur:"Connecte-toi pour utiliser le répétiteur."},{status:401});
const b=await req.json();const {question,image}=b;const {data:pr}=await s.from("profils").select("classe").eq("id",user.id).single();const classe=pr?.classe||b.classe;
try{const r=await fetch(`${process.env.AI_SERVICE_URL}/tutor`,{method:"POST",headers:{"Content-Type":"application/json","X-Service-Secret":process.env.SERVICE_SECRET},body:JSON.stringify({eleve_id:user.id,classe,question,image})});
const d=await r.json();
if(!r.ok)return Response.json({erreur:typeof d.detail==="string"?d.detail:"Requête invalide."},{status:r.status});
await s.from("echanges_ia").insert({eleve_id:user.id,question:question||"[image]",reponse:d.reponse});
return Response.json({reponse:d.reponse})}catch{return Response.json({erreur:"Le service est en train de démarrer, réessaie dans une minute."},{status:503})}}
