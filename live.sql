-- Live night: one show at a time, open sign-up, hearts and notes for the artists. Tables are closed; everything goes through functions.
create table public.live_shows(id int generated always as identity primary key, title text not null, starts_at timestamptz not null, announce_at timestamptz not null default now(), spots int not null default 10, state text not null default 'soon' check(state in('soon','live','done')), stream_url text, lag int not null default 12 check(lag between 1 and 60), now_slot uuid, now_at timestamptz, created_at timestamptz not null default now());
create table public.live_slots(id uuid primary key default gen_random_uuid(), key uuid not null unique default gen_random_uuid(), fkey uuid not null unique default gen_random_uuid(), show_id int not null references public.live_shows on delete cascade, name text not null, song text not null, link text, want text, contact text not null, file text, secs numeric, ord numeric not null, status text not null default 'in' check(status in('in','wait','played','out')), played_at timestamptz, visitor_id text, created_at timestamptz not null default now());
create index on public.live_slots(show_id,ord);
create table public.live_loves(slot_id uuid not null references public.live_slots on delete cascade, visitor_id text not null, kind text not null check(kind in('love','link')), created_at timestamptz not null default now(), primary key(slot_id,visitor_id,kind));
create table public.live_notes(id bigint generated always as identity primary key, slot_id uuid not null references public.live_slots on delete cascade, visitor_id text not null, hit text[] not null default '{}', body text, from_name text, from_link text, hidden boolean not null default false, created_at timestamptz not null default now(), unique(slot_id,visitor_id));
create table public.live_rsvps(show_id int not null references public.live_shows on delete cascade, contact text not null, name text, visitor_id text, created_at timestamptz not null default now(), primary key(show_id,contact));
alter table public.live_shows enable row level security; alter table public.live_slots enable row level security; alter table public.live_loves enable row level security; alter table public.live_notes enable row level security; alter table public.live_rsvps enable row level security;
revoke all on public.live_shows,public.live_slots,public.live_loves,public.live_notes,public.live_rsvps from anon,authenticated;

create function public._live_cur() returns public.live_shows language sql stable security definer set search_path to 'public' as $$ select * from live_shows order by (state='live') desc, (state='soon') desc, case when state='soon' then starts_at end asc, starts_at desc limit 1 $$;
create function public._live_txt(t text, n int) returns text language sql immutable set search_path to 'public' as $$ select nullif(left(btrim(regexp_replace(coalesce(t,''),'[[:cntrl:]<>]+',' ','g')),n),'') $$;
create function public._live_url(t text) returns text language sql immutable set search_path to 'public' as $$ select case when length(t)<=300 and btrim(t) ~ '^https://[A-Za-z0-9.-]+\.[A-Za-z]{2,}(/[^\s"''<>]*)?$' then btrim(t) end $$;

create function public.live_state() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare s live_shows; begin
 s:=_live_cur(); if s.id is null then return jsonb_build_object('now',extract(epoch from clock_timestamp())*1000,'show',null); end if;
 return jsonb_build_object('now',extract(epoch from clock_timestamp())*1000,
  'show',jsonb_build_object('id',s.id,'title',s.title,'starts',extract(epoch from s.starts_at)*1000,'announced',s.announce_at<=now(),'spots',s.spots,'state',s.state,'stream',case when s.state='live' then s.stream_url end,'slot',s.now_slot,'at',extract(epoch from s.now_at)*1000,
   'file',(select file from live_slots where id=s.now_slot and s.state='live' and file is not null),'secs',(select secs from live_slots where id=s.now_slot),
   'open',s.state<>'done','taken',(select count(*) from live_slots where show_id=s.id and status in('in','played')),'coming',(select count(*) from live_rsvps where show_id=s.id)),
  'slots',coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'song',x.song,'link',x.link,'want',x.want,'status',x.status,'loves',(select count(*) from live_loves l where l.slot_id=x.id and l.kind='love')) order by x.ord) from live_slots x where x.show_id=s.id and x.status in('in','played')),'[]'));
end $$;

create function public.live_join(p jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare s live_shows; r live_slots; n int; v text:=_live_txt(p->>'visitor',40); nm text:=_live_txt(p->>'name',40); sg text:=_live_txt(p->>'song',80); c text:=lower(_live_txt(p->>'contact',120)); begin
 s:=_live_cur(); if s.id is null or s.state='done' then return '{"error":"closed"}'; end if;
 perform 1 from live_shows where id=s.id for update;
 if nm is null or sg is null then return '{"error":"missing"}'; end if;
 if c is null or c !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return '{"error":"contact"}'; end if;
 if exists(select 1 from live_slots where show_id=s.id and status<>'out' and (contact=c or (v is not null and visitor_id=v))) then return '{"error":"already"}'; end if;
 if (select count(*) from live_slots where show_id=s.id)>=150 or (select count(*) from live_slots where created_at>now()-interval '10 minutes')>=40 then return '{"error":"busy"}'; end if;
 select count(*) into n from live_slots where show_id=s.id and status in('in','played');
 insert into live_slots(show_id,name,song,link,want,contact,ord,status,visitor_id) values(s.id,nm,sg,_live_url(p->>'link'),_live_txt(p->>'want',140),c,(select coalesce(max(ord),0)+1 from live_slots where show_id=s.id),case when n<s.spots then 'in' else 'wait' end,v) returning * into r;
 insert into live_rsvps(show_id,contact,name,visitor_id) values(s.id,c,nm,v) on conflict do nothing;
 return jsonb_build_object('id',r.id,'key',r.key,'up','live/'||r.fkey,'status',r.status,'place',n+1);
end $$;

create function public.live_file(p_key uuid, p_ext text, p_secs numeric) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r live_slots; f text; begin
 if p_ext not in('mp3','m4a') or p_secs is null or p_secs<20 or p_secs>480 then return '{"error":"file"}'; end if;
 select * into r from live_slots where key=p_key and status<>'out'; if r.id is null then return '{"error":"gone"}'; end if;
 f:='live/'||r.fkey||'.'||p_ext;
 if not exists(select 1 from storage.objects where bucket_id='sanctuary-songs' and name=f) then return '{"error":"missing"}'; end if;
 update live_slots set file=f, secs=p_secs where id=r.id; return '{"ok":true}'; end $$;

create function public.live_mine(p_key uuid) returns jsonb language sql stable security definer set search_path to 'public' as $$
 select jsonb_build_object('id',r.id,'name',r.name,'song',r.song,'link',r.link,'status',r.status,'file',r.file is not null,'up','live/'||r.fkey,'title',s.title,'starts',extract(epoch from s.starts_at)*1000,'state',s.state,
  'place',case when r.status='in' then (select count(*) from live_slots x where x.show_id=r.show_id and x.status='in' and x.ord<=r.ord) end,
  'loves',(select count(*) from live_loves where slot_id=r.id and kind='love'),'taps',(select count(*) from live_loves where slot_id=r.id and kind='link'),
  'hits',coalesce((select jsonb_object_agg(h,c) from (select h,count(*) c from live_notes, unnest(hit) h where slot_id=r.id and not hidden group by h) q),'{}'),
  'notes',coalesce((select jsonb_agg(jsonb_build_object('body',body,'from',from_name,'link',from_link,'hit',hit) order by id desc) from (select * from live_notes where slot_id=r.id and not hidden order by id desc limit 200) z),'[]'))
 from live_slots r join live_shows s on s.id=r.show_id where r.key=p_key $$;

create function public.live_rsvp(p_contact text, p_name text, p_visitor text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare s live_shows; c text:=lower(_live_txt(p_contact,120)); begin
 s:=_live_cur(); if s.id is null or s.state='done' then return '{"error":"closed"}'; end if;
 if c is null or c !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return '{"error":"contact"}'; end if;
 if (select count(*) from live_rsvps where created_at>now()-interval '10 minutes')>=200 then return '{"error":"busy"}'; end if;
 insert into live_rsvps(show_id,contact,name,visitor_id) values(s.id,c,_live_txt(p_name,40),_live_txt(p_visitor,40)) on conflict do nothing; return '{"ok":true}'; end $$;

-- hearts and notes only work once the song has been up, and for a week after
create function public._live_open(p_slot uuid) returns boolean language sql stable security definer set search_path to 'public' as $$ select exists(select 1 from live_slots x join live_shows s on s.id=x.show_id where x.id=p_slot and x.status<>'out' and ((s.state='live' and s.now_slot=x.id) or (x.status='played' and x.played_at>now()-interval '7 days'))) $$;
create function public.live_react(p_slot uuid, p_visitor text, p_kind text, p_on boolean default true) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v text:=_live_txt(p_visitor,40); begin
 if v is null or p_kind not in('love','link') or not _live_open(p_slot) then return '{"error":"closed"}'; end if;
 if p_on then if (select count(*) from live_loves where slot_id=p_slot)<5000 then insert into live_loves values(p_slot,v,p_kind) on conflict do nothing; end if; else delete from live_loves where slot_id=p_slot and visitor_id=v and kind=p_kind; end if;
 return jsonb_build_object('loves',(select count(*) from live_loves where slot_id=p_slot and kind='love')); end $$;
create function public.live_note(p_slot uuid, p jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v text:=_live_txt(p->>'visitor',40); h text[]; b text:=_live_txt(p->>'body',280); begin
 if v is null or not _live_open(p_slot) then return '{"error":"closed"}'; end if;
 select coalesce(array_agg(distinct x),'{}') into h from jsonb_array_elements_text(case when jsonb_typeof(p->'hit')='array' then p->'hit' else '[]' end) x where x in('Beat','Hook','Lyrics','Voice','Mix','Energy');
 if b is null and cardinality(h)=0 then return '{"error":"missing"}'; end if;
 if (select count(*) from live_notes where slot_id=p_slot)>=1000 then return '{"error":"busy"}'; end if;
 insert into live_notes(slot_id,visitor_id,hit,body,from_name,from_link) values(p_slot,v,h,b,_live_txt(p->>'from',40),_live_url(p->>'link')) on conflict(slot_id,visitor_id) do update set hit=excluded.hit, body=excluded.body, from_name=excluded.from_name, from_link=excluded.from_link;
 return '{"ok":true}'; end $$;

create function public.live_admin(p_pass text, p_action text, p jsonb default '{}') returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare s live_shows; i uuid:=nullif(p->>'id','')::uuid; r live_slots; begin
 perform pg_sleep(0.2); if not coalesce(_admin_ok(p_pass),false) then raise exception 'denied'; end if;
 s:=_live_cur();
 if p_action='new' then insert into live_shows(title,starts_at,announce_at,spots) values(coalesce(_live_txt(p->>'title',80),'Live Night'),(p->>'starts')::timestamptz,coalesce((p->>'announce')::timestamptz,now()),coalesce((p->>'spots')::int,10));
 elsif s.id is null then null;
 elsif p_action='save' then update live_shows set title=coalesce(_live_txt(p->>'title',80),title), starts_at=coalesce((p->>'starts')::timestamptz,starts_at), spots=coalesce(least(greatest((p->>'spots')::int,1),40),spots), stream_url=case when p?'stream' then _live_url(p->>'stream') else stream_url end, lag=coalesce(least(greatest((p->>'lag')::int,1),60),lag) where id=s.id;
 elsif p_action='state' then update live_shows set state=p->>'state', now_slot=null, now_at=null, announce_at=least(announce_at,case when p->>'state'='live' then now() else announce_at end) where id=s.id;
 elsif p_action='play' then select * into r from live_slots where id=i and show_id=s.id and status<>'out'; if r.id is null or r.file is null then return '{"error":"file"}'; end if;
   update live_slots set status='played',played_at=now() where id=i; update live_shows set state='live',now_slot=i,now_at=clock_timestamp()+make_interval(secs=>lag) where id=s.id;
 elsif p_action='stop' then update live_shows set now_at=now()-interval '1 hour' where id=s.id and now_slot is not null;
 elsif p_action='status' then update live_slots set status=p->>'status' where id=i and show_id=s.id;
 elsif p_action='move' then select * into r from live_slots where id=i and show_id=s.id; if (p->>'up')::boolean then
     update live_slots set ord=coalesce((select avg(ord) from (select ord from live_slots where show_id=s.id and status in('in','wait') and ord<r.ord order by ord desc limit 2) q having count(*)=2),(select min(ord)-1 from live_slots where show_id=s.id)) where id=i;
   else update live_slots set ord=coalesce((select avg(ord) from (select ord from live_slots where show_id=s.id and status in('in','wait') and ord>r.ord order by ord limit 2) q having count(*)=2),(select max(ord)+1 from live_slots where show_id=s.id)) where id=i; end if;
 elsif p_action='hide' then update live_notes set hidden=not hidden where id=(p->>'note')::bigint;
 elsif p_action='get' then null; else raise exception 'unknown action'; end if;
 s:=_live_cur();
 return jsonb_build_object('now',extract(epoch from clock_timestamp())*1000,'show',to_jsonb(s),'slots',coalesce((select jsonb_agg(to_jsonb(x)||jsonb_build_object('loves',(select count(*) from live_loves where slot_id=x.id and kind='love'),'taps',(select count(*) from live_loves where slot_id=x.id and kind='link'),'notes',coalesce((select jsonb_agg(to_jsonb(k) order by k.id desc) from live_notes k where k.slot_id=x.id),'[]')) order by x.ord) from live_slots x where x.show_id=s.id),'[]'),'rsvps',coalesce((select jsonb_agg(jsonb_build_object('contact',contact,'name',name) order by created_at desc) from live_rsvps where show_id=s.id),'[]'));
end $$;

-- files: the sign-up gives the artist a private name to upload to; the crowd can only open the song that is up right now
create function public.live_upload_ok(p text) returns boolean language sql stable security definer set search_path to 'public' as $$ select exists(select 1 from live_slots x join live_shows s on s.id=x.show_id where p in('live/'||x.fkey||'.mp3','live/'||x.fkey||'.m4a') and x.status<>'out' and s.state<>'done') $$;
create function public.live_play_ok(p text) returns boolean language sql stable security definer set search_path to 'public' as $$ select exists(select 1 from live_shows s join live_slots x on x.id=s.now_slot where s.state='live' and x.file=p and now()<s.now_at+make_interval(secs=>x.secs::float8+30)) $$;
create policy live_songs_add on storage.objects for insert to anon,authenticated with check(bucket_id='sanctuary-songs' and public.live_upload_ok(name));
create policy live_songs_read on storage.objects for select to anon,authenticated using(bucket_id='sanctuary-songs' and public.live_play_ok(name));

revoke all on function public._live_cur(),public._live_txt(text,int),public._live_url(text),public._live_open(uuid) from public,anon,authenticated;
insert into public.live_shows(title,starts_at,announce_at,spots) values('Live Night 1','2027-01-08 20:00-05','2027-01-04 08:00-05',10);
