-- Mental Health Awareness Run: free 5 km run on 10 Oct 2026 (World Mental
-- Health Day) with NSS SoEE Parivartan, at Campus 17 MBA Garden, 6:30 AM.
--
-- Runs can now name a collaborator, and can require extra runner details at
-- registration (name, roll no., phone, hostel name, hostel mail id). The
-- details are stored on the registration itself so admins can read and export
-- them next to the rest of the roster.
alter table public.runs
  add column collaborator text,
  add column requires_details boolean not null default false;

alter table public.registrations
  add column full_name text,
  add column roll_no text,
  add column phone text,
  add column hostel_name text,
  add column hostel_email text;

-- Enforce the form server-side too, so a direct API insert can't skip it.
create function public.require_registration_details()
returns trigger
language plpgsql
set search_path = public as $$
begin
  if exists (select 1 from runs where id = new.run_id and requires_details) then
    if coalesce(btrim(new.full_name), '') = ''
       or coalesce(btrim(new.roll_no), '') = ''
       or coalesce(btrim(new.phone), '') = ''
       or coalesce(btrim(new.hostel_name), '') = ''
       or coalesce(btrim(new.hostel_email), '') = '' then
      raise exception 'This run needs your name, roll no., phone, hostel name and hostel mail id';
    end if;
  end if;
  return new;
end
$$;

create trigger registrations_require_details
  before insert on public.registrations
  for each row execute function public.require_registration_details();

-- runs_with_spots gains collaborator + requires_details.
drop view public.runs_with_spots;
drop function private.runs_with_spots_rows();

create function private.runs_with_spots_rows()
returns table(id text, title text, date date, "time" text, location text, distance_km numeric,
              fee_inr integer, spots_total integer, description text, pace text, image text,
              created_at timestamptz, more_info_url text, visible_to_email text, started_at timestamptz,
              price_tiers jsonb, registration_opens_at timestamptz, start_lat double precision,
              start_lng double precision, start_label text, end_lat double precision,
              end_lng double precision, end_label text, starts_at timestamptz,
              collaborator text, requires_details boolean, spots_taken integer)
language sql stable security definer set search_path = public as $$
  select r.id, r.title, r.date, r."time", r.location, r.distance_km, r.fee_inr, r.spots_total,
         r.description, r.pace, r.image, r.created_at, r.more_info_url, r.visible_to_email,
         r.started_at, r.price_tiers, r.registration_opens_at, r.start_lat, r.start_lng,
         r.start_label, r.end_lat, r.end_lng, r.end_label, r.starts_at,
         r.collaborator, r.requires_details,
         coalesce(count(reg.id) filter (where not reg.hidden), 0::bigint)::integer
    from runs r left join registrations reg on reg.run_id = r.id
   group by r.id
$$;

revoke all on function private.runs_with_spots_rows() from public;
grant execute on function private.runs_with_spots_rows() to anon, authenticated, service_role;

create view public.runs_with_spots with (security_invoker = true) as
  select * from private.runs_with_spots_rows();

-- spots_total 1000 = uncapped in the app (>= 500 never shows a seat count).
insert into public.runs (
  id, title, date, time, location, distance_km, fee_inr, spots_total,
  description, pace, image, price_tiers, starts_at, collaborator, requires_details
) values (
  'mental-health-awareness-run',
  'Mental Health Awareness Run',
  '2026-10-10',
  '6:30 AM',
  'Campus 17 MBA Garden',
  5,
  0,
  1000,
  'A 5 km run for World Mental Health Day, in collaboration with NSS SoEE Parivartan. Ready to run for something that matters? Meet at Campus 17 MBA Garden, flag-off 6:30 AM. Free to join. Dress code: black, to stand in unity for World Mental Health Day.',
  'TBA',
  '/events/mental-health-awareness-run.jpg',
  '[]'::jsonb,
  '2026-10-10 06:30:00+05:30',
  'NSS SoEE Parivartan',
  true
);
