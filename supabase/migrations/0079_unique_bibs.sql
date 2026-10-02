-- Two runners in the same run must never share a bib. Bibs used to be picked
-- at random in app code (V-1000..V-9998) with no uniqueness check, so
-- collisions happened. The database now assigns the bib itself.

-- 1. Re-number existing duplicates: keep the bib on the runner who is already
--    checked in, else the earliest registration; everyone else gets a fresh one.
do $$
declare
  r record;
  v_bib text;
begin
  for r in
    select id, run_id from (
      select id, run_id,
             row_number() over (
               partition by run_id, bib_number
               order by (checked_in_at is not null) desc, created_at, id
             ) as rn
        from public.registrations
    ) d
    where rn > 1
  loop
    loop
      v_bib := 'V-' || (1000 + floor(random() * 8999))::int;
      exit when not exists (
        select 1 from public.registrations where run_id = r.run_id and bib_number = v_bib
      );
    end loop;
    update public.registrations set bib_number = v_bib where id = r.id;
  end loop;
end $$;

create unique index registrations_run_bib_unique
  on public.registrations (run_id, bib_number);

-- 2. Assign the bib on insert, ignoring whatever the client sent. A per-run
--    advisory lock serialises concurrent inserts so two can't pick the same one.
create or replace function private.assign_unique_bib()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_bib text;
  v_tries int := 0;
begin
  perform pg_advisory_xact_lock(hashtext('bib:' || new.run_id));
  loop
    v_tries := v_tries + 1;
    -- Random while the range is sparse; sequential fallback if it gets crowded.
    if v_tries <= 50 then
      v_bib := 'V-' || (1000 + floor(random() * 8999))::int;
    else
      v_bib := 'V-' || (1000 + v_tries - 50)::int;
    end if;
    exit when not exists (
      select 1 from public.registrations where run_id = new.run_id and bib_number = v_bib
    );
  end loop;
  new.bib_number := v_bib;
  return new;
end;
$$;

revoke all on function private.assign_unique_bib() from public, anon, authenticated;

create trigger registrations_assign_bib
  before insert on public.registrations
  for each row execute function private.assign_unique_bib();
