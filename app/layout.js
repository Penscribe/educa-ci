import "./globals.css";
import {Baloo_2,Nunito} from "next/font/google";
const t=Baloo_2({subsets:["latin"],variable:"--f-titre",weight:["600","800"]});
const c=Nunito({subsets:["latin"],variable:"--f-corps"});
export const metadata={title:"EDUCA CI — Apprendre aujourd'hui, réussir demain",description:"Soutien scolaire gratuit du CP1 au CM2 en Côte d'Ivoire."};
export default function L({children}){return <html lang="fr" className={`${t.variable} ${c.variable}`}><body>{children}</body></html>}
