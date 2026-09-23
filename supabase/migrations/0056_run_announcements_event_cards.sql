-- Upgrade the two run announcements to rich event cards (route, sports,
-- highlight chips). Display only; no email is sent.
update public.announcements
set kind = 'event',
    meta = '{
      "eventDate": "2026-10-02",
      "startPoint": "Location announced soon",
      "endPoint": "AV Sports Arena",
      "sports": ["Football", "Pickleball", "Cricket"],
      "tags": ["Flag-off 4:30 PM", "₹99 first 20", "₹129 next 40", "₹149 last 20"]
    }'::jsonb
where title = 'Verve Turf Social 2.0 is on 2 Oct';

update public.announcements
set kind = 'event',
    meta = '{
      "eventDate": "2026-09-26",
      "startPoint": "Dutee Chand Athletics Stadium",
      "endPoint": "Announced soon",
      "sports": [],
      "tags": ["5:00 PM", "Flat ₹49", "No price hikes", "Registration open"]
    }'::jsonb
where title = 'New run on 26 Sept, flat ₹49';
