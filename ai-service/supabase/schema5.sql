-- À exécuter APRÈS schema.sql à schema4.sql
create table if not exists epreuves(id serial primary key,titre text not null,duree_min int not null default 30 check(duree_min between 5 and 180),publie boolean not null default false,created_at timestamptz default now());
create table if not exists epreuve_questions(id serial primary key,epreuve_id int not null references epreuves on delete cascade,matiere_id int references matieres,enonce text not null,choix jsonb not null,points int not null default 1 check(points between 1 and 5));
create table if not exists epreuve_corriges(question_id int primary key references epreuve_questions on delete cascade,bonne_reponse int not null,explication text);
create table if not exists passages(id serial primary key,eleve_id uuid not null references profils on delete cascade,epreuve_id int not null references epreuves on delete cascade,debut timestamptz not null default now(),fin timestamptz,abandon boolean not null default false,hors_temps boolean not null default false,note numeric(4,1),details jsonb);
create unique index if not exists un_passage_en_cours on passages(eleve_id,epreuve_id) where fin is null;
alter table epreuves enable row level security;alter table epreuve_questions enable row level security;alter table epreuve_corriges enable row level security;alter table passages enable row level security;
drop policy if exists "epreuves publiees" on epreuves;create policy "epreuves publiees" on epreuves for select using(publie or est_admin());
drop policy if exists "questions publiees" on epreuve_questions;create policy "questions publiees" on epreuve_questions for select using(exists(select 1 from epreuves e where e.id=epreuve_id and e.publie) or est_admin());
drop policy if exists "passages lecture" on passages;create policy "passages lecture" on passages for select using(eleve_id=auth.uid() or eleve_id in(select id from profils where parent_id=auth.uid()) or est_admin());
grant select on epreuves,epreuve_questions,passages to authenticated;
grant usage on schema public to service_role;grant all on all tables in schema public to service_role;grant all on all sequences in schema public to service_role;

create or replace function pg_temp.e(p_t text,p_d int) returns void language sql as $f$
insert into epreuves(titre,duree_min,publie) select p_t,p_d,false where not exists(select 1 from epreuves where titre=p_t) $f$;
create or replace function pg_temp.qq(p_e text,p_m text,p_q text,p_ch jsonb,p_b int,p_x text) returns void language plpgsql as $f$
declare eid int; qid int;
begin select id into eid from epreuves where titre=p_e;
if eid is null or exists(select 1 from epreuve_questions where epreuve_id=eid and enonce=p_q) then return; end if;
insert into epreuve_questions(epreuve_id,matiere_id,enonce,choix) values(eid,(select id from matieres where nom=p_m),p_q,p_ch) returning id into qid;
insert into epreuve_corriges values(qid,p_b,p_x); end $f$;

select pg_temp.e('Examen blanc n°1 (exemple)',30);
select pg_temp.qq('Examen blanc n°1 (exemple)','Mathématiques',$$Quel est le résultat de 345 + 278 ?$$,'["613","623","633"]',1,$$345 + 278 = 623.$$);
select pg_temp.qq('Examen blanc n°1 (exemple)','Mathématiques',$$Un marchand vend 12 cahiers à 250 FCFA chacun. Combien reçoit-il ?$$,'["2 500 FCFA","3 000 FCFA","3 500 FCFA"]',1,$$12 × 250 = 3 000 FCFA.$$);
select pg_temp.qq('Examen blanc n°1 (exemple)','Mathématiques',$$Quelle est la moitié de 3 600 ?$$,'["1 800","1 600","2 800"]',0,$$3 600 ÷ 2 = 1 800.$$);
select pg_temp.qq('Examen blanc n°1 (exemple)','Mathématiques',$$Combien y a-t-il de centimètres dans 3 mètres ?$$,'["30","300","3 000"]',1,$$1 m = 100 cm, donc 3 m = 300 cm.$$);
select pg_temp.qq('Examen blanc n°1 (exemple)','Mathématiques',$$Quelle est l'aire d'un carré de côté 7 cm ?$$,'["14 cm²","28 cm²","49 cm²"]',2,$$Aire = côté × côté = 7 × 7 = 49 cm².$$);
select pg_temp.qq('Examen blanc n°1 (exemple)','Français',$$Complète : « Les enfants ... au marché. »$$,'["va","vont","allons"]',1,$$Le sujet « les enfants » est au pluriel : ils vont.$$);
select pg_temp.qq('Examen blanc n°1 (exemple)','Français',$$Quel mot est un adjectif ?$$,'["petite","manger","table"]',0,$$« petite » dit comment est quelqu'un ou quelque chose : c'est un adjectif.$$);
select pg_temp.qq('Examen blanc n°1 (exemple)','Français',$$Complète : « Il ... faim. »$$,'["a","à"]',0,$$On peut dire « il avait faim » : c'est le verbe avoir, donc « a » sans accent.$$);
select pg_temp.qq('Examen blanc n°1 (exemple)','Français',$$Quel est le contraire de « courageux » ?$$,'["peureux","fort","gentil"]',0,$$Le contraire de courageux est peureux.$$);
select pg_temp.qq('Examen blanc n°1 (exemple)','Français',$$Quel est le pluriel de « un cheval » ?$$,'["des chevals","des chevaux","des chevaus"]',1,$$Les noms en -al font souvent leur pluriel en -aux : des chevaux.$$);
