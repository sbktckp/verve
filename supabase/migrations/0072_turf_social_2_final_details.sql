-- Verve Turf Social 2.0 final details: Campus 25 A Block Cafeteria to AV
-- Sports Arena, 3 km run, flag-off 4 PM (2 Oct 2026 IST), turf session after.
update public.runs
set
  location = 'Campus 25 A Block Cafeteria → AV Sports Arena',
  time = '3:30 - 6:30 PM',
  distance_km = 3,
  starts_at = '2026-10-02 16:00:00+05:30',
  description = 'Verve Turf Social 2.0. Gather at Campus 25 A Block Cafeteria at 3:30 PM, flag-off is 4 PM sharp for a 3 km run to AV Sports Arena. Then it''s straight into the real main event: football, pickleball, and cricket, running till 6:30 PM.',
  start_lat = 20.364833,
  start_lng = 85.815944
where id = 'verve-turf-social-2';
