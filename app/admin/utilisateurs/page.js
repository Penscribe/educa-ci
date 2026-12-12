import Link from "next/link";
import {exigerAdmin} from "@/lib/garde";import {admin} from "@/lib/admin";import {supprimerUtilisateur} from "../actions";
function Sup({id}){return <details className="inline-block"><summary className="cursor-pointer text-sm font-bold text-soleil">Supprimer</summary><form action={supprimerUtilisateur}><input type="hidden" name="id" value={id}/><button className="mt-1 rounded-lg bg-soleil px-3 py-1 text-sm font-bold">Confirmer la suppression définitive</button></form></details>}
export default async function Utilisateurs({searchParams:sp}){
await exigerAdmin();
const {data:l}=await admin().from("profils").select("id,role,prenom,nom,classe,identifiant,telephone,parent_id,points").order("created_at").limit(500);
const par=(l??[]).filter(x=>x.role==="parent");const el=(l??[]).filter(x=>x.role==="eleve");const pn=id=>{const p=par.find(x=>x.id===id);return p?`${p.prenom} ${p.nom??""}`:"–"};
return <main className="mx-auto max-w-4xl p-6"><Link href="/admin" className="font-bold text-ciel">← Administration</Link><h1 className="mt-3 font-titre text-3xl font-extrabold">Parents et élèves</h1>
{sp.ok&&<p className="mt-3 rounded-2xl bg-menthe p-3 font-bold text-white">{sp.ok}</p>}{sp.erreur&&<p role="alert" className="mt-3 rounded-2xl bg-soleil/30 p-3 font-bold">{sp.erreur}</p>}
<h2 className="mt-6 font-titre text-xl font-bold">Parents ({par.length})</h2>
{par.map(p=><div key={p.id} className="mt-2 rounded-2xl bg-white p-3"><b>{p.prenom} {p.nom}</b> · {p.telephone||"pas de téléphone"} · {el.filter(e=>e.parent_id===p.id).length} enfant(s) <Sup id={p.id}/></div>)}
<h2 className="mt-6 font-titre text-xl font-bold">Élèves ({el.length})</h2>
{el.map(e=><div key={e.id} className="mt-2 rounded-2xl bg-white p-3"><b>{e.prenom} {e.nom}</b> · {e.classe} · {e.identifiant} · ⭐ {e.points??0} · parent : {pn(e.parent_id)} <Sup id={e.id}/></div>)}</main>}
