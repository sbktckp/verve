-- Server-authoritative race timing: only an admin's scan (via RLS below)
-- can ever write these — a runner's own client has no update policy on
-- registrations at all, so there is no path for them to move their own
-- start/finish time regardless of their connection.
alter table public.registrations
  add column started_at timestamptz,
  add column finished_at timestamptz;

create policy "Admins can read every registration"
  on public.registrations for select
  using (public.is_admin());

create policy "Admins can update registrations for race timing"
  on public.registrations for update
  using (public.is_admin());

-- One-shot flag so the welcome email fires exactly once per account,
-- checked server-side on every sign-in rather than trusting the client
-- to know whether this is someone's "first" login.
alter table public.profiles
  add column welcome_email_sent boolean not null default false;
