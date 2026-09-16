-- Verve Run Club schema: runs, registrations, announcements, Strava
-- activities, attendance, and a profile row per auth user.

create extension if not exists "pgcrypto";

-- ── profiles ────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are publicly readable"
  on public.profiles for select
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create a profile row whenever someone signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── runs ────────────────────────────────────────────────────────────────
create table public.runs (
  id text primary key,
  title text not null,
  date date not null,
  time text not null,
  location text not null,
  distance_km numeric not null,
  fee_inr integer not null default 0,
  spots_total integer not null,
  description text not null default '',
  pace text not null,
  image text not null default 'sunrise',
  created_at timestamptz not null default now()
);

alter table public.runs enable row level security;

create policy "Runs are publicly readable"
  on public.runs for select
  using (true);

-- ── registrations (a user's RSVP/ticket for a run) ────────────────────────
create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  run_id text not null references public.runs (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  bib_number text not null,
  paid boolean not null default false,
  created_at timestamptz not null default now(),
  unique (run_id, user_id)
);

alter table public.registrations enable row level security;

create policy "Users can read their own registrations"
  on public.registrations for select
  using (auth.uid() = user_id);

create policy "Users can register themselves for a run"
  on public.registrations for insert
  with check (auth.uid() = user_id);

-- Spot counts for a run, derived from live registrations instead of a
-- denormalized counter. Deliberately NOT security_invoker: it runs with
-- the view owner's privileges so anonymous visitors see accurate totals
-- even though registrations rows themselves are only selectable by their
-- own user (RLS above) — the view only ever exposes an aggregate count,
-- never another user's row.
create view public.runs_with_spots as
select
  r.*,
  coalesce(count(reg.id), 0)::int as spots_taken
from public.runs r
left join public.registrations reg on reg.run_id = r.id
group by r.id;

grant select on public.runs_with_spots to anon, authenticated;

-- ── announcements ──────────────────────────────────────────────────────
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  author text not null default 'Verve Admin',
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.announcements enable row level security;

create policy "Announcements are publicly readable"
  on public.announcements for select
  using (true);

create policy "Signed-in users can post announcements"
  on public.announcements for insert
  with check (auth.uid() is not null);

-- ── strava_activities (synced runs once Strava is connected) ──────────────
create table public.strava_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  date date not null,
  distance_km numeric not null,
  duration_min numeric not null,
  elevation_m numeric not null default 0,
  created_at timestamptz not null default now()
);

alter table public.strava_activities enable row level security;

create policy "Users can read their own activities"
  on public.strava_activities for select
  using (auth.uid() = user_id);

create policy "Users can insert their own activities"
  on public.strava_activities for insert
  with check (auth.uid() = user_id);

-- ── attendance_entries (weekly streak tracking) ───────────────────────────
create table public.attendance_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  run_title text not null,
  created_at timestamptz not null default now()
);

alter table public.attendance_entries enable row level security;

create policy "Users can read their own attendance"
  on public.attendance_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert their own attendance"
  on public.attendance_entries for insert
  with check (auth.uid() = user_id);

-- ── leaderboard (aggregated Strava distance per member) ───────────────────
-- Not security_invoker, for the same reason as runs_with_spots: it exposes
-- only a per-user sum/count aggregate, never individual activity rows.
create view public.leaderboard as
select
  p.id as user_id,
  p.name,
  coalesce(sum(sa.distance_km), 0)::numeric as total_km,
  coalesce(count(sa.id), 0)::int as runs_attended
from public.profiles p
left join public.strava_activities sa on sa.user_id = p.id
group by p.id, p.name
order by total_km desc;

grant select on public.leaderboard to anon, authenticated;
