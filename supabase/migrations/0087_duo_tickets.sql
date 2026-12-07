-- Duo tickets: one payment registers two runners, both of whom must already
-- have a Verve account. Each runner still gets their own registration row
-- (own bib, own check-in, own email), linked through partner_user_id.
--
-- Seats are counted in runners, so a duo takes 2 seats and the tier price is
-- the price of the whole duo. The same race-safety rules as single seats
-- apply: reserve_pair() serializes on the runs row, holds count by seats,
-- and the capacity trigger stays the hard backstop.

alter table public.runs
  add column pair_only boolean not null default false;

alter table public.registrations
  add column partner_user_id uuid references auth.users (id) on delete set null;

alter table public.seat_holds
  add column partner_user_id uuid references auth.users (id) on delete cascade,
  add column seats integer not null default 1 check (seats in (1, 2));

-- ── runs_with_spots: expose pair_only ────────────────────────────────────
drop view public.runs_with_spots;
drop function private.runs_with_spots_rows();

create function private.runs_with_spots_rows()
returns table(id text, title text, date date, "time" text, location text, distance_km numeric,
              fee_inr integer, spots_total integer, description text, pace text, image text,
              created_at timestamptz, more_info_url text, visible_to_email text, started_at timestamptz,
              price_tiers jsonb, registration_opens_at timestamptz, start_lat double precision,
              start_lng double precision, start_label text, end_lat double precision,
              end_lng double precision, end_label text, starts_at timestamptz,
              collaborator text, requires_details boolean, pair_only boolean, spots_taken integer)
language sql stable security definer set search_path = public as $$
  select r.id, r.title, r.date, r."time", r.location, r.distance_km, r.fee_inr, r.spots_total,
         r.description, r.pace, r.image, r.created_at, r.more_info_url, r.visible_to_email,
         r.started_at, r.price_tiers, r.registration_opens_at, r.start_lat, r.start_lng,
         r.start_label, r.end_lat, r.end_lng, r.end_label, r.starts_at,
         r.collaborator, r.requires_details, r.pair_only,
         coalesce(count(reg.id) filter (where not reg.hidden), 0::bigint)::integer
    from runs r left join registrations reg on reg.run_id = r.id
   group by r.id
$$;

revoke all on function private.runs_with_spots_rows() from public;
grant execute on function private.runs_with_spots_rows() to anon, authenticated, service_role;

create view public.runs_with_spots with (security_invoker = true) as
  select * from private.runs_with_spots_rows();

-- ── Find a Verve account by email (server only) ──────────────────────────
create function private.find_user_by_email(p_email text)
returns table(id uuid, name text, avatar_url text)
language sql stable security definer set search_path = public, auth as $$
  select u.id, p.name, p.avatar_url
    from auth.users u
    join public.profiles p on p.id = u.id
   where lower(u.email) = lower(trim(p_email))
   limit 1
$$;
revoke all on function private.find_user_by_email(text) from public, anon, authenticated;
grant execute on function private.find_user_by_email(text) to service_role;

create function public.find_user_by_email(p_email text)
returns table(id uuid, name text, avatar_url text)
language sql security invoker set search_path = public as $$
  select * from private.find_user_by_email(p_email)
$$;
revoke all on function public.find_user_by_email(text) from public, anon, authenticated;
grant execute on function public.find_user_by_email(text) to service_role;

-- ── Single seats: count holds by seats, refuse duo-only runs ─────────────
create or replace function private.reserve_seat(p_run_id text)
returns table (hold_id uuid, fee integer)
language plpgsql security definer set search_path = public as $$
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
  if v_run.pair_only then
    raise exception 'pair_only';
  end if;

  if v_run.started_at is not null
     or v_run.date < (now() at time zone 'Asia/Kolkata')::date then
    raise exception 'registration_closed';
  end if;
  if v_run.registration_opens_at is not null
     and now() < v_run.registration_opens_at then
    raise exception 'not_open_yet';
  end if;

  delete from public.seat_holds
   where run_id = p_run_id and expires_at < now();

  if exists (
    select 1 from public.registrations
     where run_id = p_run_id and user_id = v_uid
  ) then
    raise exception 'already_registered';
  end if;

  select * into v_hold from public.seat_holds
   where run_id = p_run_id and user_id = v_uid;
  if found then
    update public.seat_holds
       set expires_at = now() + interval '10 minutes'
     where id = v_hold.id;
    return query select v_hold.id, v_hold.fee_inr;
    return;
  end if;

  select count(*) into v_taken from public.registrations where run_id = p_run_id;
  select coalesce(sum(seats), 0) into v_held from public.seat_holds where run_id = p_run_id;
  v_position := v_taken + v_held;

  if v_position >= v_run.spots_total then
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

  insert into public.seat_holds (run_id, user_id, fee_inr, expires_at)
  values (p_run_id, v_uid, v_fee, now() + interval '10 minutes')
  returning * into v_hold;

  return query select v_hold.id, v_hold.fee_inr;
end;
$$;

-- ── Duo seats ────────────────────────────────────────────────────────────
create function private.reserve_pair(p_run_id text, p_partner_id uuid)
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

  select count(*) into v_taken from public.registrations where run_id = p_run_id;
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
revoke all on function private.reserve_pair(text, uuid) from public, anon;
grant execute on function private.reserve_pair(text, uuid) to authenticated, service_role;

create function public.reserve_pair(p_run_id text, p_partner_id uuid)
returns table (hold_id uuid, fee integer)
language sql security invoker set search_path = public as $$
  select * from private.reserve_pair(p_run_id, p_partner_id)
$$;
revoke all on function public.reserve_pair(text, uuid) from public, anon;
grant execute on function public.reserve_pair(text, uuid) to authenticated, service_role;

-- ── Create both tickets for a paid duo, atomically (server only) ─────────
create function private.fulfill_pair(
  p_run_id text,
  p_holder uuid,
  p_partner uuid,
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
       where r.run_id = p_run_id
         and (r.razorpay_order_id = p_order_id
              or (r.user_id = p_partner and r.partner_user_id = p_holder));
    return;
  end if;

  if p_holder = p_partner then
    raise exception 'partner_invalid';
  end if;
  if exists (
    select 1 from public.registrations r
     where r.run_id = p_run_id and r.user_id in (p_holder, p_partner)
  ) then
    raise exception 'partner_registered';
  end if;

  perform set_config('verve.pair_insert', 'on', true);

  insert into public.registrations
    (run_id, user_id, user_email, paid, razorpay_order_id, razorpay_payment_id,
     amount_paid_inr, partner_user_id)
  select p_run_id, p_holder, u.email, true, p_order_id, p_payment_id, p_amount_inr, p_partner
    from auth.users u where u.id = p_holder;

  insert into public.registrations
    (run_id, user_id, user_email, paid, razorpay_payment_id, amount_paid_inr, partner_user_id)
  select p_run_id, p_partner, u.email, true, p_payment_id, 0, p_holder
    from auth.users u where u.id = p_partner;

  return query
    select r.id, r.user_id, r.bib_number, false
      from public.registrations r
     where r.run_id = p_run_id and r.user_id in (p_holder, p_partner);
end;
$$;
revoke all on function private.fulfill_pair(text, uuid, uuid, text, text, integer) from public, anon, authenticated;
grant execute on function private.fulfill_pair(text, uuid, uuid, text, text, integer) to service_role;

create function public.fulfill_pair(
  p_run_id text, p_holder uuid, p_partner uuid, p_order_id text, p_payment_id text, p_amount_inr integer
)
returns table (registration_id uuid, user_id uuid, bib_number text, already boolean)
language sql security invoker set search_path = public as $$
  select * from private.fulfill_pair(p_run_id, p_holder, p_partner, p_order_id, p_payment_id, p_amount_inr)
$$;
revoke all on function public.fulfill_pair(text, uuid, uuid, text, text, integer) from public, anon, authenticated;
grant execute on function public.fulfill_pair(text, uuid, uuid, text, text, integer) to service_role;

-- ── Capacity trigger: duo-aware ──────────────────────────────────────────
create or replace function private.enforce_run_capacity()
returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_total int;
  v_pair_only boolean;
  v_taken int;
  v_other_holds int;
begin
  select spots_total, pair_only into v_total, v_pair_only
    from public.runs where id = new.run_id for update;

  -- Duo-only runs take tickets only through fulfill_pair (comps excepted),
  -- so nobody can slip in a single ticket through the REST API.
  if v_pair_only and not new.hidden
     and coalesce(current_setting('verve.pair_insert', true), '') <> 'on' then
    raise exception 'pair_only';
  end if;

  select count(*) into v_taken from public.registrations where run_id = new.run_id;

  if v_taken >= v_total then
    raise exception 'run_full';
  end if;

  -- Someone without their own live hold (as payer or as duo partner) may
  -- only take a seat nobody else is currently holding.
  if not exists (
    select 1 from public.seat_holds
     where run_id = new.run_id
       and (user_id = new.user_id or partner_user_id = new.user_id)
       and expires_at >= now()
  ) then
    select coalesce(sum(seats), 0) into v_other_holds from public.seat_holds
     where run_id = new.run_id and expires_at >= now();
    if v_taken + v_other_holds >= v_total then
      raise exception 'run_full';
    end if;
  end if;

  return new;
end;
$$;

-- A duo's hold is released only once BOTH tickets exist.
create or replace function private.release_seat_hold()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.seat_holds h
   where h.run_id = new.run_id
     and (h.user_id = new.user_id or h.partner_user_id = new.user_id)
     and (
       h.partner_user_id is null
       or (
         exists (select 1 from public.registrations r where r.run_id = h.run_id and r.user_id = h.user_id)
         and exists (select 1 from public.registrations r where r.run_id = h.run_id and r.user_id = h.partner_user_id)
       )
     );
  return new;
end;
$$;
