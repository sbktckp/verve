-- Security hardening (Supabase linter 0010 / 0028 / 0029 / 0008).
-- Definer logic moves to a schema that is NOT exposed through the REST API;
-- public views become security_invoker and read through those helpers, so
-- behaviour is unchanged while nothing definer-privileged is callable via /rpc.

create schema if not exists private;
grant usage on schema private to anon, authenticated, service_role;

-- 1. Helpers that back the public views (same rows the old definer views returned).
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

create or replace function private.run_directory_rows()
returns table(registration_id uuid, user_id uuid, name text, run_id text, run_title text,
              distance_km numeric, checked_in_at timestamptz, elapsed_seconds integer, avatar_url text)
language sql stable security definer set search_path = public as $$
  select reg.id, reg.user_id, p.name, r.id, r.title, r.distance_km, reg.checked_in_at,
         case when reg.started_at is not null and reg.finished_at is not null
              then round(extract(epoch from (reg.finished_at - reg.started_at)))::integer end,
         p.avatar_url
    from registrations reg
    join runs r on r.id = reg.run_id
    join profiles p on p.id = reg.user_id
   where reg.checked_in_at is not null and r.visible_to_email is null
$$;

create or replace function private.runs_with_spots_rows()
returns table(id text, title text, date date, "time" text, location text, distance_km numeric,
              fee_inr integer, spots_total integer, description text, pace text, image text,
              created_at timestamptz, more_info_url text, visible_to_email text, started_at timestamptz,
              price_tiers jsonb, registration_opens_at timestamptz, start_lat double precision,
              start_lng double precision, starts_at timestamptz, spots_taken integer)
language sql stable security definer set search_path = public as $$
  select r.id, r.title, r.date, r."time", r.location, r.distance_km, r.fee_inr, r.spots_total,
         r.description, r.pace, r.image, r.created_at, r.more_info_url, r.visible_to_email,
         r.started_at, r.price_tiers, r.registration_opens_at, r.start_lat, r.start_lng, r.starts_at,
         coalesce(count(reg.id), 0::bigint)::integer
    from runs r left join registrations reg on reg.run_id = r.id
   group by r.id
$$;

revoke all on function private.leaderboard_rows(), private.run_directory_rows(), private.runs_with_spots_rows() from public;
grant execute on function private.leaderboard_rows(), private.run_directory_rows(), private.runs_with_spots_rows()
  to anon, authenticated, service_role;

-- 2. Views: same columns, now run as the caller.
create or replace view public.leaderboard with (security_invoker = true) as
  select * from private.leaderboard_rows() order by total_km desc;
create or replace view public.run_directory with (security_invoker = true) as
  select * from private.run_directory_rows();
create or replace view public.runs_with_spots with (security_invoker = true) as
  select * from private.runs_with_spots_rows();

-- 3. Move definer functions out of the API schema. Policies and triggers
--    reference them by OID, so they keep working.
alter function public.is_admin() set schema private;
alter function public.handle_new_user() set schema private;
alter function public.enforce_run_capacity() set schema private;
alter function public.release_seat_hold() set schema private;

revoke all on function private.handle_new_user(), private.enforce_run_capacity(), private.release_seat_hold() from public, anon, authenticated;
-- RLS policies call is_admin() as the querying role.
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated, service_role;

-- 4. reserve_seat is a real signed-in RPC: close it to anonymous callers only.
revoke execute on function public.reserve_seat(text) from public, anon;
grant execute on function public.reserve_seat(text) to authenticated, service_role;

-- 5. seat_holds: RLS on, explicitly no direct client access (only the definer functions touch it).
create policy "No direct client access to seat holds" on public.seat_holds
  for all to anon, authenticated using (false) with check (false);
