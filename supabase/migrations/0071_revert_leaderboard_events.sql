-- Scans already write each finished run into strava_activities, so the 0070
-- event join double counted. Restore the Strava-only leaderboard and backfill
-- strava_activities for finished registrations that were ended manually.
create or replace function private.leaderboard_rows()
returns table(user_id uuid, name text, total_km numeric, runs_attended integer, avatar_url text, total_seconds integer)
language sql stable security definer set search_path = public as $$
  select p.id, p.name,
         coalesce(sum(sa.distance_km), 0::numeric),
         coalesce(count(sa.id), 0::bigint)::integer,
         p.avatar_url,
         round(coalesce(sum(sa.duration_min), 0::numeric) * 60::numeric)::integer
    from profiles p left join strava_activities sa on sa.user_id = p.id
   group by p.id, p.name, p.avatar_url
$$;

insert into strava_activities (user_id, name, date, distance_km, duration_min, elevation_m)
select reg.user_id, r.title, r.date,
       coalesce(reg.chosen_distance_km::numeric, nullif(r.distance_km,0), 3),
       extract(epoch from (reg.finished_at - reg.started_at))/60, 0
from registrations reg join runs r on r.id=reg.run_id
where reg.finished_at is not null and reg.started_at is not null
  and not exists (select 1 from strava_activities sa where sa.user_id=reg.user_id and sa.name=r.title);
