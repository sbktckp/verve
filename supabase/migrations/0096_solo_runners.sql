-- Solo sign-ups on duo-only runs. A runner can register alone with "assign me
-- a plus-one": they pay the normal duo ticket price, their ticket is issued
-- straight away, and the second seat stays reserved for whoever Verve assigns
-- later from the admin run page. The plus-one is added to the ticket at no
-- extra charge.
--
--   * registrations.seeking_partner: true while a solo runner's second seat
--     is still waiting for a plus-one. It counts as a taken seat everywhere
--     (spots left, capacity, price tiers), so it can't be sold twice.
--   * reserve_solo():  claims the two seats for a solo sign-up, priced at the
--     duo price for the runner's place in line. Like reserve_pair() it
--     serializes on the runs row and counts holds by seats.
--   * fulfill_solo():  server only; creates the ticket after Razorpay confirms.
--   * assign_plus_one() / unassign_plus_one(): server only, admin matching.
--   * enforce_run_capacity(): counts a waiting solo ticket as two seats.

alter table public.registrations
  add column if not exists seeking_partner boolean not null default false;

-- Seats in use on a run: one per ticket holder, plus one for every solo
-- ticket still waiting for its plus-one.
create or replace function private.seats_taken(p_run_id text)
returns integer
language sql stable security definer set search_path = public as $$
  select (count(*) + count(*) filter (where seeking_partner))::integer
    from public.registrations
   where run_id = p_run_id
$$;
revoke all on function private.seats_taken(text) from public, anon, authenticated;
grant execute on function private.seats_taken(text) to service_role;

-- ── Spots shown on the site include the reserved plus-one seat ───────────
create or replace function private.runs_with_spots_rows()
returns table(id text, title text, date date, "time" text, location text, distance_km numeric,
              fee_inr integer, spots_total integer, description text, pace text, image text,
              created_at timestamptz, more_info_url text, visible_to_email text, started_at timestamptz,
              price_tiers jsonb, registration_opens_at timestamptz, start_lat double precision,
              start_lng double precision, start_label text, end_lat double precision,
              end_lng double precision, end_label text, starts_at timestamptz,
              collaborator text, requires_details boolean, pair_only boolean, date_tba boolean,
              spots_taken integer)
language sql stable security definer set search_path = public as $$
  select r.id, r.title, r.date, r."time", r.location, r.distance_km, r.fee_inr, r.spots_total,
         r.description, r.pace, r.image, r.created_at, r.more_info_url, r.visible_to_email,
         r.started_at, r.price_tiers, r.registration_opens_at, r.start_lat, r.start_lng,
         r.start_label, r.end_lat, r.end_lng, r.end_label, r.starts_at,
         r.collaborator, r.requires_details, r.pair_only, r.date_tba,
         (coalesce(count(reg.id) filter (where not reg.hidden), 0::bigint)
          + coalesce(count(reg.id) filter (where reg.seeking_partner), 0::bigint))::integer
    from runs r left join registrations reg on reg.run_id = r.id
   group by r.id
$$;

-- ── Duo reservations count the reserved plus-one seats too ───────────────
create or replace function private.reserve_pair(p_run_id text, p_partner_id uuid)
returns table (hold_id uuid, fee integer)
language plpgsql security definer set search_path = public, auth as $$
declare
  v_uid uuid := auth.uid();
  v_run public.runs%rowtype;
  v_taken int;
  v_held int;
  v_position int;
  v_fee int;
  v_hold public.seat_holds%rowtype;
begin
  if v_uid is null then
    raise exception 'not_signed_in';
  end if;
  if p_partner_id is null or p_partner_id = v_uid then
    raise exception 'partner_invalid';
  end if;
  if not exists (select 1 from auth.users where id = p_partner_id) then
    raise exception 'partner_not_found';
  end if;

  -- Same serialization point as reserve_seat: first in wins.
  select * into v_run from public.runs where id = p_run_id for update;
  if not found then
    raise exception 'run_not_found';
  end if;
  if not v_run.pair_only then
    raise exception 'not_pair_run';
  end if;
  if v_run.started_at is not null
     or v_run.date < (now() at time zone 'Asia/Kolkata')::date
     or (v_run.starts_at is not null and now() >= v_run.starts_at + interval '2 hours') then
    raise exception 'registration_closed';
  end if;
  if v_run.registration_opens_at is not null
     and now() < v_run.registration_opens_at then
    raise exception 'not_open_yet';
  end if;

  delete from public.seat_holds
   where run_id = p_run_id and expires_at < now();

  if exists (select 1 from public.registrations where run_id = p_run_id and user_id = v_uid) then
    raise exception 'already_registered';
  end if;
  if exists (select 1 from public.registrations where run_id = p_run_id and user_id = p_partner_id) then
    raise exception 'partner_registered';
  end if;

  -- Nobody can be in two checkouts at once, as payer or as partner.
  if exists (
    select 1 from public.seat_holds
     where run_id = p_run_id
       and user_id <> v_uid
       and (user_id in (v_uid, p_partner_id) or partner_user_id in (v_uid, p_partner_id))
  ) then
    raise exception 'partner_busy';
  end if;

  -- Retrying with the same partner keeps the seats and the locked price.
  -- Switching partner gives up the old hold and joins the queue again.
  select * into v_hold from public.seat_holds
   where run_id = p_run_id and user_id = v_uid;
  if found then
    if v_hold.partner_user_id = p_partner_id then
      update public.seat_holds
         set expires_at = now() + interval '10 minutes'
       where id = v_hold.id;
      return query select v_hold.id, v_hold.fee_inr;
      return;
    end if;
    delete from public.seat_holds where id = v_hold.id;
  end if;

  v_taken := private.seats_taken(p_run_id);
  select coalesce(sum(seats), 0) into v_held from public.seat_holds where run_id = p_run_id;
  v_position := v_taken + v_held;

  if v_position + 2 > v_run.spots_total then
    raise exception 'run_full';
  end if;

  if jsonb_array_length(v_run.price_tiers) = 0 then
    v_fee := v_run.fee_inr;
  else
    select (t->>'fee')::int into v_fee
      from jsonb_array_elements(v_run.price_tiers) t
     where v_position < (t->>'upTo')::int
     order by (t->>'upTo')::int
     limit 1;
    if v_fee is null then
      select (t->>'fee')::int into v_fee
        from jsonb_array_elements(v_run.price_tiers) t
       order by (t->>'upTo')::int desc
       limit 1;
    end if;
  end if;

  insert into public.seat_holds (run_id, user_id, partner_user_id, seats, fee_inr, expires_at)
  values (p_run_id, v_uid, p_partner_id, 2, v_fee, now() + interval '10 minutes')
  returning * into v_hold;

  return query select v_hold.id, v_hold.fee_inr;
end;
$$;

-- ── Claim the two seats for a solo sign-up ───────────────────────────────
create or replace function private.reserve_solo(p_run_id text)
returns table (hold_id uuid, fee integer)
language plpgsql security definer set search_path = public, auth as $$
declare
  v_uid uuid := auth.uid();
  v_run public.runs%rowtype;
  v_taken int;
  v_held int;
  v_position int;
  v_fee int;
  v_hold public.seat_holds%rowtype;
begin
  if v_uid is null then
    raise exception 'not_signed_in';
  end if;

  select * into v_run from public.runs where id = p_run_id for update;
  if not found then
    raise exception 'run_not_found';
  end if;
  if not v_run.pair_only then
    raise exception 'not_pair_run';
  end if;
  if v_run.started_at is not null
     or v_run.date < (now() at time zone 'Asia/Kolkata')::date
     or (v_run.starts_at is not null and now() >= v_run.starts_at + interval '2 hours') then
    raise exception 'registration_closed';
  end if;
  if v_run.registration_opens_at is not null
     and now() < v_run.registration_opens_at then
    raise exception 'not_open_yet';
  end if;

  delete from public.seat_holds
   where run_id = p_run_id and expires_at < now();

  if exists (select 1 from public.registrations where run_id = p_run_id and user_id = v_uid) then
    raise exception 'already_registered';
  end if;

  -- Someone is mid-checkout with this runner as their plus-one.
  if exists (
    select 1 from public.seat_holds
     where run_id = p_run_id and partner_user_id = v_uid and user_id <> v_uid
  ) then
    raise exception 'partner_busy';
  end if;

  -- Retrying keeps the seats and the locked price. A leftover duo hold is
  -- given up and the runner joins the queue again as a solo sign-up.
  select * into v_hold from public.seat_holds
   where run_id = p_run_id and user_id = v_uid;
  if found then
    if v_hold.partner_user_id is null then
      update public.seat_holds
         set expires_at = now() + interval '10 minutes'
       where id = v_hold.id;
      return query select v_hold.id, v_hold.fee_inr;
      return;
    end if;
    delete from public.seat_holds where id = v_hold.id;
  end if;

  v_taken := private.seats_taken(p_run_id);
  select coalesce(sum(seats), 0) into v_held from public.seat_holds where run_id = p_run_id;
  v_position := v_taken + v_held;

  if v_position + 2 > v_run.spots_total then
    raise exception 'run_full';
  end if;

  if jsonb_array_length(v_run.price_tiers) = 0 then
    v_fee := v_run.fee_inr;
  else
    select (t->>'fee')::int into v_fee
      from jsonb_array_elements(v_run.price_tiers) t
     where v_position < (t->>'upTo')::int
     order by (t->>'upTo')::int
     limit 1;
    if v_fee is null then
      select (t->>'fee')::int into v_fee
        from jsonb_array_elements(v_run.price_tiers) t
       order by (t->>'upTo')::int desc
       limit 1;
    end if;
  end if;

  -- Two seats, no named partner: the hold is released when the ticket lands.
  insert into public.seat_holds (run_id, user_id, seats, fee_inr, expires_at)
  values (p_run_id, v_uid, 2, v_fee, now() + interval '10 minutes')
  returning * into v_hold;

  return query select v_hold.id, v_hold.fee_inr;
end;
$$;
revoke all on function private.reserve_solo(text) from public, anon;
grant execute on function private.reserve_solo(text) to authenticated, service_role;

create or replace function public.reserve_solo(p_run_id text)
returns table (hold_id uuid, fee integer)
language sql security invoker set search_path = public as $$
  select * from private.reserve_solo(p_run_id)
$$;
revoke all on function public.reserve_solo(text) from public, anon;
grant execute on function public.reserve_solo(text) to authenticated, service_role;

-- ── Create the solo ticket after a verified payment (server only) ────────
create or replace function private.fulfill_solo(
  p_run_id text,
  p_user uuid,
  p_order_id text,
  p_payment_id text,
  p_amount_inr integer
)
returns table (registration_id uuid, user_id uuid, bib_number text, already boolean)
language plpgsql security definer set search_path = public, auth as $$
begin
  -- Idempotent: verify call, webhook and reconcile can all land here.
  if exists (select 1 from public.registrations r where r.razorpay_order_id = p_order_id) then
    return query
      select r.id, r.user_id, r.bib_number, true
        from public.registrations r
       where r.run_id = p_run_id and r.razorpay_order_id = p_order_id;
    return;
  end if;

  if exists (
    select 1 from public.registrations r
     where r.run_id = p_run_id and r.user_id = p_user
  ) then
    raise exception 'already_registered';
  end if;

  perform set_config('verve.pair_insert', 'on', true);

  insert into public.registrations
    (run_id, user_id, user_email, paid, razorpay_order_id, razorpay_payment_id,
     amount_paid_inr, seeking_partner)
  select p_run_id, p_user, u.email, true, p_order_id, p_payment_id, p_amount_inr, true
    from auth.users u where u.id = p_user;

  return query
    select r.id, r.user_id, r.bib_number, false
      from public.registrations r
     where r.run_id = p_run_id and r.user_id = p_user;
end;
$$;
revoke all on function private.fulfill_solo(text, uuid, text, text, integer) from public, anon, authenticated;
grant execute on function private.fulfill_solo(text, uuid, text, text, integer) to service_role;

create or replace function public.fulfill_solo(
  p_run_id text, p_user uuid, p_order_id text, p_payment_id text, p_amount_inr integer
)
returns table (registration_id uuid, user_id uuid, bib_number text, already boolean)
language sql security invoker set search_path = public as $$
  select * from private.fulfill_solo(p_run_id, p_user, p_order_id, p_payment_id, p_amount_inr)
$$;
revoke all on function public.fulfill_solo(text, uuid, text, text, integer) from public, anon, authenticated;
grant execute on function public.fulfill_solo(text, uuid, text, text, integer) to service_role;

-- ── Admin: give a waiting solo runner their plus-one (server only) ───────
-- The plus-one gets their own ticket and bib in the reserved seat, at no
-- extra charge, and must already have a Verve account.
create or replace function private.assign_plus_one(p_run_id text, p_holder uuid, p_partner uuid)
returns table (user_id uuid, bib_number text)
language plpgsql security definer set search_path = public, auth as $$
declare
  v_pay text;
begin
  if p_holder is null or p_partner is null or p_holder = p_partner then
    raise exception 'partner_invalid';
  end if;
  if not exists (select 1 from auth.users where id = p_partner) then
    raise exception 'partner_not_found';
  end if;

  perform 1 from public.runs where id = p_run_id for update;

  select r.razorpay_payment_id into v_pay
    from public.registrations r
   where r.run_id = p_run_id and r.user_id = p_holder
     and r.seeking_partner and r.partner_user_id is null
   for update;
  if not found then
    raise exception 'not_waiting';
  end if;

  if exists (select 1 from public.registrations r where r.run_id = p_run_id and r.user_id = p_partner) then
    raise exception 'partner_registered';
  end if;

  delete from public.seat_holds where run_id = p_run_id and expires_at < now();
  if exists (
    select 1 from public.seat_holds h
     where h.run_id = p_run_id and (h.user_id = p_partner or h.partner_user_id = p_partner)
  ) then
    raise exception 'partner_busy';
  end if;

  perform set_config('verve.pair_insert', 'on', true);

  -- The reserved seat becomes the plus-one's own ticket: free the
  -- reservation first so the seat is not counted twice.
  update public.registrations r
     set seeking_partner = false, partner_user_id = p_partner
   where r.run_id = p_run_id and r.user_id = p_holder;

  insert into public.registrations
    (run_id, user_id, user_email, paid, razorpay_payment_id, amount_paid_inr, partner_user_id)
  select p_run_id, p_partner, u.email, true, v_pay, 0, p_holder
    from auth.users u where u.id = p_partner;

  return query
    select r.user_id, r.bib_number
      from public.registrations r
     where r.run_id = p_run_id and r.user_id in (p_holder, p_partner);
end;
$$;
revoke all on function private.assign_plus_one(text, uuid, uuid) from public, anon, authenticated;
grant execute on function private.assign_plus_one(text, uuid, uuid) to service_role;

create or replace function public.assign_plus_one(p_run_id text, p_holder uuid, p_partner uuid)
returns table (user_id uuid, bib_number text)
language sql security invoker set search_path = public as $$
  select * from private.assign_plus_one(p_run_id, p_holder, p_partner)
$$;
revoke all on function public.assign_plus_one(text, uuid, uuid) from public, anon, authenticated;
grant execute on function public.assign_plus_one(text, uuid, uuid) to service_role;

-- ── Admin: take a plus-one back off a ticket (server only) ───────────────
-- Only before they have checked in. The seat goes back to waiting.
create or replace function private.unassign_plus_one(p_run_id text, p_holder uuid)
returns table (user_id uuid)
language plpgsql security definer set search_path = public as $$
declare
  v_partner uuid;
begin
  perform 1 from public.runs where id = p_run_id for update;

  select r.partner_user_id into v_partner
    from public.registrations r
   where r.run_id = p_run_id and r.user_id = p_holder and r.partner_user_id is not null
   for update;
  if v_partner is null then
    raise exception 'not_paired';
  end if;

  if exists (
    select 1 from public.registrations r
     where r.run_id = p_run_id and r.user_id = v_partner
       and (r.checked_in_at is not null or r.started_at is not null or r.finished_at is not null)
  ) then
    raise exception 'partner_checked_in';
  end if;

  delete from public.registrations r
   where r.run_id = p_run_id and r.user_id = v_partner;

  update public.registrations r
     set seeking_partner = true, partner_user_id = null
   where r.run_id = p_run_id and r.user_id = p_holder;

  return query select v_partner;
end;
$$;
revoke all on function private.unassign_plus_one(text, uuid) from public, anon, authenticated;
grant execute on function private.unassign_plus_one(text, uuid) to service_role;

create or replace function public.unassign_plus_one(p_run_id text, p_holder uuid)
returns table (user_id uuid)
language sql security invoker set search_path = public as $$
  select * from private.unassign_plus_one(p_run_id, p_holder)
$$;
revoke all on function public.unassign_plus_one(text, uuid) from public, anon, authenticated;
grant execute on function public.unassign_plus_one(text, uuid) to service_role;

-- ── Capacity backstop: a waiting solo ticket takes two seats ─────────────
create or replace function private.enforce_run_capacity()
returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_total int;
  v_pair_only boolean;
  v_taken int;
  v_other_holds int;
  v_new int;
begin
  select spots_total, pair_only into v_total, v_pair_only
    from public.runs where id = new.run_id for update;

  -- Duo-only runs take tickets only through the server-side fulfil
  -- functions (comps excepted), so nobody can slip in a single ticket
  -- through the REST API.
  if v_pair_only and not new.hidden
     and coalesce(current_setting('verve.pair_insert', true), '') <> 'on' then
    raise exception 'pair_only';
  end if;

  v_new := case when new.seeking_partner then 2 else 1 end;
  v_taken := private.seats_taken(new.run_id);

  if v_taken + v_new > v_total then
    raise exception 'run_full';
  end if;

  -- Someone without their own live hold (as payer or as duo partner) may
  -- only take seats nobody else is currently holding.
  if not exists (
    select 1 from public.seat_holds
     where run_id = new.run_id
       and (user_id = new.user_id or partner_user_id = new.user_id)
       and expires_at >= now()
  ) then
    select coalesce(sum(seats), 0) into v_other_holds from public.seat_holds
     where run_id = new.run_id and expires_at >= now();
    if v_taken + v_other_holds + v_new > v_total then
      raise exception 'run_full';
    end if;
  end if;

  return new;
end;
$$;
