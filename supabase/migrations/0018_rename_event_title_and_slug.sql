update public.announcements
set
  title = 'Run & Sports, with Blend Coffee',
  slug = 'Verve-Turf-Social'
where kind = 'event' and slug = 'campus-25-sports-day';

update public.runs
set more_info_url = '/directory/Verve-Turf-Social'
where more_info_url = '/directory/campus-25-sports-day';
