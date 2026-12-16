-- Sport Instant, compléments (Premium, newsletter, pronos de la communauté).
-- À coller dans Supabase > SQL Editor > New query > Run, après schema.sql. Peut être relancé sans risque.

-- Premium : date de fin d'abonnement (modifiable uniquement par le serveur du site)
alter table profiles add column if not exists premium_until timestamptz;

-- Newsletter du week-end
create table if not exists newsletter (
  email text primary key check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  country text not null default 'FR',
  created_at timestamptz not null default now()
);
alter table newsletter enable row level security; -- aucun accès depuis le navigateur

-- Pronos de la communauté : nombre de pronos par issue (aucune donnée personnelle)
create or replace function community_picks(p_match text)
returns table (pick smallint, n bigint)
language sql security definer set search_path = public stable as $$
  select pick, count(*) from bets where match_id = p_match group by pick;
$$;
grant execute on function community_picks(text) to anon, authenticated;

-- Classement des ligues : on ajoute l'étoile Premium
drop function if exists my_leagues(uuid);
create function my_leagues(p_user uuid)
returns table (league_id bigint, name text, code text, is_owner boolean, member uuid, pseudo text, points integer, premium boolean)
language sql security definer set search_path = public as $$
  select l.id, l.name, l.code, l.owner = p_user, p.id, p.pseudo, p.points, coalesce(p.premium_until > now(), false)
  from leagues l
  join league_members me on me.league_id = l.id and me.user_id = p_user
  join league_members m on m.league_id = l.id
  join profiles p on p.id = m.user_id
  order by l.created_at, p.points desc;
$$;
revoke execute on function my_leagues(uuid) from public, anon, authenticated;
