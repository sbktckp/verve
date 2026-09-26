-- Leaderboard (and the community km total) now also counts finished event runs:
-- the runner's chosen distance (else the run's own, else 3 km) and their
-- finish - start time, on top of Strava activities.
create or replace function private.leaderboard_rows()
returns table(user_id uuid, name text, total_km numeric, runs_attended integer, avatar_url text, total_seconds integer)
language sql stable security definer set search_path = public as $$
  select p.id, p.name,
         coalesce(s.km, 0) + coalesce(e.km, 0),
         (coalesce(s.n, 0) + coalesce(e.n, 0))::integer,
         p.avatar_url,
         round((coalesce(s.mins, 0) * 60) + coalesce(e.secs, 0))::integer
    from profiles p
    left join (
      select user_id, sum(distance_km) km, count(id) n, sum(duration_min) mins
        from strava_activities group by user_id
    ) s on s.user_id = p.id
    left join (
      select reg.user_id,
             sum(coalesce(reg.chosen_distance_km::numeric, nullif(r.distance_km, 0), 3)) km,
             count(*) n,
             sum(extract(epoch from (reg.finished_at - reg.started_at))) secs
        from registrations reg
        join runs r on r.id = reg.run_id
       where reg.finished_at is not null and reg.started_at is not null
         and r.visible_to_email is null
       group by reg.user_id
    ) e on e.user_id = p.id
$$;
