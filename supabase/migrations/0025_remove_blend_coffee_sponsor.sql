-- Blend Coffee is no longer a hydration partner for the event; remove all
-- references to them from the run description and event announcement.

update public.runs
set description = 'Verve Turf Social is a community run starting at Campus 25 and ending at AV Sports Arena, followed by pickleball, football, and cricket, all open to play. Run, play, and connect with the Verve community.'
where id = 'verve-turf-social';

update public.announcements
set
  title = 'Run & Sports Day',
  body = 'The run happens on Saturday, 19th September 2026. It begins at Campus 25 and concludes at AV Sports Arena. After the run, participants can play any of three sports: Pickleball, Football, and Cricket. The event brings together running and recreational sports, giving the Verve community a chance to stay active, meet new people, and enjoy a fun session beyond the usual run.',
  meta = meta - 'sponsor'
where kind = 'event' and slug = 'Verve-Turf-Social';
