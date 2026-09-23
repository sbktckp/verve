-- Postgres freezes a `select *` view's column list (including its
-- positions) at creation time, so runs_with_spots never picked up
-- price_tiers (0031) or registration_opens_at (0032) added after it was
-- defined. New table columns land before the view's own spots_taken
-- column, which shifts every later column's position, so a plain
-- `create or replace` is rejected (`cannot change name of view column`).
-- Nothing depends on this view (checked via pg_depend), so drop + recreate.
drop view public.runs_with_spots;

create view public.runs_with_spots as
select
  r.*,
  coalesce(count(reg.id), 0)::int as spots_taken
from public.runs r
left join public.registrations reg on reg.run_id = r.id
group by r.id;

grant select on public.runs_with_spots to anon, authenticated;
