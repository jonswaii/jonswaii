-- Jon Swaii art drops: boards, taps and claims.
-- Run once in Supabase (jonswaii-gallery): SQL Editor > New query > paste > Run.
-- Visitors never touch the tables directly. Everything goes through the functions below.

create table if not exists drops (
  id text primary key check (id ~ '^[0-9]{3}$'),
  title text check (char_length(title) <= 80),
  spot text check (char_length(spot) <= 200),          -- where you hid it. only you see this.
  dropped_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists drop_taps (
  id uuid primary key default gen_random_uuid(),
  board text not null references drops(id) on delete cascade,
  city text check (char_length(city) <= 60),
  region text check (char_length(region) <= 60),
  country text check (char_length(country) <= 60),
  lat double precision check (lat between -90 and 90),
  lon double precision check (lon between -180 and 180),
  precise boolean not null default false,               -- true only if the visitor allowed exact location
  created_at timestamptz not null default now()
);

create table if not exists drop_claims (
  id bigint generated always as identity primary key,
  board text not null references drops(id) on delete cascade,
  tap uuid references drop_taps(id) on delete set null,
  name text not null check (char_length(name) between 1 and 40),
  ig text check (ig ~ '^[A-Za-z0-9._]{1,30}$'),
  show_public boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists drop_taps_board on drop_taps(board, created_at);
create index if not exists drop_claims_board on drop_claims(board, created_at);

alter table drops enable row level security;
alter table drop_taps enable row level security;
alter table drop_claims enable row level security;
-- no policies on purpose: only the functions below can read or write.

-- Public: what a finder sees on the board's page. No hiding spot, no names, only @s people chose to show.
create or replace function drop_view(p_board text) returns json
language sql security definer set search_path = public stable as $$
  select case when d.id is null then null else json_build_object(
    'id', d.id, 'title', d.title, 'dropped_at', d.dropped_at,
    'taps', (select count(*) from drop_taps t where t.board = d.id),
    'cities', (select count(distinct coalesce(city,'?')) from drop_taps t where t.board = d.id),
    'owners', coalesce((select json_agg(json_build_object(
        'n', o.n, 'at', o.created_at, 'ig', case when o.show_public then o.ig end,
        'city', (select city from drop_taps t where t.id = o.tap)) order by o.n)
      from (select c.*, row_number() over (order by c.created_at) n from drop_claims c where c.board = d.id) o), '[]'::json)
  ) end
  from (select 1) x left join drops d on d.id = p_board;
$$;

-- Public: log one tap or scan. Rough location only.
create or replace function drop_tap(p_board text, p_city text default null, p_region text default null,
  p_country text default null, p_lat double precision default null, p_lon double precision default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  if not exists (select 1 from drops where id = p_board) then return null; end if;
  insert into drop_taps(board, city, region, country, lat, lon)
  values (p_board, left(p_city,60), left(p_region,60), left(p_country,60),
          round(p_lat::numeric, 2)::double precision, round(p_lon::numeric, 2)::double precision)
  returning id into v;
  return v;
end $$;

-- Public: the finder chose "pin it". Only works on a fresh tap.
create or replace function drop_pin(p_tap uuid, p_lat double precision, p_lon double precision)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update drop_taps set lat = round(p_lat::numeric, 4)::double precision, lon = round(p_lon::numeric, 4)::double precision, precise = true
  where id = p_tap and created_at > now() - interval '30 minutes'
    and p_lat between -90 and 90 and p_lon between -180 and 180;
  return found;
end $$;

-- Public: claim the board. Returns which owner number you are.
create or replace function drop_claim(p_board text, p_tap uuid, p_name text, p_ig text, p_public boolean)
returns int language plpgsql security definer set search_path = public as $$
declare v_ig text := nullif(regexp_replace(coalesce(p_ig,''), '^@', ''), '');
begin
  if not exists (select 1 from drops where id = p_board) then raise exception 'no such board'; end if;
  if p_tap is not null and not exists (select 1 from drop_taps where id = p_tap and board = p_board) then p_tap := null; end if;
  -- one claim per tap, so nobody spams the chain from one visit
  if p_tap is not null and exists (select 1 from drop_claims where tap = p_tap) then raise exception 'already claimed from this tap'; end if;
  insert into drop_claims(board, tap, name, ig, show_public)
  values (p_board, p_tap, trim(p_name), v_ig, coalesce(p_public,false));
  return (select count(*) from drop_claims where board = p_board);
end $$;

-- You: everything, behind the same passcode as admin.html.
create or replace function admin_drops(p_pass text) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform pg_sleep(0.3);
  if not public._admin_ok(p_pass) then return null; end if;
  return coalesce((select json_agg(json_build_object(
    'id', d.id, 'title', d.title, 'spot', d.spot, 'dropped_at', d.dropped_at,
    'taps', coalesce((select json_agg(json_build_object('at',t.created_at,'city',t.city,'region',t.region,'country',t.country,
              'lat',t.lat,'lon',t.lon,'precise',t.precise) order by t.created_at) from drop_taps t where t.board=d.id),'[]'::json),
    'claims', coalesce((select json_agg(json_build_object('at',c.created_at,'name',c.name,'ig',c.ig,'public',c.show_public,
              'city',(select city from drop_taps t where t.id=c.tap)) order by c.created_at) from drop_claims c where c.board=d.id),'[]'::json)
  ) order by d.id) from drops d), '[]'::json);
end $$;

-- You: add or edit a board before you hide it.
create or replace function admin_drop_save(p_pass text, p_id text, p_title text, p_spot text, p_dropped_at timestamptz)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not public._admin_ok(p_pass) then return false; end if;
  insert into drops(id, title, spot, dropped_at) values (p_id, nullif(trim(p_title),''), nullif(trim(p_spot),''), coalesce(p_dropped_at, now()))
  on conflict (id) do update set title = excluded.title, spot = excluded.spot, dropped_at = excluded.dropped_at;
  return true;
end $$;

revoke all on function drop_view(text), drop_tap(text,text,text,text,double precision,double precision),
  drop_pin(uuid,double precision,double precision), drop_claim(text,uuid,text,text,boolean),
  admin_drops(text), admin_drop_save(text,text,text,text,timestamptz) from public;
grant execute on function drop_view(text), drop_tap(text,text,text,text,double precision,double precision),
  drop_pin(uuid,double precision,double precision), drop_claim(text,uuid,text,text,boolean),
  admin_drops(text), admin_drop_save(text,text,text,text,timestamptz) to anon, authenticated;
