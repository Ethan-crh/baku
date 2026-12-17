-- Tables de base : titres suivis (user_shows) et épisodes cochés
-- (watched_episodes), avec leurs règles de sécurité.
--
-- À exécuter dans Supabase → SQL Editor. Sans risque à relancer : sur une base
-- existante, les tables ne sont pas recréées, seules les règles et les
-- contrôles ci-dessous sont (ré)appliqués.
--
-- Ordre pour une base neuve : ce fichier, puis user_shows_created_at.sql,
-- friends_and_ratings.sql et delete_my_account.sql.
--
-- Toutes les lectures et écritures passent par la clé publique depuis le
-- navigateur : ce sont ces règles (Row Level Security) qui protègent les
-- données. Chacun ne voit et ne modifie que ses propres lignes ; les amis
-- peuvent lire user_shows (règle « Friends can view shows » de
-- friends_and_ratings.sql). watched_episodes reste strictement privée.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.user_shows (
  user_id uuid not null references auth.users (id) on delete cascade,
  tmdb_id integer not null,
  media_type text not null,
  status text not null,
  created_at timestamptz not null default now(),
  unique (user_id, tmdb_id, media_type)
);

create table if not exists public.watched_episodes (
  user_id uuid not null references auth.users (id) on delete cascade,
  tmdb_id integer not null,
  season_number integer not null,
  episode_number integer not null,
  unique (user_id, tmdb_id, season_number, episode_number)
);

alter table public.user_shows enable row level security;
alter table public.watched_episodes enable row level security;

-- ---------------------------------------------------------------------------
-- Valeurs autorisées
-- ---------------------------------------------------------------------------
-- « not valid » : les lignes déjà présentes ne sont pas revérifiées (le
-- script ne peut donc pas échouer sur d'anciennes données), mais toute
-- nouvelle ligne ou modification doit respecter la règle.

alter table public.user_shows drop constraint if exists user_shows_values_check;
alter table public.user_shows add constraint user_shows_values_check check (
  tmdb_id > 0
  and media_type in ('movie', 'tv')
  and status in ('a_voir', 'en_cours', 'termine', 'abandonne')
) not valid;

alter table public.watched_episodes drop constraint if exists watched_episodes_values_check;
alter table public.watched_episodes add constraint watched_episodes_values_check check (
  tmdb_id > 0
  and season_number between 0 and 9999
  and episode_number between 0 and 99999
) not valid;

-- ---------------------------------------------------------------------------
-- Règles d'accès
-- ---------------------------------------------------------------------------
-- (select auth.uid()) plutôt que auth.uid() : la valeur est calculée une
-- seule fois par requête, et non pour chaque ligne.

drop policy if exists "Users can view their own shows" on public.user_shows;
create policy "Users can view their own shows" on public.user_shows
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own shows" on public.user_shows;
create policy "Users can insert their own shows" on public.user_shows
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own shows" on public.user_shows;
create policy "Users can update their own shows" on public.user_shows
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own shows" on public.user_shows;
create policy "Users can delete their own shows" on public.user_shows
  for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users can view their own watched episodes" on public.watched_episodes;
create policy "Users can view their own watched episodes" on public.watched_episodes
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own watched episodes" on public.watched_episodes;
create policy "Users can insert their own watched episodes" on public.watched_episodes
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own watched episodes" on public.watched_episodes;
create policy "Users can delete their own watched episodes" on public.watched_episodes
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Pas de règle de modification sur watched_episodes : une ligne se coche
-- (insert) ou se décoche (delete), jamais ne se modifie.

-- ---------------------------------------------------------------------------
-- Plafonds par compte
-- ---------------------------------------------------------------------------
-- Empêchent un compte de remplir la base (et le quota Supabase) à coups de
-- requêtes. Très au-dessus d'un usage réel : One Piece compte environ
-- 1 150 épisodes. Vérifiés une fois par requête, pas pour chaque ligne.

create or replace function public.enforce_row_quota()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  max_rows integer := tg_argv[0]::integer;
  over_quota boolean;
begin
  execute format(
    'select exists (
       select 1 from (select distinct user_id from inserted) u
       where (select count(*) from %I.%I t where t.user_id = u.user_id) > $1
     )',
    tg_table_schema, tg_table_name
  ) into over_quota using max_rows;

  if over_quota then
    raise exception 'Limite de % lignes par compte atteinte.', max_rows
      using errcode = 'check_violation';
  end if;
  return null;
end;
$$;

revoke execute on function public.enforce_row_quota() from public, anon, authenticated;

drop trigger if exists user_shows_quota on public.user_shows;
create trigger user_shows_quota
  after insert on public.user_shows
  referencing new table as inserted
  for each statement execute function public.enforce_row_quota('10000');

drop trigger if exists watched_episodes_quota on public.watched_episodes;
create trigger watched_episodes_quota
  after insert on public.watched_episodes
  referencing new table as inserted
  for each statement execute function public.enforce_row_quota('100000');
