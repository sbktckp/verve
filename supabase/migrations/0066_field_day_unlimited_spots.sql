-- Verve Field Day has no seat cap. spots_total is a required int compared
-- against spots_taken everywhere, so use a ceiling that is never reached.
update public.runs set spots_total = 100000 where id = 'verve-field-day';
