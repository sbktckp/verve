-- Accurate average pace on the leaderboard: expose each member's total time
-- from the SAME rows that produce total_km (strava_activities), so
-- pace = total_seconds / total_km is distance-weighted and consistent with the
-- distance being ranked. New column is appended last; existing columns and
-- grants are untouched.
create or replace view public.leaderboard as
select
  p.id as user_id,
  p.name,
  coalesce(sum(sa.distance_km), 0)::numeric as total_km,
  coalesce(count(sa.id), 0)::int as runs_attended,
  p.avatar_url,
  round(coalesce(sum(sa.duration_min), 0) * 60)::int as total_seconds
from public.profiles p
left join public.strava_activities sa on sa.user_id = p.id
group by p.id, p.name, p.avatar_url
order by total_km desc;

-- Race elapsed time: round to the nearest second instead of truncating.
create or replace view public.run_directory as
select
  reg.id as registration_id,
  reg.user_id,
  p.name,
  r.id as run_id,
  r.title as run_title,
  r.distance_km,
  reg.checked_in_at,
  case
    when reg.started_at is not null and reg.finished_at is not null
      then round(extract(epoch from (reg.finished_at - reg.started_at)))::int
  end as elapsed_seconds,
  p.avatar_url
from public.registrations reg
join public.runs r on r.id = reg.run_id
join public.profiles p on p.id = reg.user_id
where reg.checked_in_at is not null
  and r.visible_to_email is null;
