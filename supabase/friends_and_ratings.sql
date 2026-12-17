-- Amis et notes.
--
-- À exécuter une fois dans Supabase → SQL Editor (le script peut être relancé
-- sans risque).
--
-- Ce que ça crée :
--   profiles     pseudo public de chaque utilisateur (visible des membres
--                connectés, pour pouvoir se chercher entre amis)
--   friendships  demandes d'ami (en attente / acceptées)
--   ratings      note de 1 à 5 étoiles par titre
--   is_friend()  vrai si l'utilisateur connecté et l'autre sont amis
-- et une règle de lecture qui laisse les amis voir les listes (user_shows).
-- Le détail des épisodes cochés (watched_episodes) reste privé.

-- ---------------------------------------------------------------------------
-- Pseudos
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null
    constraint username_format check (username ~ '^[A-Za-z0-9_.-]{3,20}$'),
  created_at timestamptz not null default now()
);

-- Un pseudo est unique sans tenir compte des majuscules.
create unique index if not exists profiles_username_key
  on public.profiles (lower(username));

alter table public.profiles enable row level security;

drop policy if exists "Members can see usernames" on public.profiles;
create policy "Members can see usernames" on public.profiles
  for select to authenticated using (true);

drop policy if exists "Users can create their profile" on public.profiles;
create policy "Users can create their profile" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "Users can update their profile" on public.profiles;
create policy "Users can update their profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Les membres ne voient que l'identifiant et le pseudo : pas la date
-- d'inscription (created_at).
revoke select on public.profiles from authenticated, anon;
grant select (id, username) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Amitiés
-- ---------------------------------------------------------------------------

create table if not exists public.friendships (
  requester_id uuid not null references auth.users (id) on delete cascade,
  addressee_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);

-- Une seule relation par paire, quel que soit celui qui a demandé.
create unique index if not exists friendships_pair_key on public.friendships (
  least(requester_id, addressee_id), greatest(requester_id, addressee_id)
);
create index if not exists friendships_addressee_idx
  on public.friendships (addressee_id);

alter table public.friendships enable row level security;

drop policy if exists "Users can see their friendships" on public.friendships;
create policy "Users can see their friendships" on public.friendships
  for select to authenticated
  using ((select auth.uid()) in (requester_id, addressee_id));

-- On ne peut envoyer une demande qu'en son nom, et seulement en attente.
drop policy if exists "Users can send friend requests" on public.friendships;
create policy "Users can send friend requests" on public.friendships
  for insert to authenticated
  with check ((select auth.uid()) = requester_id and status = 'pending');

-- Seul le destinataire peut accepter.
drop policy if exists "Addressees can accept requests" on public.friendships;
create policy "Addressees can accept requests" on public.friendships
  for update to authenticated
  using ((select auth.uid()) = addressee_id)
  with check ((select auth.uid()) = addressee_id and status = 'accepted');

-- Chacun peut refuser, annuler ou mettre fin à une amitié.
drop policy if exists "Users can remove their friendships" on public.friendships;
create policy "Users can remove their friendships" on public.friendships
  for delete to authenticated
  using ((select auth.uid()) in (requester_id, addressee_id));

-- Accepter ne doit changer que le statut : sans cette restriction, le
-- destinataire pourrait remplacer le demandeur par quelqu'un d'autre.
revoke update on public.friendships from authenticated, anon;
grant update (status) on public.friendships to authenticated;

-- Anti-spam : au plus 50 demandes envoyées en attente par compte.
create or replace function public.limit_pending_friend_requests()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (
    select count(*) from public.friendships
    where requester_id = new.requester_id and status = 'pending'
  ) >= 50 then
    raise exception 'Trop de demandes d''ami en attente.'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

revoke execute on function public.limit_pending_friend_requests()
  from public, anon, authenticated;

drop trigger if exists friendships_pending_limit on public.friendships;
create trigger friendships_pending_limit
  before insert on public.friendships
  for each row execute function public.limit_pending_friend_requests();

create or replace function public.is_friend(other uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.friendships f
    where f.status = 'accepted'
      and (
        (f.requester_id = (select auth.uid()) and f.addressee_id = other)
        or (f.addressee_id = (select auth.uid()) and f.requester_id = other)
      )
  );
$$;

revoke execute on function public.is_friend(uuid) from public, anon;
grant execute on function public.is_friend(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Notes
-- ---------------------------------------------------------------------------

create table if not exists public.ratings (
  user_id uuid not null references auth.users (id) on delete cascade,
  tmdb_id integer not null,
  media_type text not null check (media_type in ('movie', 'tv')),
  rating smallint not null check (rating between 1 and 5),
  updated_at timestamptz not null default now(),
  primary key (user_id, tmdb_id, media_type)
);

create index if not exists ratings_title_idx
  on public.ratings (tmdb_id, media_type);

alter table public.ratings enable row level security;

drop policy if exists "Users and friends can see ratings" on public.ratings;
create policy "Users and friends can see ratings" on public.ratings
  for select to authenticated
  using ((select auth.uid()) = user_id or public.is_friend(user_id));

drop policy if exists "Users can rate" on public.ratings;
create policy "Users can rate" on public.ratings
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Users can change their rating" on public.ratings;
create policy "Users can change their rating" on public.ratings
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users can remove their rating" on public.ratings;
create policy "Users can remove their rating" on public.ratings
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Listes visibles des amis
-- ---------------------------------------------------------------------------

drop policy if exists "Friends can view shows" on public.user_shows;
create policy "Friends can view shows" on public.user_shows
  for select to authenticated using (public.is_friend(user_id));

create index if not exists user_shows_title_idx
  on public.user_shows (tmdb_id, media_type);
