-- Full reveal: real name, poster, location and time from the drop.
-- Date stays 2026-10-02. Zero registrations exist yet, so the id (and
-- therefore the /runs/<id> URL) is safe to rename to match the real name.
update public.runs
set id = 'verve-turf-social-2'
where id = 'coming-soon-oct-2';

update public.runs
set
  title = 'Verve Turf Social 2.0',
  location = 'Campus 25',
  time = '4:30 - 6:00 AM',
  image = '/events/verve-turf-social-2.jpg',
  description = 'Verve Turf Social 2.0 is loading. We start the run at Campus 25, then it''s straight to AV Sports Arena for the real main event: football, pickleball, and cricket, no cap. Early bird is ₹99 for a limited number of seats, then the price hikes to ₹129, and again to ₹149, so lock in before it''s not funny anymore.'
where id = 'verve-turf-social-2';
