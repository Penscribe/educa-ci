-- À exécuter APRÈS schema.sql, schema2.sql et schema3.sql
alter table exercices add column if not exists publie boolean not null default true;
drop policy if exists "exercices public" on exercices;
drop policy if exists "exercices publies" on exercices;
create policy "exercices publies" on exercices for select using(publie or est_admin());
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
