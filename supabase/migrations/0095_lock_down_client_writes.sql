-- Security audit, 8 Dec 2026. The repo is public, so assume anyone can call
-- the REST API with the anon key and their own session.
--
-- 1. Registrations: a runner's own session could insert a ticket for a PAID
--    run with paid = true and hidden = true (a comp, which also skipped the
--    duo-only check). Sessions may now only RSVP to free runs, and the
--    fields that mean "paid", "comp" or "already checked in" are forced
--    back to their defaults. Paid tickets are written by the server with the
--    service role after Razorpay checks (verify route, webhook, reconcile).
-- 2. strava_activities / attendance_entries: runners could add their own
--    rows and pad the public leaderboard. The app never does this; admins
--    enter verified activities. The self-insert policies are dropped.
-- 3. admins: every signed-in user could read the admin email list. Nothing
--    needs it: private.is_admin() is security definer. Dropped, and the one
--    policy that read the table directly now calls private.is_admin().
-- 4. Comments: the author name is taken from the commenter's profile, so
--    nobody can post as "Verve" or as someone else.
-- 5. public.enforce_run_capacity() is an old copy no trigger uses (the live
--    trigger runs private.enforce_run_capacity), flagged as callable by anyone.

-- ── 1. Registrations ─────────────────────────────────────────────────────
create or replace function private.guard_client_registration()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_fee int;
  v_tiers jsonb;
begin
  -- Only requests made with a runner's (or anonymous) session. The service
  -- role and direct database access (migrations, admin SQL) pass untouched.
  if coalesce(auth.role(), '') not in ('authenticated', 'anon') then
    return new;
  end if;

  select fee_inr, price_tiers into v_fee, v_tiers
    from public.runs where id = new.run_id;

  if coalesce(v_fee, 0) > 0 or exists (
    select 1 from jsonb_array_elements(coalesce(v_tiers, '[]'::jsonb)) t
     where coalesce((t->>'fee')::int, 0) > 0
  ) then
    raise exception 'payment_required';
  end if;

  new.paid := false;
  new.hidden := false;
  new.amount_paid_inr := null;
  new.razorpay_order_id := null;
  new.razorpay_payment_id := null;
  new.checked_in_at := null;
  new.started_at := null;
  new.finished_at := null;
  new.partner_user_id := null;
  new.user_email := auth.jwt() ->> 'email';
  return new;
end;
$$;

revoke all on function private.guard_client_registration() from public, anon, authenticated;

-- Named to sort first: BEFORE triggers fire in name order, so the capacity
-- check sees the cleaned row (hidden = false).
drop trigger if exists registrations_aa_guard_client on public.registrations;
create trigger registrations_aa_guard_client
  before insert on public.registrations
  for each row execute function private.guard_client_registration();

-- ── 2. Leaderboard inputs ────────────────────────────────────────────────
drop policy if exists "Users can insert their own activities" on public.strava_activities;
drop policy if exists "Users can insert their own attendance" on public.attendance_entries;

-- ── 3. Admin list ────────────────────────────────────────────────────────
drop policy if exists "Authenticated users can check the admin list" on public.admins;

drop policy if exists "Admins can read every mystery interest" on public.mystery_interest;
create policy "Admins can read every mystery interest"
  on public.mystery_interest for select
  using (private.is_admin());

-- ── 4. Comment authors ───────────────────────────────────────────────────
create or replace function private.set_comment_author()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.role(), '') in ('authenticated', 'anon') then
    select coalesce(nullif(btrim(p.name), ''), 'Runner') into new.author
      from public.profiles p where p.id = new.user_id;
    new.author := coalesce(new.author, 'Runner');
  end if;
  return new;
end;
$$;

revoke all on function private.set_comment_author() from public, anon, authenticated;

drop trigger if exists announcement_comments_set_author on public.announcement_comments;
create trigger announcement_comments_set_author
  before insert on public.announcement_comments
  for each row execute function private.set_comment_author();

-- ── 5. Unused public copy of the capacity trigger ────────────────────────
drop function if exists public.enforce_run_capacity();
