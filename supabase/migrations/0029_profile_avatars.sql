-- Profile pictures. profiles.avatar_url is the picture shown everywhere
-- (leaderboards, run results, nav). It starts as the Google picture and can
-- be replaced with an upload; avatar_custom marks an upload so signing in
-- again doesn't overwrite it with the Google picture.

alter table public.profiles
  add column avatar_url text
    check (avatar_url is null or (avatar_url ~ '^https://' and length(avatar_url) <= 2048)),
  add column avatar_custom boolean not null default false;

-- New accounts pick up their Google picture straight away.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    case
      when coalesce(
        new.raw_user_meta_data ->> 'avatar_url',
        new.raw_user_meta_data ->> 'picture'
      ) ~ '^https://'
      then coalesce(
        new.raw_user_meta_data ->> 'avatar_url',
        new.raw_user_meta_data ->> 'picture'
      )
    end
  );
  return new;
end;
$$;

-- Backfill existing members from their Google metadata.
update public.profiles p
set avatar_url = coalesce(
  u.raw_user_meta_data ->> 'avatar_url',
  u.raw_user_meta_data ->> 'picture'
)
from auth.users u
where u.id = p.id
  and p.avatar_url is null
  and length(coalesce(
    u.raw_user_meta_data ->> 'avatar_url',
    u.raw_user_meta_data ->> 'picture'
  )) <= 2048
  and coalesce(
    u.raw_user_meta_data ->> 'avatar_url',
    u.raw_user_meta_data ->> 'picture'
  ) ~ '^https://';

-- Expose the picture through the two public views (new column appended last,
-- so existing columns and grants are untouched).
create or replace view public.leaderboard as
select
  p.id as user_id,
  p.name,
  coalesce(sum(sa.distance_km), 0)::numeric as total_km,
  coalesce(count(sa.id), 0)::int as runs_attended,
  p.avatar_url
from public.profiles p
left join public.strava_activities sa on sa.user_id = p.id
group by p.id, p.name, p.avatar_url
order by total_km desc;

create or replace view public.run_directory as
select
  reg.id as registration_id,
  reg.user_id,
  p.name,
  r.id as run_id,
  r.title as run_title,
  r.distance_km,
  reg.checked_in_at,
  case
    when reg.started_at is not null and reg.finished_at is not null
      then extract(epoch from (reg.finished_at - reg.started_at))::int
  end as elapsed_seconds,
  p.avatar_url
from public.registrations reg
join public.runs r on r.id = reg.run_id
join public.profiles p on p.id = reg.user_id
where reg.checked_in_at is not null
  and r.visible_to_email is null;

-- Uploaded pictures: public bucket (they are shown to everyone), but each
-- user can only write inside their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "Users can upload their own avatar"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can read their own avatar files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete their own avatar files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
