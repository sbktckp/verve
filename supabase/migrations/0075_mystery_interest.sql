-- "Interested" taps on the mystery card teasing the 11 Oct event. One row
-- per user (re-tapping just confirms, doesn't duplicate). Denormalized
-- name/email so the admin view needs no service-role join.
create table public.mystery_interest (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  user_email text,
  user_name text,
  created_at timestamptz not null default now(),
  unique (user_id)
);

alter table public.mystery_interest enable row level security;

create policy "Users can mark their own interest"
  on public.mystery_interest for insert
  with check (auth.uid() = user_id);

create policy "Users can read their own interest"
  on public.mystery_interest for select
  using (auth.uid() = user_id);

create policy "Admins can read every mystery interest"
  on public.mystery_interest for select
  using (
    exists (
      select 1 from public.admins where email = auth.jwt() ->> 'email'
    )
  );

-- Lets the teaser show a live "N interested" count without granting a
-- select policy that would expose who tapped it.
create function public.mystery_interest_count()
returns bigint
language sql
security definer
set search_path = public
stable
as $$
  select count(*) from public.mystery_interest;
$$;

grant execute on function public.mystery_interest_count() to authenticated, anon;
