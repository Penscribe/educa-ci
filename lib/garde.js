import {redirect} from "next/navigation";import {serveur} from "./supabase";
export async function exigerAdmin(){const s=serveur();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/parent/acces");
const {data:p}=await s.from("profils").select("role").eq("id",user.id).single();if(p?.role!=="admin")redirect("/");return user}
