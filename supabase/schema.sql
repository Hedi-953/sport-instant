-- Sport Instant : tables des comptes et des pronos entre amis.
-- À coller une seule fois dans Supabase > SQL Editor > New query > Run.

create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  pseudo text not null check (char_length(pseudo) between 2 and 20),
  points integer not null default 1000,
  operator smallint not null default -1,      -- -1 = aucun opérateur associé
  adult boolean not null default false,       -- a déclaré avoir 18 ans ou plus
  invite_code text not null unique default upper(substr(md5(random()::text), 1, 6)),
  created_at timestamptz not null default now()
);

create table if not exists bets (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles on delete cascade,
  match_id text not null,
  pick smallint not null,
  label text not null,
  odd numeric(6,2) not null,
  stake integer not null check (stake >= 10),
  result smallint not null default 0,         -- 0 en cours, 1 gagné, 2 perdu
  created_at timestamptz not null default now()
);

create table if not exists friendships (
  user_id uuid references profiles on delete cascade,
  friend_id uuid references profiles on delete cascade,
  primary key (user_id, friend_id)
);

alter table profiles enable row level security;
alter table bets enable row level security;
alter table friendships enable row level security;

-- Tout le monde connecté voit les pseudos et les points (pour les classements)
create policy "profils visibles" on profiles for select to authenticated using (true);
create policy "créer son profil" on profiles for insert to authenticated with check (auth.uid() = id);
create policy "modifier son profil" on profiles for update to authenticated using (auth.uid() = id);
-- Les points ne peuvent pas être modifiés depuis le navigateur
revoke insert, update on profiles from authenticated;
grant insert (id, pseudo, operator, adult) on profiles to authenticated;
grant update (pseudo, operator, adult) on profiles to authenticated;

create policy "voir ses paris" on bets for select to authenticated using (auth.uid() = user_id);
create policy "voir ses amis" on friendships for select to authenticated using (auth.uid() = user_id);

-- Placer un prono (appelé par le serveur du site, qui a vérifié la cote)
create or replace function place_bet(p_user uuid, p_match text, p_pick int, p_label text, p_odd numeric, p_stake int)
returns integer language plpgsql security definer set search_path = public as $$
declare left_points integer;
begin
  update profiles set points = points - p_stake where id = p_user and points >= p_stake returning points into left_points;
  if left_points is null then raise exception 'Pas assez de points'; end if;
  insert into bets (user_id, match_id, pick, label, odd, stake) values (p_user, p_match, p_pick, p_label, p_odd, p_stake);
  return left_points;
end $$;

-- Ajouter un ami avec son code d'invitation (dans les deux sens)
create or replace function add_friend(p_user uuid, p_code text)
returns text language plpgsql security definer set search_path = public as $$
declare f profiles;
begin
  select * into f from profiles where invite_code = upper(trim(p_code));
  if f.id is null then raise exception 'Code inconnu'; end if;
  if f.id = p_user then raise exception 'C''est ton propre code'; end if;
  insert into friendships values (p_user, f.id), (f.id, p_user) on conflict do nothing;
  return f.pseudo;
end $$;

-- Régler tous les pronos d'un match terminé : select settle_match('1', 0);
-- (p_winner = 0 pour l'issue 1, 1 pour le nul, 2 pour l'issue 2, etc.)
create or replace function settle_match(p_match text, p_winner int)
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update profiles p set points = p.points + s.gain
    from (select user_id, sum(round(stake * odd))::int as gain from bets
          where match_id = p_match and result = 0 and pick = p_winner group by user_id) s
    where s.user_id = p.id;
  update bets set result = case when pick = p_winner then 1 else 2 end where match_id = p_match and result = 0;
  get diagnostics n = row_count;
  return n;
end $$;

revoke execute on function place_bet, add_friend, settle_match from public, anon, authenticated;
