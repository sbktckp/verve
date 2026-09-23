-- Community announcements for the two upcoming runs. Plain rows in
-- public.announcements only; nothing here triggers any email.
insert into public.announcements (title, body, author, pinned) values
(
  'Verve Turf Social 2.0 is on 2 Oct',
  'Flag-off is 2 Oct at 4:30 PM. Location drops soon, then it''s straight to AV Sports Arena for football, pickleball, and cricket. Only the first 20 early birds get ₹99, the next 40 pay ₹129 and the last 20 pay ₹149. Lock in your spot on the Runs page before the price hikes.',
  'Verve Admin',
  false
),
(
  'New run on 26 Sept, flat ₹49',
  'Evening run on 26 Sept, 5 PM, starting from Dutee Chand Athletics Stadium. One flat price of ₹49, no tiers and no price hikes. Registration is open now on the Runs page.',
  'Verve Admin',
  false
);
