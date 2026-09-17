-- Event announcements get their own detail page at /directory/[slug].

alter table public.announcements
  add column slug text unique;

update public.announcements
set slug = 'campus-25-sports-day'
where kind = 'event' and title = 'Run & Sports Day, with Blend Coffee';
