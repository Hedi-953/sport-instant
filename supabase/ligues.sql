-- Sport Instant : ligues privées entre amis.
-- À coller dans Supabase > SQL Editor > New query > Run, APRÈS schema.sql (une seule fois).

create table if not exists leagues (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 2 and 30),
  code text not null unique default 'L' || upper(substr(md5(random()::text), 1, 5)),
  owner uuid not null references profiles on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists league_members (
  league_id bigint references leagues on delete cascade,
  user_id uuid references profiles on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (league_id, user_id)
);

-- Aucun accès direct depuis le navigateur : tout passe par le serveur du site (/api/league)
alter table leagues enable row level security;
alter table league_members enable row level security;

create or replace function create_league(p_user uuid, p_name text)
returns text language plpgsql security definer set search_path = public as $$
declare l leagues;
begin
  if (select count(*) from leagues where owner = p_user) >= 10 then raise exception 'Trop de ligues'; end if;
  insert into leagues (name, owner) values (trim(p_name), p_user) returning * into l;
  insert into league_members (league_id, user_id) values (l.id, p_user);
  return l.code;
end $$;

create or replace function join_league(p_user uuid, p_code text)
returns text language plpgsql security definer set search_path = public as $$
declare l leagues;
begin
  select * into l from leagues where code = upper(trim(p_code));
  if l.id is null then raise exception 'Code inconnu'; end if;
  if (select count(*) from league_members where league_id = l.id) >= 50 then raise exception 'Ligue complète'; end if;
  insert into league_members (league_id, user_id) values (l.id, p_user) on conflict do nothing;
  return l.name;
end $$;

create or replace function leave_league(p_user uuid, p_league bigint)
returns void language sql security definer set search_path = public as $$
  delete from league_members where league_id = p_league and user_id = p_user;
$$;

-- Les ligues de l'utilisateur, avec le pseudo et les points de chaque membre
create or replace function my_leagues(p_user uuid)
returns table (league_id bigint, name text, code text, is_owner boolean, member uuid, pseudo text, points integer)
language sql security definer set search_path = public as $$
  select l.id, l.name, l.code, l.owner = p_user, p.id, p.pseudo, p.points
  from leagues l
  join league_members me on me.league_id = l.id and me.user_id = p_user
  join league_members m on m.league_id = l.id
  join profiles p on p.id = m.user_id
  order by l.created_at, p.points desc;
$$;

revoke execute on function create_league, join_league, leave_league, my_leagues from public, anon, authenticated;
