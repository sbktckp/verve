-- Race-safe seat claiming.
--
-- Before this, the seat cap and the tier price were only checked in the app
-- at order-creation time, while the registration row is only inserted after
-- payment. Two people hitting the last seat (or the 30th/31st tier boundary)
-- at the same moment both passed the check, both paid, and both got tickets:
-- overselling the run and charging the wrong tier.
--
-- Now: reserve_seat() serializes every claim on a run behind a row lock on
-- the runs row. Whoever's transaction gets the lock first has priority. It
-- counts confirmed registrations PLUS other people's unexpired holds, so the
-- claimant's position (and therefore their tier price) is decided at claim
-- time and locked in for the hold window. A trigger on registrations is the
-- hard backstop so no code path (webhook, reconcile, free RSVP) can exceed
-- spots_total.

create table public.seat_holds (
  id uuid primary key default gen_random_uuid(),
  run_id text not null references public.runs (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  fee_inr integer not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (run_id, user_id)
);

-- No policies on purpose: only the security definer functions below touch it.
alter table public.seat_holds enable row level security;

create or replace function public.reserve_seat(p_run_id text)
returns table (hold_id uuid, fee integer)
language plpgsql
security definer
set search_path = public
as $$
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

  -- The serialization point: concurrent claimants queue here, first in wins.
  select * into v_run from public.runs where id = p_run_id for update;
  if not found then
    raise exception 'run_not_found';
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

  -- Retrying (double click, reopened checkout) keeps the same seat and the
  -- same locked price instead of joining the back of the queue.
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
  select count(*) into v_held from public.seat_holds where run_id = p_run_id;
  v_position := v_taken + v_held; -- 0-based place in line

  if v_position >= v_run.spots_total then
    raise exception 'run_full';
  end if;

  -- Same rule as currentFee() in src/lib/mappers.ts, keyed on position.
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

revoke all on function public.reserve_seat(text) from public, anon;
grant execute on function public.reserve_seat(text) to authenticated;

-- Hard cap. Runs on every registrations insert, whoever does it.
create or replace function public.enforce_run_capacity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total int;
  v_taken int;
  v_other_holds int;
begin
  select spots_total into v_total from public.runs where id = new.run_id for update;
  select count(*) into v_taken from public.registrations where run_id = new.run_id;

  if v_taken >= v_total then
    raise exception 'run_full';
  end if;

  -- Someone without their own live hold (e.g. paid after it expired) may
  -- only take a seat nobody else is currently holding.
  if not exists (
    select 1 from public.seat_holds
     where run_id = new.run_id and user_id = new.user_id and expires_at >= now()
  ) then
    select count(*) into v_other_holds from public.seat_holds
     where run_id = new.run_id and expires_at >= now();
    if v_taken + v_other_holds >= v_total then
      raise exception 'run_full';
    end if;
  end if;

  return new;
end;
$$;

create trigger registrations_enforce_capacity
  before insert on public.registrations
  for each row execute function public.enforce_run_capacity();

create or replace function public.release_seat_hold()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.seat_holds
   where run_id = new.run_id and user_id = new.user_id;
  return new;
end;
$$;

create trigger registrations_release_hold
  after insert on public.registrations
  for each row execute function public.release_seat_hold();
