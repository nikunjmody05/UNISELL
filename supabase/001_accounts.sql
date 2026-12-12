-- UNISELL 2.0, Slice A: accounts and profiles
-- Paste this whole file into Supabase > SQL Editor > New query, then click Run.
-- Safe to run more than once.

-- 1. Profiles (one row per user). Email stays in auth.users and is never stored here.
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '' check (char_length(full_name) <= 80),
  university  text not null default 'Somaiya Vidyavihar University',
  course      text check (course is null or char_length(course) <= 80),
  verified    boolean not null default false,
  created_at  timestamptz not null default now()
);

-- 2. Row Level Security: anyone can read profiles, users can edit only their own
alter table public.profiles enable row level security;

drop policy if exists "Profiles are public to read" on public.profiles;
create policy "Profiles are public to read" on public.profiles
  for select to anon, authenticated using (true);

drop policy if exists "Users update their own profile" on public.profiles;
create policy "Users update their own profile" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- 3. Grants (new tables are not exposed automatically). Users may change only name and course,
--    so nobody can mark themselves verified.
grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
revoke update on public.profiles from authenticated;
grant update (full_name, course) on public.profiles to authenticated;

-- 4. Only @somaiya.edu emails can sign up (enforced on the server, not just in the browser)
create or replace function public.enforce_student_domain()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(lower(new.email), '') not like '%@somaiya.edu' then
    raise exception 'Only @somaiya.edu email addresses can sign up.';
  end if;
  return new;
end $$;

drop trigger if exists enforce_student_domain on auth.users;
create trigger enforce_student_domain
  before insert on auth.users
  for each row execute function public.enforce_student_domain();

-- 5. Create a profile automatically when someone signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, verified)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80), new.email_confirmed_at is not null)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. Mark the profile verified when the student confirms their email
create or replace function public.handle_user_verified()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set verified = true where id = new.id;
  return new;
end $$;

drop trigger if exists on_auth_user_verified on auth.users;
create trigger on_auth_user_verified
  after update of email_confirmed_at on auth.users
  for each row
  when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function public.handle_user_verified();

-- 7. Trigger functions should not be callable through the API
revoke execute on function public.enforce_student_domain() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.handle_user_verified() from public, anon, authenticated;
