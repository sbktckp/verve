-- Denormalized for the same reason as progress_submissions.user_email:
-- the admin scan route needs to email the runner without service-role
-- access to auth.users.
alter table public.registrations add column user_email text;
