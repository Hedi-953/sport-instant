-- Sport Instant v3 : date de naissance, âge minimum, pseudos uniques.
-- À coller dans Supabase > SQL Editor > New query > Run, après schema.sql et v2.sql. Peut être relancé sans risque.

alter table profiles add column if not exists birthdate date;

-- Âge en années révolues
create or replace function age_years(d date) returns int language sql immutable as $$
  select extract(year from age(current_date, d))::int
$$;

-- Pseudo : 3 à 20 caractères, lettres, chiffres et # - _ uniquement
alter table profiles drop constraint if exists profiles_pseudo_check;
alter table profiles drop constraint if exists pseudo_format;
alter table profiles add constraint pseudo_format check (pseudo ~ '^[A-Za-z0-9#_-]{3,20}$') not valid;
-- Unique sans tenir compte des majuscules (Hedi = HEDI)
create unique index if not exists profiles_pseudo_unique on profiles (lower(pseudo));

-- Date de naissance plausible ; « majeur » est calculé à partir d'elle (impossible à trafiquer depuis le navigateur)
alter table profiles drop constraint if exists birthdate_ok;
alter table profiles add constraint birthdate_ok check (birthdate is null or (birthdate > date '1900-01-01' and birthdate <= current_date)) not valid;

create or replace function profiles_age_rules() returns trigger language plpgsql as $$
begin
  if new.birthdate is not null then
    new.adult := age_years(new.birthdate) >= 18;
  end if;
  if not new.adult then new.operator := -1; end if; -- pas d'opérateur de paris associé avant 18 ans
  return new;
end $$;
drop trigger if exists profiles_age on profiles;
create trigger profiles_age before insert or update on profiles for each row execute function profiles_age_rules();

-- Le navigateur peut donner sa date de naissance à la création du compte, mais ne peut plus la changer ensuite,
-- ni modifier lui-même « majeur »
revoke insert, update on profiles from authenticated;
grant insert (id, pseudo, operator, country, favs, birthdate) on profiles to authenticated;
grant update (pseudo, operator, country, favs) on profiles to authenticated;

-- Pronos entre amis : 15 ans minimum
create or replace function place_bet(p_user uuid, p_match text, p_pick int, p_label text, p_odd numeric, p_stake int)
returns integer language plpgsql security definer set search_path = public as $$
declare left_points integer; b date;
begin
  select birthdate into b from profiles where id = p_user;
  if b is not null and age_years(b) < 15 then raise exception 'Moins de 15 ans'; end if;
  update profiles set points = points - p_stake where id = p_user and points >= p_stake returning points into left_points;
  if left_points is null then raise exception 'Pas assez de points'; end if;
  insert into bets (user_id, match_id, pick, label, odd, stake) values (p_user, p_match, p_pick, p_label, p_odd, p_stake);
  return left_points;
end $$;

create or replace function create_league(p_user uuid, p_name text)
returns text language plpgsql security definer set search_path = public as $$
declare l leagues; b date;
begin
  select birthdate into b from profiles where id = p_user;
  if b is not null and age_years(b) < 15 then raise exception 'Moins de 15 ans'; end if;
  if (select count(*) from leagues where owner = p_user) >= 10 then raise exception 'Trop de ligues'; end if;
  insert into leagues (name, owner) values (trim(p_name), p_user) returning * into l;
  insert into league_members (league_id, user_id) values (l.id, p_user);
  return l.code;
end $$;

create or replace function join_league(p_user uuid, p_code text)
returns text language plpgsql security definer set search_path = public as $$
declare l leagues; b date;
begin
  select birthdate into b from profiles where id = p_user;
  if b is not null and age_years(b) < 15 then raise exception 'Moins de 15 ans'; end if;
  select * into l from leagues where code = upper(trim(p_code));
  if l.id is null then raise exception 'Code inconnu'; end if;
  if (select count(*) from league_members where league_id = l.id) >= 50 then raise exception 'Ligue complète'; end if;
  insert into league_members (league_id, user_id) values (l.id, p_user) on conflict do nothing;
  return l.name;
end $$;
revoke execute on function place_bet, create_league, join_league from public, anon, authenticated;

-- Pseudos déjà pris parmi une liste (pour proposer des pseudos libres) : ne renvoie que des pseudos, rien d'autre
create or replace function pseudos_taken(p_list text[])
returns setof text language sql security definer set search_path = public stable as $$
  select pseudo from profiles where lower(pseudo) = any (select lower(x) from unnest(p_list[1:20]) x);
$$;
grant execute on function pseudos_taken(text[]) to anon, authenticated;

-- Compte créé avant la date de naissance : on peut la donner une seule fois
create or replace function set_birthdate(p_date date)
returns void language plpgsql security definer set search_path = public as $$
begin
  update profiles set birthdate = p_date where id = auth.uid() and birthdate is null;
end $$;
revoke execute on function set_birthdate(date) from public, anon;
grant execute on function set_birthdate(date) to authenticated;
