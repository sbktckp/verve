-- A hidden registration is a real ticket (scans and checks in normally)
-- that doesn't count toward spots_taken and doesn't show in the admin
-- registrations list — used for comp/guest passes.
alter table public.registrations add column hidden boolean not null default false;

drop view public.runs_with_spots;
drop function private.runs_with_spots_rows();

create function private.runs_with_spots_rows()
returns table(id text, title text, date date, "time" text, location text, distance_km numeric,
              fee_inr integer, spots_total integer, description text, pace text, image text,
              created_at timestamptz, more_info_url text, visible_to_email text, started_at timestamptz,
              price_tiers jsonb, registration_opens_at timestamptz, start_lat double precision,
              start_lng double precision, start_label text, end_lat double precision,
              end_lng double precision, end_label text, starts_at timestamptz, spots_taken integer)
language sql stable security definer set search_path = public as $$
  select r.id, r.title, r.date, r."time", r.location, r.distance_km, r.fee_inr, r.spots_total,
         r.description, r.pace, r.image, r.created_at, r.more_info_url, r.visible_to_email,
         r.started_at, r.price_tiers, r.registration_opens_at, r.start_lat, r.start_lng,
         r.start_label, r.end_lat, r.end_lng, r.end_label, r.starts_at,
         coalesce(count(reg.id) filter (where not reg.hidden), 0::bigint)::integer
    from runs r left join registrations reg on reg.run_id = r.id
   group by r.id
$$;

revoke all on function private.runs_with_spots_rows() from public;
grant execute on function private.runs_with_spots_rows() to anon, authenticated, service_role;

create view public.runs_with_spots with (security_invoker = true) as
  select * from private.runs_with_spots_rows();
