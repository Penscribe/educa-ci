-- À exécuter APRÈS schema.sql
alter table profils add column if not exists nom text, add column if not exists etablissement text, add column if not exists telephone text, add column if not exists identifiant text;
create unique index if not exists profils_identifiant_uq on profils(identifiant);
-- Plus aucune modification directe par le client : tout passe par le serveur (empêche de changer son rôle ou ses points)
drop policy if exists "profil: modifier soi" on profils;
alter function est_admin() set search_path=public;
create table if not exists codes_enfants(eleve_id uuid primary key references profils on delete cascade,pin_hash text not null,tentatives int not null default 0,verrou_jusqu timestamptz);
alter table codes_enfants enable row level security; -- aucune policy : accessible uniquement avec la clé serveur
create table if not exists activites(id serial primary key,eleve_id uuid references profils on delete cascade,matiere_id int references matieres,type text check(type in('exercice','cepe','cours','tuteur')),score int check(score between 0 and 100),duree_sec int default 0,created_at timestamptz default now());
alter table activites enable row level security;
create policy "activites lecture" on activites for select using(eleve_id=auth.uid() or eleve_id in(select id from profils where parent_id=auth.uid()) or est_admin());
create or replace function creer_profil_parent() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if coalesce(new.raw_app_meta_data->>'enfant','')='true' then return new; end if;
 insert into profils(id,role,prenom,nom,telephone) values(new.id,'parent',left(coalesce(new.raw_user_meta_data->>'prenom','Parent'),40),left(coalesce(new.raw_user_meta_data->>'nom',''),40),left(coalesce(new.raw_user_meta_data->>'telephone',''),20));
 return new; end $$;
drop trigger if exists apres_inscription on auth.users;
create trigger apres_inscription after insert on auth.users for each row execute function creer_profil_parent();
grant select on profils,progression,badges,echanges_ia,cours,matieres,exercices,activites to authenticated;
grant insert on echanges_ia to authenticated;
grant usage on all sequences in schema public to authenticated;
