import {createClient} from "@supabase/supabase-js";
import {createHmac,randomInt} from "crypto";
export const admin=()=>createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
// Domaine réservé .invalid : aucun e-mail ne peut jamais être reçu, donc aucune récupération de compte par e-mail
export const emailEnfant=(id)=>`${id.toLowerCase()}@enfants.educa-ci.invalid`;
// Mot de passe technique fort, dérivé d'un secret serveur : le code à 4 chiffres n'est jamais le mot de passe Supabase
export const mdpEnfant=(id)=>createHmac("sha256",process.env.CHILD_AUTH_SECRET).update(id).digest("base64url");
export const nouvelId=()=>"EDU-"+randomInt(100000,1000000);
