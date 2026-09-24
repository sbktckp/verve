-- Lets a run that became free still show its old price slashed out
-- (₹49 struck through, then FREE). Null = nothing to slash.
alter table public.runs add column if not exists original_fee_inr integer;

update public.runs set original_fee_inr = 49 where id = 'sunset-on-track';
