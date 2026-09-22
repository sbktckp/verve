insert into public.admins (email) values
  ('admin3@example.com')
on conflict (email) do nothing;
