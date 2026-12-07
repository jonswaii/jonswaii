-- Jon Swaii gallery: database for the guestbook, shared paint wall, sign-ups and "who's here".
-- Paste this whole file into Supabase: SQL Editor > New query > Run.

create table if not exists guestbook (
  id bigint generated always as identity primary key,
  name text not null default 'nobody' check (char_length(name) between 1 and 24),
  msg text not null check (char_length(msg) between 2 and 140),
  color text not null default '#fff3a8' check (color ~ '^#[0-9a-fA-F]{6}$'),
  created_at timestamptz not null default now()
);

create table if not exists wall_strokes (
  id bigint generated always as identity primary key,
  pts jsonb not null check (jsonb_array_length(pts) between 1 and 400),
  color text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  size int not null check (size between 2 and 60),
  drips boolean not null default true,
  by_id text,
  created_at timestamptz not null default now()
);

create table if not exists signups (
  id bigint generated always as identity primary key,
  contact text not null check (char_length(contact) between 5 and 120),
  created_at timestamptz not null default now()
);

alter table guestbook enable row level security;
alter table wall_strokes enable row level security;
alter table signups enable row level security;

-- visitors can read and add notes and paint, but never edit or delete
create policy "read notes" on guestbook for select using (true);
create policy "add notes" on guestbook for insert with check (true);
create policy "read wall" on wall_strokes for select using (true);
create policy "add paint" on wall_strokes for insert with check (true);
-- sign-ups can be added but only you can read them (in the Supabase dashboard)
create policy "add signup" on signups for insert with check (true);

-- live updates when someone posts or paints
alter publication supabase_realtime add table guestbook;
alter publication supabase_realtime add table wall_strokes;
