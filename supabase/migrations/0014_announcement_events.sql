-- Structured "event" announcements (route, sports, sponsor) alongside the
-- existing plain-text ones, so the community feed can render richer cards
-- for special occasions without a schema change per event.

alter table public.announcements
  add column kind text not null default 'standard',
  add column meta jsonb;

alter table public.announcements
  add constraint announcements_kind_check check (kind in ('standard', 'event'));
