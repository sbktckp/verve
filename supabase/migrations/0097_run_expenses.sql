-- Money going out, for the admin Finance page: pre-run budget items (planned)
-- and what was actually spent (paid), per run or as general overhead.
-- Server only: RLS on, no policies, so the browser can never read or write it.
create table if not exists public.run_expenses (
  id uuid primary key default gen_random_uuid(),
  run_id text references public.runs(id) on delete set null,
  category text not null,
  description text not null default '',
  amount_inr integer not null check (amount_inr >= 0),
  status text not null default 'planned' check (status in ('planned', 'paid')),
  incurred_on date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists run_expenses_run_idx on public.run_expenses (run_id);
create index if not exists run_expenses_date_idx on public.run_expenses (incurred_on);

alter table public.run_expenses enable row level security;
revoke all on public.run_expenses from anon, authenticated;
grant all on public.run_expenses to service_role;
