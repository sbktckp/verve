-- Start-point coordinates per run, used for the Google/Apple Maps buttons.
-- Null = no map link shown. The runs_with_spots view freezes its column
-- list, so it is dropped and recreated to pick up the new columns (see 0034).
alter table public.runs
  add column start_lat double precision,
  add column start_lng double precision;

drop view public.runs_with_spots;

create view public.runs_with_spots as
select
  r.*,
  coalesce(count(reg.id), 0)::int as spots_taken
from public.runs r
left join public.registrations reg on reg.run_id = r.id
group by r.id;

grant select on public.runs_with_spots to anon, authenticated;

update public.runs
set start_lat = 20.3595643, start_lng = 85.812772
where id = 'coming-soon-oct-27';
