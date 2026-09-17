-- Surface the event date explicitly instead of relying on the reader to
-- infer it from context (it was previously only implied by the run's date
-- column, with nothing on the community post itself).

update public.announcements
set
  body = 'The run happens on Saturday, 19th September 2026. It begins at Campus 25 and concludes at AV Sports Arena. After the run, participants can choose to take part in one of three sports: Pickleball, Football, or Cricket. The event brings together running and recreational sports, giving the Verve community a chance to stay active, meet new people, and enjoy a fun session beyond the usual run.',
  meta = meta || '{"eventDate": "2026-09-19"}'::jsonb
where kind = 'event';

update public.runs
set description = 'Join us on Saturday, 19th September 2026 for a run beginning at Campus 25 and concluding at AV Sports Arena. After the run, participants can choose to take part in one of three sports: Pickleball, Football, or Cricket. The event brings together running and recreational sports, giving the Verve community a chance to stay active, meet new people, and enjoy a fun session beyond the usual run. Blend Coffee is joining as the hydration partner, and Verve runners get access to a special discounted menu, available exclusively for participants after the run.'
where id = 'verve-turf-social';
