-- Structured start/end points so the run page can show two distinct map
-- pins (Campus 25 cafeteria to AV Sports Arena) instead of one blob.
alter table public.runs add column if not exists start_label text;
alter table public.runs add column if not exists end_label text;
alter table public.runs add column if not exists end_lat double precision;
alter table public.runs add column if not exists end_lng double precision;

update public.runs
set
  start_label = 'Campus 25 · A Block Cafeteria',
  end_label = 'AV Sports Arena',
  end_lat = 20.3556923,
  end_lng = 85.8254685
where id = 'verve-turf-social-2';
