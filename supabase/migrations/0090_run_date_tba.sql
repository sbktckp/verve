-- Some runs are announced before their date is set. date stays NOT NULL
-- because registration windows and the Upcoming list key off it, so a TBA
-- run keeps a placeholder date that the app never displays.
alter table public.runs
  add column date_tba boolean not null default false;

drop view public.runs_with_spots;
drop function private.runs_with_spots_rows();

create function private.runs_with_spots_rows()
returns table(id text, title text, date date, "time" text, location text, distance_km numeric,
              fee_inr integer, spots_total integer, description text, pace text, image text,
              created_at timestamptz, more_info_url text, visible_to_email text, started_at timestamptz,
              price_tiers jsonb, registration_opens_at timestamptz, start_lat double precision,
              start_lng double precision, start_label text, end_lat double precision,
              end_lng double precision, end_label text, starts_at timestamptz,
              collaborator text, requires_details boolean, pair_only boolean, date_tba boolean,
              spots_taken integer)
language sql stable security definer set search_path = public as $$
  select r.id, r.title, r.date, r."time", r.location, r.distance_km, r.fee_inr, r.spots_total,
         r.description, r.pace, r.image, r.created_at, r.more_info_url, r.visible_to_email,
         r.started_at, r.price_tiers, r.registration_opens_at, r.start_lat, r.start_lng,
         r.start_label, r.end_lat, r.end_lng, r.end_label, r.starts_at,
         r.collaborator, r.requires_details, r.pair_only, r.date_tba,
         coalesce(count(reg.id) filter (where not reg.hidden), 0::bigint)::integer
    from runs r left join registrations reg on reg.run_id = r.id
   group by r.id
$$;

revoke all on function private.runs_with_spots_rows() from public;
grant execute on function private.runs_with_spots_rows() to anon, authenticated, service_role;

create view public.runs_with_spots with (security_invoker = true) as
  select * from private.runs_with_spots_rows();

-- The festive duo run: date not decided, and it isn't a Christmas-day run.
-- Placeholder date is the last day of the year so registration stays open.
update public.runs
   set date_tba = true,
       date = '2026-12-31',
       description = 'Something festive is coming, and it''s a duo thing: one ticket covers you and your plus-one. You get festive wristbands, the run itself, tiramisu at the finish and a whole lot of fun. Only 80 runners make it in. The first 60 early bird seats are ₹199 for two, then the price goes up. Registrations open at midnight tonight. Date, time and place drop soon.'
 where id = 'christmas-run';
