-- Rename the 26 Sept run to "Sunset On Track" with its poster. The id is the
-- /runs/<id> URL and registrations reference it without ON UPDATE CASCADE,
-- so: clone the row under the new id, repoint children, drop the old row.
insert into public.runs (
  id, title, date, time, location, distance_km, fee_inr, spots_total,
  description, pace, image, price_tiers, registration_opens_at,
  starts_at, start_lat, start_lng
)
select
  'sunset-on-track', 'Sunset On Track', date, time, location, distance_km,
  fee_inr, spots_total,
  'Sunset On Track. Golden hour, an open track and a run that ends with the sky on fire. We start from Dutee Chand Athletics Stadium on the evening of 26 Sept.',
  pace, '/events/sunset-on-track.jpg', price_tiers, registration_opens_at,
  starts_at, start_lat, start_lng
from public.runs
where id = 'coming-soon-oct-27';

update public.registrations set run_id = 'sunset-on-track' where run_id = 'coming-soon-oct-27';
update public.seat_reservations set run_id = 'sunset-on-track' where run_id = 'coming-soon-oct-27';
delete from public.runs where id = 'coming-soon-oct-27';

update public.announcements
set title = 'Sunset On Track is on 26 Sept, flat ₹49',
    body = 'Sunset On Track: evening run on 26 Sept, 5 PM, starting from Dutee Chand Athletics Stadium. One flat price of ₹49, no tiers and no price hikes. Registration is open now on the Runs page.'
where title = 'New run on 26 Sept, flat ₹49';
