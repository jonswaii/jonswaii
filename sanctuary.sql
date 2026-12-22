-- Sanctuary Sessions: community floor (rooftop). Additive only; touches no existing table.
-- Everything social needs a signed-in, non-anonymous resident account (auth.users).
-- Walking around and the live count use Realtime presence and need no account.

create or replace function public.sanc_uid() returns uuid language sql stable as $$
  select case when coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then null else auth.uid() end $$;

create table if not exists public.sanctuary_bans(
  user_id uuid primary key references auth.users(id) on delete cascade,
  reason text, created_at timestamptz not null default now());
alter table public.sanctuary_bans enable row level security;

create or replace function public.sanc_banned(u uuid) returns boolean
  language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.sanctuary_bans b where b.user_id=u) $$;

create table if not exists public.sanctuary_profiles(
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 2 and 32),
  discipline text not null check (discipline in ('Music & performance','Production & engineering','Visual art','Film & photography','Writing')),
  bio text check (char_length(bio)<=500),
  city text check (char_length(city)<=60),
  links jsonb not null default '[]'::jsonb check (jsonb_typeof(links)='array' and jsonb_array_length(links)<=5),
  open_to_collab boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.sanctuary_profiles enable row level security;
create policy sp_read on public.sanctuary_profiles for select to anon, authenticated using (not public.sanc_banned(user_id));
create policy sp_ins on public.sanctuary_profiles for insert to authenticated with check (user_id=public.sanc_uid() and not public.sanc_banned(user_id));
create policy sp_upd on public.sanctuary_profiles for update to authenticated using (user_id=public.sanc_uid()) with check (user_id=public.sanc_uid() and not public.sanc_banned(user_id));
create policy sp_del on public.sanctuary_profiles for delete to authenticated using (user_id=public.sanc_uid());

-- links must be https urls
create or replace function public.sanc_profile_clean() returns trigger language plpgsql set search_path=public as $$
declare l jsonb; begin
  new.display_name:=btrim(new.display_name); new.updated_at:=now();
  for l in select * from jsonb_array_elements(new.links) loop
    if jsonb_typeof(l)<>'string' or (l#>>'{}') !~ '^https://[^\s<>"]{3,300}$' then raise exception 'Links must be https URLs'; end if;
  end loop; return new; end $$;
create trigger sanc_profile_clean before insert or update on public.sanctuary_profiles for each row execute function public.sanc_profile_clean();

-- tenancy: written only by the Stripe webhook (service role)
create table if not exists public.sanctuary_tenants(
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'incomplete',
  current_period_end timestamptz,
  stripe_customer text, stripe_subscription text unique,
  updated_at timestamptz not null default now());
alter table public.sanctuary_tenants enable row level security;
create policy st_own on public.sanctuary_tenants for select to authenticated using (user_id=public.sanc_uid());

create or replace function public.sanc_is_tenant(u uuid) returns boolean
  language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.sanctuary_tenants t where t.user_id=u and u=public.sanc_uid() and t.status in ('active','trialing')
    and (t.current_period_end is null or t.current_period_end>now()-interval '2 days')) $$;

-- blocks
create table if not exists public.sanctuary_blocks(
  blocker uuid not null references auth.users(id) on delete cascade,
  blocked uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), primary key(blocker,blocked), check (blocker<>blocked));
alter table public.sanctuary_blocks enable row level security;
create policy sb_own on public.sanctuary_blocks for all to authenticated using (blocker=public.sanc_uid()) with check (blocker=public.sanc_uid());

create or replace function public.sanc_blocked(a uuid,b uuid) returns boolean
  language sql stable security definer set search_path=public as $$
  select public.sanc_uid() in (a,b) and exists(select 1 from public.sanctuary_blocks where (blocker=a and blocked=b) or (blocker=b and blocked=a)) $$;

-- flood guard shared by chat, DMs and posts
create or replace function public.sanc_rate(tbl text,col text,lim int,secs int) returns void language plpgsql security definer set search_path=public as $$
declare n int; begin
  execute format('select count(*) from public.%I where %I=$1 and created_at>now()-make_interval(secs=>$2)',tbl,col) into n using public.sanc_uid(),secs;
  if n>=lim then raise exception 'Slow down a little' using errcode='P0001'; end if; end $$;
revoke all on function public.sanc_rate(text,text,int,int) from public, anon, authenticated;

-- private messages
create table if not exists public.sanctuary_messages(
  id bigint generated always as identity primary key,
  sender uuid not null references auth.users(id) on delete cascade,
  recipient uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now(), read_at timestamptz, check (sender<>recipient));
create index if not exists sanctuary_messages_pair on public.sanctuary_messages(recipient,sender,created_at desc);
create index if not exists sanctuary_messages_sender on public.sanctuary_messages(sender,created_at desc);
alter table public.sanctuary_messages enable row level security;
create policy sm_read on public.sanctuary_messages for select to authenticated using (public.sanc_uid() in (sender,recipient));
create policy sm_send on public.sanctuary_messages for insert to authenticated with check (
  sender=public.sanc_uid() and read_at is null and not public.sanc_banned(sender)
  and exists(select 1 from public.sanctuary_profiles p where p.user_id=recipient)
  and exists(select 1 from public.sanctuary_profiles p where p.user_id=sender)
  and not public.sanc_blocked(sender,recipient));
create or replace function public.sanc_msg_guard() returns trigger language plpgsql security definer set search_path=public as $$
begin perform public.sanc_rate('sanctuary_messages','sender',20,60); new.created_at:=now(); return new; end $$;
create trigger sanc_msg_guard before insert on public.sanctuary_messages for each row execute function public.sanc_msg_guard();
create or replace function public.sanctuary_mark_read(p_from uuid) returns void language sql security definer set search_path=public as $$
  update public.sanctuary_messages set read_at=now() where recipient=public.sanc_uid() and sender=p_from and read_at is null $$;
revoke all on function public.sanctuary_mark_read(uuid) from public, anon; grant execute on function public.sanctuary_mark_read(uuid) to authenticated;

-- rooftop chat (public, persisted so it can be moderated)
create table if not exists public.sanctuary_chat(
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 280),
  hidden boolean not null default false,
  created_at timestamptz not null default now());
create index if not exists sanctuary_chat_recent on public.sanctuary_chat(created_at desc);
alter table public.sanctuary_chat enable row level security;
create policy sc_read on public.sanctuary_chat for select to anon, authenticated using (not hidden and not public.sanc_banned(user_id));
create policy sc_send on public.sanctuary_chat for insert to authenticated with check (
  user_id=public.sanc_uid() and not hidden and not public.sanc_banned(user_id)
  and exists(select 1 from public.sanctuary_profiles p where p.user_id=sanctuary_chat.user_id));
create policy sc_del on public.sanctuary_chat for delete to authenticated using (user_id=public.sanc_uid());
create or replace function public.sanc_chat_guard() returns trigger language plpgsql security definer set search_path=public as $$
begin perform public.sanc_rate('sanctuary_chat','user_id',6,30); new.created_at:=now(); return new; end $$;
create trigger sanc_chat_guard before insert on public.sanctuary_chat for each row execute function public.sanc_chat_guard();

-- boards: collaboration, opportunities/jobs, community events
create table if not exists public.sanctuary_posts(
  id bigint generated always as identity primary key,
  author uuid not null references auth.users(id) on delete cascade,
  board text not null check (board in ('collab','jobs','events')),
  title text not null check (char_length(btrim(title)) between 3 and 120),
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  link text check (link is null or link ~ '^https://[^\s<>"]{3,300}$'),
  event_at timestamptz, hidden boolean not null default false,
  created_at timestamptz not null default now());
create index if not exists sanctuary_posts_board on public.sanctuary_posts(board,created_at desc);
alter table public.sanctuary_posts enable row level security;
create policy spo_read on public.sanctuary_posts for select to anon, authenticated using (not hidden and not public.sanc_banned(author));
create policy spo_ins on public.sanctuary_posts for insert to authenticated with check (
  author=public.sanc_uid() and not hidden and not public.sanc_banned(author)
  and exists(select 1 from public.sanctuary_profiles p where p.user_id=author));
create policy spo_del on public.sanctuary_posts for delete to authenticated using (author=public.sanc_uid());
create or replace function public.sanc_post_guard() returns trigger language plpgsql security definer set search_path=public as $$
begin perform public.sanc_rate('sanctuary_posts','author',5,3600); new.created_at:=now(); return new; end $$;
create trigger sanc_post_guard before insert on public.sanctuary_posts for each row execute function public.sanc_post_guard();

-- reports (write-only for members; read by admin RPC)
create table if not exists public.sanctuary_reports(
  id bigint generated always as identity primary key,
  reporter uuid not null references auth.users(id) on delete cascade,
  target_user uuid references auth.users(id) on delete set null,
  target_kind text not null check (target_kind in ('profile','chat','message','post','presence')),
  target_id text, reason text not null check (char_length(btrim(reason)) between 3 and 1000),
  status text not null default 'open' check (status in ('open','actioned','dismissed')),
  created_at timestamptz not null default now());
alter table public.sanctuary_reports enable row level security;
create policy sr_ins on public.sanctuary_reports for insert to authenticated with check (reporter=public.sanc_uid() and status='open');
create or replace function public.sanc_report_guard() returns trigger language plpgsql security definer set search_path=public as $$
begin perform public.sanc_rate('sanctuary_reports','reporter',10,3600); new.created_at:=now(); return new; end $$;
create trigger sanc_report_guard before insert on public.sanctuary_reports for each row execute function public.sanc_report_guard();

-- stage applications
create table if not exists public.sanctuary_stage_apps(
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  act_name text not null check (char_length(btrim(act_name)) between 2 and 80),
  discipline text not null,
  link text check (link is null or link ~ '^https://[^\s<>"]{3,300}$'),
  pitch text not null check (char_length(btrim(pitch)) between 10 and 1200),
  format text not null check (format in ('open_mic','showcase','performance')),
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now());
alter table public.sanctuary_stage_apps enable row level security;
create policy ssa_own on public.sanctuary_stage_apps for select to authenticated using (user_id=public.sanc_uid());
create policy ssa_ins on public.sanctuary_stage_apps for insert to authenticated with check (user_id=public.sanc_uid() and status='pending' and not public.sanc_banned(user_id));
create or replace function public.sanc_app_guard() returns trigger language plpgsql security definer set search_path=public as $$
begin perform public.sanc_rate('sanctuary_stage_apps','user_id',3,86400); new.created_at:=now(); return new; end $$;
create trigger sanc_app_guard before insert on public.sanctuary_stage_apps for each row execute function public.sanc_app_guard();

-- scheduled stage events (admin-managed)
create table if not exists public.sanctuary_events(
  id bigint generated always as identity primary key,
  title text not null, kind text not null check (kind in ('open_mic','showcase','performance','session')),
  starts_at timestamptz not null, ends_at timestamptz not null, host text, description text,
  stream_url text check (stream_url is null or stream_url ~ '^https://'),
  created_at timestamptz not null default now(), check (ends_at>starts_at));
alter table public.sanctuary_events enable row level security;
create policy se_read on public.sanctuary_events for select to anon, authenticated using (ends_at>now()-interval '1 day');

-- tenant vault: premium downloads, stronger hunt clues, production opportunities
create table if not exists public.sanctuary_vault(
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('download','clue','opportunity','resource')),
  title text not null, body text, url text check (url is null or url ~ '^https://'),
  created_at timestamptz not null default now());
alter table public.sanctuary_vault enable row level security;
create policy sv_tenant on public.sanctuary_vault for select to authenticated using (public.sanc_is_tenant(public.sanc_uid()));

-- one complimentary welcome beat per member, ever
create table if not exists public.sanctuary_beat_requests(
  user_id uuid primary key references auth.users(id) on delete cascade,
  vibe text not null check (char_length(btrim(vibe)) between 10 and 800),
  reference_link text check (reference_link is null or reference_link ~ '^https://[^\s<>"]{3,300}$'),
  status text not null default 'requested' check (status in ('requested','in_progress','delivered')),
  delivered_url text check (delivered_url is null or delivered_url ~ '^https://'), created_at timestamptz not null default now());
alter table public.sanctuary_beat_requests enable row level security;
create policy sbr_own on public.sanctuary_beat_requests for select to authenticated using (user_id=public.sanc_uid());
create policy sbr_ins on public.sanctuary_beat_requests for insert to authenticated with check (user_id=public.sanc_uid() and status='requested' and delivered_url is null and public.sanc_is_tenant(user_id));

revoke all on public.sanctuary_bans, public.sanctuary_tenants, public.sanctuary_reports, public.sanctuary_vault, public.sanctuary_events, public.sanctuary_messages, public.sanctuary_stage_apps, public.sanctuary_beat_requests, public.sanctuary_blocks, public.sanctuary_chat, public.sanctuary_posts, public.sanctuary_profiles from anon, authenticated;
grant select on public.sanctuary_profiles, public.sanctuary_chat, public.sanctuary_posts, public.sanctuary_events to anon;
grant select, insert, update, delete on public.sanctuary_profiles to authenticated;
grant select, insert, delete on public.sanctuary_chat, public.sanctuary_posts, public.sanctuary_blocks to authenticated;
grant select, insert on public.sanctuary_messages, public.sanctuary_stage_apps, public.sanctuary_beat_requests to authenticated;
grant insert on public.sanctuary_reports to authenticated;
grant select on public.sanctuary_tenants, public.sanctuary_vault, public.sanctuary_events to authenticated;

-- moderation for Jon, behind the existing admin pass
create or replace function public.sanctuary_admin(p_pass text, p_action text, p_target text default null, p_note text default null)
returns jsonb language plpgsql security definer set search_path=public as $$
declare out jsonb; begin
  perform pg_sleep(0.3);
  if not public._admin_ok(p_pass) then raise exception 'denied'; end if;
  if p_action='reports' then
    select coalesce(jsonb_agg(to_jsonb(r) || jsonb_build_object('name',p.display_name,'content',case when r.target_id ~ '^[0-9]{1,18}$' and r.target_kind='chat' then (select c.body from public.sanctuary_chat c where c.id=r.target_id::bigint) when r.target_id ~ '^[0-9]{1,18}$' and r.target_kind='post' then (select o.title||': '||o.body from public.sanctuary_posts o where o.id=r.target_id::bigint) end) order by r.created_at desc),'[]') into out
    from (select * from public.sanctuary_reports where status='open' order by created_at desc limit 200) r
    left join public.sanctuary_profiles p on p.user_id=r.target_user;
  elsif p_action='apps' then
    select coalesce(jsonb_agg(to_jsonb(a) order by a.created_at desc),'[]') into out from public.sanctuary_stage_apps a where a.status='pending';
  elsif p_action='beats' then
    select coalesce(jsonb_agg(to_jsonb(b) order by b.created_at),'[]') into out from public.sanctuary_beat_requests b where b.status<>'delivered';
  elsif p_action='hide_chat' then update public.sanctuary_chat set hidden=true where id=p_target::bigint; out:='true';
  elsif p_action='hide_post' then update public.sanctuary_posts set hidden=true where id=p_target::bigint; out:='true';
  elsif p_action='ban' then insert into public.sanctuary_bans(user_id,reason) values(p_target::uuid,p_note) on conflict do nothing; out:='true';
  elsif p_action='unban' then delete from public.sanctuary_bans where user_id=p_target::uuid; out:='true';
  elsif p_action='close_report' then update public.sanctuary_reports set status=coalesce(p_note,'dismissed') where id=p_target::bigint; out:='true';
  elsif p_action='app_status' then update public.sanctuary_stage_apps set status=p_note where id=p_target::bigint; out:='true';
  elsif p_action='add_event' then
    insert into public.sanctuary_events(title,kind,starts_at,ends_at,host,description,stream_url)
    select x.title,x.kind,x.starts_at,x.ends_at,x.host,x.description,nullif(x.stream_url,'') from jsonb_to_record(p_note::jsonb) as x(title text,kind text,starts_at timestamptz,ends_at timestamptz,host text,description text,stream_url text); out:='true';
  elsif p_action='events' then select coalesce(jsonb_agg(to_jsonb(e) order by e.starts_at),'[]') into out from public.sanctuary_events e where e.ends_at>now();
  elsif p_action='del_event' then delete from public.sanctuary_events where id=p_target::bigint; out:='true';
  elsif p_action='add_vault' then
    insert into public.sanctuary_vault(kind,title,body,url) select x.kind,x.title,x.body,nullif(x.url,'') from jsonb_to_record(p_note::jsonb) as x(kind text,title text,body text,url text); out:='true';
  elsif p_action='beat_status' then
    update public.sanctuary_beat_requests set status=case when nullif(p_note,'') is null then 'in_progress' else 'delivered' end, delivered_url=nullif(p_note,'') where user_id=p_target::uuid; out:='true';
  else raise exception 'unknown action'; end if;
  return out; end $$;
revoke all on function public.sanctuary_admin(text,text,text,text) from public;
grant execute on function public.sanctuary_admin(text,text,text,text) to anon, authenticated;

-- live updates for the roof chat and DMs (RLS still applies to realtime)
do $$ begin
  begin alter publication supabase_realtime add table public.sanctuary_chat; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.sanctuary_messages; exception when duplicate_object then null; end;
end $$;
