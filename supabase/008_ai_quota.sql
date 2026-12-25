-- UNISELL 2.0, Slice G: daily usage limit for AI search (keeps costs under control)
-- Paste into Supabase > SQL Editor > New query, then click Run. Safe to run more than once.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day     date not null default current_date,
  n       int  not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;   -- no policies: nobody can touch it directly

create or replace function public.ai_take_quota(p_limit int default 30) returns int
language plpgsql security definer set search_path = '' as $$
declare v_n int;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  perform public.assert_active(auth.uid());
  insert into public.ai_usage (user_id, day, n) values (auth.uid(), current_date, 1)
  on conflict (user_id, day) do update set n = public.ai_usage.n + 1 returning n into v_n;
  if v_n > p_limit then raise exception 'quota_exceeded'; end if;
  return p_limit - v_n;
end $$;
revoke all on function public.ai_take_quota(int) from public, anon;
grant execute on function public.ai_take_quota(int) to authenticated;
