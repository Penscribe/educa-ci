import {createServerClient} from "@supabase/ssr";
import {cookies} from "next/headers";
export function serveur(){const k=cookies();return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{cookies:{getAll:()=>k.getAll(),setAll:(l)=>{try{l.forEach(({name,value,options})=>k.set(name,value,options))}catch{}}}})}
