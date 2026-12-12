import Link from "next/link";
const classes=["CP1","CP2","CE1","CE2","CM1","CM2"];
const atouts=[["Répétiteur IA","Pose une question, reçois une explication à ton niveau."],["Photo des devoirs","Photographie ton exercice : consigne, méthode et correction."],["Préparation CEPE","Examens blancs chronométrés et exercices corrigés."],["Suivi des parents","Résultats et progression de chaque enfant."]];
export default function Accueil(){return(<main>
<header className="bg-nuit text-white"><div className="mx-auto max-w-5xl px-5 py-16 md:py-24">
<h1 className="font-titre text-4xl md:text-6xl font-extrabold leading-tight max-w-2xl">Apprendre aujourd'hui, réussir demain.</h1>
<p className="mt-5 max-w-xl text-lg text-white/85">EDUCA CI aide les élèves du CP1 au CM2 à comprendre leurs leçons, faire leurs devoirs et réussir le CEPE. Gratuit, pour toujours.</p>
<div className="mt-8 flex gap-3 flex-wrap"><Link href="/parent/acces" className="rounded-2xl bg-soleil px-6 py-3 font-bold text-nuit hover:brightness-105">S'inscrire gratuitement</Link><Link href="/enfant/connexion" className="rounded-2xl border border-white/40 px-6 py-3 font-bold">Connexion élève</Link></div></div></header>
<section className="mx-auto max-w-5xl px-5 py-14"><h2 className="font-titre text-2xl font-extrabold">Tout pour progresser à l'école</h2>
<div className="mt-6 grid gap-4 sm:grid-cols-2">{atouts.map(([t,d],i)=><div key={t} className={`rounded-3xl bg-white p-6 ${i==0?"sm:col-span-2 border-l-8 border-ciel":"border-l-8 border-menthe"}`}><h3 className="font-titre text-xl font-bold">{t}</h3><p className="mt-1 text-nuit/75">{d}</p></div>)}</div></section>
<section className="bg-white"><div className="mx-auto max-w-5xl px-5 py-12"><h2 className="font-titre text-2xl font-extrabold">Choisis ta classe</h2>
<div className="mt-5 flex flex-wrap gap-3">{classes.map(c=><Link key={c} href="/parent/acces" className="rounded-2xl bg-brume px-6 py-4 font-titre text-xl font-bold hover:bg-ciel hover:text-white transition-colors">{c}</Link>)}</div></div></section>
</main>)}
