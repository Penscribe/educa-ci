-- À exécuter APRÈS schema.sql et schema2.sql
alter table exercices add column if not exists choix jsonb;
alter table exercices drop column if exists corrige;
alter table activites add column if not exists cours_id int references cours, add column if not exists details jsonb;
create table if not exists corriges(exercice_id int primary key references exercices on delete cascade,bonne_reponse int not null,explication text);
alter table corriges enable row level security; -- aucune policy : les bonnes réponses ne quittent jamais le serveur
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

create or replace function pg_temp.c(p_cl text,p_m text,p_t text,p_txt text) returns void language sql as $f$
insert into cours(matiere_id,classe,titre,contenu) select (select id from matieres where nom=p_m),p_cl,p_t,p_txt
where not exists(select 1 from cours where titre=p_t and classe=p_cl) $f$;
create or replace function pg_temp.q(p_t text,p_e text,p_ch jsonb,p_b int,p_x text) returns void language plpgsql as $f$
declare cid int; i int;
begin select id into cid from cours where titre=p_t;
if cid is null or exists(select 1 from exercices where cours_id=cid and enonce=p_e) then return; end if;
insert into exercices(cours_id,enonce,choix) values(cid,p_e,p_ch) returning id into i;
insert into corriges values(i,p_b,p_x); end $f$;

select pg_temp.c('CP1','Mathématiques','Compter de 1 à 10',$$Compter, c'est dire les nombres dans l'ordre : **1, 2, 3, 4, 5, 6, 7, 8, 9, 10**.
Une main a **5** doigts. Deux mains ont **10** doigts.
Pour ajouter, on compte en avançant : **3 + 2 = 5**.$$);
select pg_temp.q('Compter de 1 à 10',$$Combien de doigts a une main ?$$,'["3","5","10"]',1,$$Une main a 5 doigts.$$);
select pg_temp.q('Compter de 1 à 10',$$Quel nombre vient après 7 ?$$,'["8","6","9"]',0,$$Après 7, on dit 8.$$);
select pg_temp.q('Compter de 1 à 10',$$3 + 2 = ?$$,'["6","4","5"]',2,$$On part de 3 et on avance de 2 : 4, 5.$$);

select pg_temp.c('CP2','Français','Les voyelles et les consonnes',$$Il y a **6 voyelles** : a, e, i, o, u, y.
Toutes les autres lettres sont des **consonnes** : b, c, d, f, g...
Dans le mot **papa**, les voyelles sont **a** et **a**.$$);
select pg_temp.q('Les voyelles et les consonnes',$$Laquelle de ces lettres est une voyelle ?$$,'["b","o","t"]',1,$$La lettre o est une voyelle.$$);
select pg_temp.q('Les voyelles et les consonnes',$$Combien y a-t-il de voyelles ?$$,'["4","5","6"]',2,$$a, e, i, o, u, y : cela fait 6 voyelles.$$);
select pg_temp.q('Les voyelles et les consonnes',$$Dans le mot « papa », quelles sont les voyelles ?$$,'["p et p","a et a","p et a"]',1,$$Dans papa, les voyelles sont les deux a.$$);

select pg_temp.c('CE1','Français','Les accents sur le e',$$Le **e** peut porter trois accents.
**é** (accent aigu) : le médecin, préparer.
**è** (accent grave) : la rivière, la prière.
**ê** (accent circonflexe) : la tête, la fenêtre.$$);
select pg_temp.q('Les accents sur le e',$$Quel mot s'écrit avec « è » ?$$,'["la rivière","la tête","le médecin"]',0,$$On écrit rivière avec un è.$$);
select pg_temp.q('Les accents sur le e',$$Quel mot s'écrit avec « ê » ?$$,'["préparer","la fenêtre","la prière"]',1,$$On écrit fenêtre avec un ê.$$);
select pg_temp.q('Les accents sur le e',$$Quel mot s'écrit avec « é » ?$$,'["tiède","être","le médecin"]',2,$$On écrit médecin avec un é.$$);

select pg_temp.c('CE2','Mathématiques','La table de 3',$$Table de 3 : **3 × 1 = 3**, **3 × 2 = 6**, **3 × 3 = 9**, **3 × 4 = 12**, **3 × 5 = 15**.
On peut aussi compter de 3 en 3 : 3, 6, 9, 12, 15, 18, 21, 24, 27, 30.
Exemple : 4 sachets de 3 mangues font 3 × 4 = **12** mangues.$$);
select pg_temp.q('La table de 3',$$3 × 4 = ?$$,'["9","12","15"]',1,$$3 × 4 = 12.$$);
select pg_temp.q('La table de 3',$$3 × 6 = ?$$,'["18","21","16"]',0,$$On compte de 3 en 3 : 3, 6, 9, 12, 15, 18.$$);
select pg_temp.q('La table de 3',$$Un sac contient 3 oranges. Combien d'oranges dans 5 sacs ?$$,'["8","12","15"]',2,$$5 sacs de 3 oranges : 3 × 5 = 15.$$);

select pg_temp.c('CM1','Mathématiques','Les fractions simples',$$Une fraction partage un tout en parts égales.
**1/2** est la moitié et **1/4** est le quart.
La moitié de 10 est **5**. Le quart de 20 est **5**.$$);
select pg_temp.q('Les fractions simples',$$Quelle est la moitié de 18 ?$$,'["8","9","10"]',1,$$18 partagé en 2 parts égales : 9.$$);
select pg_temp.q('Les fractions simples',$$Quel est le quart de 20 ?$$,'["10","4","5"]',2,$$20 partagé en 4 parts égales : 5.$$);
select pg_temp.q('Les fractions simples',$$Quelle fraction représente la moitié ?$$,'["1/2","1/3","1/4"]',0,$$La moitié s'écrit 1/2.$$);

select pg_temp.c('CM2','Mathématiques','Périmètre et aire du rectangle',$$Le **périmètre** est la longueur du tour d'une figure. Pour un rectangle : **P = 2 × (longueur + largeur)**.
L'**aire** est la taille de la surface : **A = longueur × largeur**.
Exemple : rectangle de 8 cm sur 5 cm. P = 2 × (8 + 5) = **26 cm**. A = 8 × 5 = **40 cm²**.$$);
select pg_temp.q('Périmètre et aire du rectangle',$$Quel est le périmètre d'un rectangle de 8 cm sur 5 cm ?$$,'["13 cm","26 cm","40 cm"]',1,$$P = 2 × (8 + 5) = 26 cm.$$);
select pg_temp.q('Périmètre et aire du rectangle',$$Quelle est l'aire d'un rectangle de 8 cm sur 5 cm ?$$,'["40 cm²","26 cm²","13 cm²"]',0,$$A = 8 × 5 = 40 cm².$$);
select pg_temp.q('Périmètre et aire du rectangle',$$Quel est le périmètre d'un carré de côté 6 cm ?$$,'["12 cm","24 cm","36 cm"]',1,$$Un carré a 4 côtés égaux : 4 × 6 = 24 cm.$$);
