-- Rename Sunset On Track to "Verve Field Day" (new poster, 4 PM) and let each
-- runner pick 3, 5 or 7 km once, on their ticket. The id is the /runs/<id>
-- URL and registrations reference it without ON UPDATE CASCADE, so: clone the
-- row under the new id, repoint children (registered members are untouched),
-- drop the old row.

-- 1. The runner's one-time distance choice. No client update policy exists on
--    registrations, so it is only ever written by /api/registrations/distance.
alter table public.registrations
  add column if not exists chosen_distance_km integer
  check (chosen_distance_km in (3, 5, 7));

-- 2. Leaderboard / profile results use the distance the runner chose, falling
--    back to the run's own distance for older single-distance runs.
create or replace function private.run_directory_rows()
returns table(registration_id uuid, user_id uuid, name text, run_id text, run_title text,
              distance_km numeric, checked_in_at timestamptz, elapsed_seconds integer, avatar_url text)
language sql stable security definer set search_path = public as $$
  select reg.id, reg.user_id, p.name, r.id, r.title,
         coalesce(reg.chosen_distance_km::numeric, r.distance_km), reg.checked_in_at,
         case when reg.started_at is not null and reg.finished_at is not null
              then round(extract(epoch from (reg.finished_at - reg.started_at)))::integer end,
         p.avatar_url
    from registrations reg
    join runs r on r.id = reg.run_id
    join profiles p on p.id = reg.user_id
   where reg.checked_in_at is not null and r.visible_to_email is null
$$;

-- 3. Rename the run. distance_km 0 = "multiple distances" (cards hide the km
--    badge and show the pace text instead).
insert into public.runs (
  id, title, date, time, location, distance_km, fee_inr, spots_total,
  description, pace, image, price_tiers, registration_opens_at,
  starts_at, start_lat, start_lng, original_fee_inr, more_info_url,
  visible_to_email, started_at
)
select
  'verve-field-day', 'Verve Field Day', date, '4:00 PM', location, 0,
  fee_inr, spots_total,
  'Evening Run, Verve Field Day. Pick your distance (3, 5 or 7 km) on your ticket, then stay for Volleyball and Kabaddi. We start from Dutee Chand Athletics Stadium on the evening of 26 Sept, 4 PM.',
  '3 / 5 / 7 km', '/events/verve-field-day.jpg', price_tiers, registration_opens_at,
  starts_at, start_lat, start_lng, original_fee_inr, more_info_url,
  visible_to_email, started_at
from public.runs
where id = 'sunset-on-track';

update public.registrations set run_id = 'verve-field-day' where run_id = 'sunset-on-track';
update public.seat_holds set run_id = 'verve-field-day' where run_id = 'sunset-on-track';
delete from public.runs where id = 'sunset-on-track';

update public.announcements
set title = 'Verve Field Day is on 26 Sept, and it is free',
    body = 'Evening Run, Verve Field Day: 26 Sept, 4 PM, at Dutee Chand Athletics Stadium. Run 3, 5 or 7 km (you choose on your ticket), plus Volleyball and Kabaddi. It is free, just lock in your spot on the Runs page.',
    meta = meta || '{"runId": "verve-field-day", "sports": ["Volleyball", "Kabaddi"], "tags": ["4:00 PM", "3 / 5 / 7 km", "Free", "Registration open"]}'::jsonb
where meta->>'runId' = 'sunset-on-track';
