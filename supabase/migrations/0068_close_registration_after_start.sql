-- Registration closes 1 hour after a run's starts_at (Field Day: 4 PM start,
-- closes 5 PM). Free RSVPs insert directly, so enforce it in the insert trigger.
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
  v_starts timestamptz;
begin
  select spots_total, starts_at into v_total, v_starts
    from public.runs where id = new.run_id for update;

  if v_starts is not null and now() >= v_starts + interval '1 hour' then
    raise exception 'registration_closed';
  end if;

  select count(*) into v_taken from public.registrations where run_id = new.run_id;

  if v_taken >= v_total then
    raise exception 'run_full';
  end if;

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

-- Field Day flag-off: 26 Sept 2026, 4 PM IST (closes 5 PM, leaves Upcoming 6 PM).
update public.runs set starts_at = '2026-09-26 16:00:00+05:30' where id = 'verve-field-day';
