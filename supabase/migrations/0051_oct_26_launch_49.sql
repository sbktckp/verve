-- Launch the upcoming run now at a flat ₹49, moved to 26 Oct 5 PM IST.
--  * no price tiers, so no early bird / price hike UI or automatic step-ups
--  * registration_opens_at null = open immediately
--  * starts_at drives the "run starts in" countdown on the run page
-- The runs_with_spots view freezes its column list, so it is dropped and
-- recreated to expose starts_at (same pattern as 0034 / 0047).
alter table public.runs
  add column starts_at timestamptz;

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
set fee_inr = 49,
    price_tiers = '[]'::jsonb,
    registration_opens_at = null,
    date = '2026-10-26',
    time = '5:00 PM',
    starts_at = '2026-10-26 17:00:00+05:30'
where id = 'coming-soon-oct-27';
