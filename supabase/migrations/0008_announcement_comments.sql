-- Restrict announcement posting to admins, and let signed-in users comment
-- on announcements.

drop policy "Signed-in users can post announcements" on public.announcements;

create policy "Admins can post announcements"
  on public.announcements for insert
  with check (public.is_admin());

create table public.announcement_comments (
  id uuid primary key default gen_random_uuid(),
  announcement_id uuid not null references public.announcements (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  author text not null,
  body text not null,
  created_at timestamptz not null default now()
);

alter table public.announcement_comments enable row level security;

create policy "Comments are publicly readable"
  on public.announcement_comments for select
  using (true);

create policy "Signed-in users can comment"
  on public.announcement_comments for insert
  to authenticated
  with check (auth.uid() = user_id);
