-- Optional 1-10 self-rating ("how would you rate your mental health?") that
-- runners can leave when registering for the Mental Health Awareness Run.
-- Null means they skipped it.
alter table public.registrations
  add column mental_health_rating smallint
  check (mental_health_rating between 1 and 10);
