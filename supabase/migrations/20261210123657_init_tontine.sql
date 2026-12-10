create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null
);
create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 80),
  monthly_amount numeric(12,2) not null check (monthly_amount > 0),
  invite_code text not null unique check (invite_code ~ '^[A-Z]{6}$'),
  admin_id uuid not null references public.profiles,
  created_at timestamptz not null default now()
);
create table public.members (
  group_id uuid references public.groups on delete cascade,
  user_id uuid references public.profiles on delete cascade,
  joined_at timestamptz not null default now(),
  primary key(group_id, user_id)
);
create index members_user_idx on public.members(user_id);
create table public.contributions (
  group_id uuid not null,
  user_id uuid not null,
  month date not null check (extract(day from month) = 1),
  paid boolean not null default false,
  primary key(group_id, user_id, month),
  foreign key(group_id, user_id) references public.members on delete cascade
);
create table public.draw_order (
  group_id uuid not null,
  user_id uuid not null,
  position integer not null check(position > 0),
  primary key(group_id, user_id),
  unique(group_id, position),
  foreign key(group_id, user_id) references public.members on delete cascade
);
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;
create function private.is_member(gid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.members where group_id = gid and user_id = auth.uid());
$$;
create function private.is_admin(gid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.groups where id = gid and admin_id = auth.uid());
$$;
create function private.shares_group(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.members a join public.members b using(group_id)
    where a.user_id = auth.uid() and b.user_id = uid);
$$;
create function private.new_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, display_name)
  values(new.id, coalesce(nullif(left(new.raw_user_meta_data->>'display_name',80),''), split_part(new.email,'@',1), 'Membre'));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function private.new_profile();
insert into public.profiles(id, display_name)
select id, coalesce(nullif(left(raw_user_meta_data->>'display_name',80),''), split_part(email,'@',1), 'Membre') from auth.users;
alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.members enable row level security;
alter table public.contributions enable row level security;
alter table public.draw_order enable row level security;
create policy profiles_read on public.profiles for select to authenticated
using(id = auth.uid() or private.shares_group(id));
create policy groups_read on public.groups for select to authenticated using(private.is_member(id));
create policy members_read on public.members for select to authenticated using(private.is_member(group_id));
create policy contributions_read on public.contributions for select to authenticated using(private.is_member(group_id));
create policy contributions_insert on public.contributions for insert to authenticated
with check(private.is_member(group_id) and (user_id = auth.uid() or private.is_admin(group_id)));
create policy contributions_update on public.contributions for update to authenticated
using(private.is_member(group_id) and (user_id = auth.uid() or private.is_admin(group_id)))
with check(private.is_member(group_id) and (user_id = auth.uid() or private.is_admin(group_id)));
create policy draw_read on public.draw_order for select to authenticated using(private.is_member(group_id));
create function public.create_group(p_name text, p_amount numeric) returns uuid
language plpgsql security definer set search_path = '' as $$
declare gid uuid; code text; i integer;
begin
  if auth.uid() is null then raise exception 'Connexion requise.'; end if;
  if p_name is null or length(trim(p_name)) not between 1 and 80 or p_amount is null or p_amount <= 0 or p_amount > 9999999999.99 then
    raise exception 'Nom ou montant invalide.';
  end if;
  loop
    code := '';
    for i in 1..6 loop code := code || chr(65 + floor(random()*26)::integer); end loop;
    begin
      insert into public.groups(name, monthly_amount, invite_code, admin_id)
      values(trim(p_name), p_amount, code, auth.uid()) returning id into gid;
      exit;
    exception when unique_violation then null;
    end;
  end loop;
  insert into public.members(group_id, user_id) values(gid, auth.uid());
  return gid;
end;
$$;
create function public.join_group(p_code text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare gid uuid;
begin
  if auth.uid() is null then raise exception 'Connexion requise.'; end if;
  select id into gid from public.groups where invite_code = upper(trim(p_code)) for update;
  if gid is null then raise exception 'Code introuvable.'; end if;
  if exists(select 1 from public.members where group_id = gid and user_id = auth.uid()) then return gid; end if;
  if exists(select 1 from public.draw_order where group_id = gid) then raise exception 'Le tirage a déjà eu lieu. Ce groupe est complet.'; end if;
  insert into public.members(group_id, user_id) values(gid, auth.uid());
  return gid;
end;
$$;
create function public.run_draw(p_group_id uuid) returns setof public.draw_order
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.groups where id = p_group_id and admin_id = auth.uid() for update;
  if not found then raise exception 'Seul l’administrateur peut lancer le tirage.'; end if;
  if (select count(*) from public.members where group_id = p_group_id) < 2 then raise exception 'Il faut au moins deux membres.'; end if;
  -- Retrying a draw returns its immutable result.
  if not exists(select 1 from public.draw_order where group_id = p_group_id) then
    insert into public.draw_order(group_id, user_id, position)
    select p_group_id, user_id, row_number() over(order by random())::integer
    from public.members where group_id = p_group_id;
  end if;
  return query select * from public.draw_order where group_id = p_group_id order by position;
end;
$$;
revoke all on public.profiles, public.groups, public.members, public.contributions, public.draw_order from anon, authenticated;
grant select on public.profiles, public.groups, public.members, public.contributions, public.draw_order to authenticated;
grant insert on public.contributions to authenticated;
grant update(paid) on public.contributions to authenticated;
revoke all on function public.create_group(text,numeric), public.join_group(text), public.run_draw(uuid) from public, anon;
grant execute on function public.create_group(text,numeric), public.join_group(text), public.run_draw(uuid) to authenticated;
revoke all on function private.is_member(uuid), private.is_admin(uuid), private.shares_group(uuid), private.new_profile() from public, anon;
grant execute on function private.is_member(uuid), private.is_admin(uuid), private.shares_group(uuid) to authenticated;
alter publication supabase_realtime add table public.contributions, public.draw_order, public.members;
