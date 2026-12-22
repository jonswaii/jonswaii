-- Resident pass data is separate from the public gallery and commerce tables.
create table public.resident_entries (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('art','music','floor','event','lot','case_bookmark','case_note')),
  item_key text not null check (char_length(item_key) between 1 and 200),
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 5500),
  changed_at timestamptz not null default now(),
  primary key (user_id, kind, item_key)
);
alter table public.resident_entries enable row level security;
revoke all on table public.resident_entries from public, anon, authenticated;
grant select, insert, update, delete on table public.resident_entries to authenticated;
create policy resident_read_own on public.resident_entries for select to authenticated
using ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true');
create policy resident_insert_own on public.resident_entries for insert to authenticated
with check ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true');
create policy resident_update_own on public.resident_entries for update to authenticated
using ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true')
with check ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true');
create policy resident_delete_own on public.resident_entries for delete to authenticated
using ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true');
comment on table public.resident_entries is 'Private resident pass bookmarks, history and personal case notes. Not commerce, ticket or NFC ownership records.';

