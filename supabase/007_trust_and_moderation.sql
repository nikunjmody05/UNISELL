-- UNISELL 2.0, Slice F: reviews, reports, blocking, admin moderation, suspensions
-- Paste into Supabase > SQL Editor > New query, then click Run. Safe to run more than once.
-- AFTER running it, make yourself admin with the one-line query at the very bottom.

-- 1. Account flags. Users can never change these (they can only edit name and course).
alter table public.profiles add column if not exists is_admin  boolean not null default false;
alter table public.profiles add column if not exists suspended boolean not null default false;
-- Hide the flags from the public API: only these columns are readable.
revoke select on public.profiles from anon, authenticated;
grant select (id, full_name, university, course, verified, created_at) on public.profiles to anon, authenticated;

create or replace function public.is_admin() returns boolean
language sql security definer set search_path = '' stable as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false) $$;
create or replace function public.is_active_student() returns boolean
language sql security definer set search_path = '' stable as $$
  select coalesce((select p.verified and not p.suspended from public.profiles p where p.id = auth.uid()), false) $$;
create or replace function public.assert_active(p_uid uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v record;
begin
  select verified, suspended into v from public.profiles where id = p_uid;
  if not found or not v.verified then raise exception 'verify_required'; end if;
  if v.suspended then raise exception 'suspended'; end if;
end $$;
grant execute on function public.is_admin(), public.is_active_student() to anon, authenticated;
revoke all on function public.assert_active(uuid) from public, anon, authenticated;

-- 2. Listings: admins can see removed ones; suspended users cannot post; removed listings cannot be re-listed
drop policy if exists "Live listings are public, sellers see their own" on public.listings;
create policy "Live listings are public, sellers see their own" on public.listings
  for select to anon, authenticated
  using (not removed or seller_id = (select auth.uid()) or public.is_admin());
drop policy if exists "Verified students create listings" on public.listings;
create policy "Verified students create listings" on public.listings
  for insert to authenticated
  with check (seller_id = (select auth.uid()) and is_sample = false and removed = false and public.is_active_student());
drop policy if exists "Verified students upload to their own folder" on storage.objects;
create policy "Verified students upload to their own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = auth.uid()::text and public.is_active_student());

create or replace function public.keep_removed() returns trigger language plpgsql as $$
begin
  if old.removed and not new.removed then raise exception 'cannot_relist'; end if;
  return new;
end $$;
drop trigger if exists keep_removed on public.listings;
create trigger keep_removed before update on public.listings for each row execute function public.keep_removed();

-- 3. Reviews: only a buyer with a finished order for that listing, one per order item
create table if not exists public.reviews (
  id          bigint generated always as identity primary key,
  order_id    text   not null references public.orders (id) on delete cascade,
  listing_id  bigint not null references public.listings (id) on delete cascade,
  seller_id   uuid   not null references public.profiles (id) on delete cascade,
  reviewer_id uuid   not null references public.profiles (id) on delete cascade,
  rating      smallint not null check (rating between 1 and 5),
  body        text not null default '' check (char_length(body) <= 500),
  created_at  timestamptz not null default now(),
  unique (order_id, listing_id)
);
create index if not exists reviews_seller_idx  on public.reviews (seller_id, created_at desc);
create index if not exists reviews_listing_idx on public.reviews (listing_id, created_at desc);
alter table public.reviews enable row level security;
drop policy if exists "Reviews are public" on public.reviews;
create policy "Reviews are public" on public.reviews for select to anon, authenticated using (true);
grant select on public.reviews to anon, authenticated;

create or replace function public.submit_review(p_order text, p_listing bigint, p_rating int, p_body text default '')
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_at timestamptz; v_seller uuid; v_id bigint; v_body text := btrim(coalesce(p_body, ''));
begin
  if v_uid is null then raise exception 'login_required'; end if;
  perform public.assert_active(v_uid);
  select o.created_at into v_at from public.orders o where o.id = p_order and o.user_id = v_uid;
  if not found then raise exception 'not_found'; end if;
  -- order completion is simulated: an order counts as finished 6 minutes after it is placed
  if v_at > now() - interval '6 minutes' then raise exception 'not_completed'; end if;
  select l.seller_id into v_seller from public.order_items i join public.listings l on l.id = i.listing_id
  where i.order_id = p_order and i.listing_id = p_listing;
  if not found or v_seller is null then raise exception 'not_found'; end if;
  if p_rating not between 1 and 5 or char_length(v_body) > 500 then raise exception 'bad_review'; end if;
  begin
    insert into public.reviews (order_id, listing_id, seller_id, reviewer_id, rating, body)
    values (p_order, p_listing, v_seller, v_uid, p_rating, v_body) returning id into v_id;
  exception when unique_violation then raise exception 'already_reviewed';
  end;
  return v_id;
end $$;

-- 4. Blocking
create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id), check (blocker_id <> blocked_id)
);
alter table public.blocks enable row level security;
drop policy if exists "Users see their own blocks" on public.blocks;
create policy "Users see their own blocks" on public.blocks for select to authenticated using (blocker_id = (select auth.uid()));
grant select on public.blocks to authenticated;
create or replace function public.block_user(p_user uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_user = auth.uid() then raise exception 'bad_request'; end if;
  insert into public.blocks (blocker_id, blocked_id) values (auth.uid(), p_user) on conflict do nothing;
end $$;
create or replace function public.unblock_user(p_user uuid) returns void language plpgsql security definer set search_path = '' as $$
begin delete from public.blocks where blocker_id = auth.uid() and blocked_id = p_user; end $$;

-- 5. Chat functions again, now refusing blocked pairs and suspended accounts
create or replace function public.start_conversation(p_listing bigint, p_body text, p_kind text default 'text')
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_l record; v_conv uuid; v_body text := btrim(coalesce(p_body, ''));
begin
  if v_uid is null then raise exception 'login_required'; end if;
  perform public.assert_active(v_uid);
  if char_length(v_body) not between 1 and 1000 then raise exception 'bad_body'; end if;
  select * into v_l from public.listings where id = p_listing and not removed and seller_id is not null;
  if not found then raise exception 'listing_unavailable'; end if;
  if v_l.seller_id = v_uid then raise exception 'own_listing'; end if;
  if exists (select 1 from public.blocks where (blocker_id = v_uid and blocked_id = v_l.seller_id) or (blocker_id = v_l.seller_id and blocked_id = v_uid))
  then raise exception 'blocked'; end if;
  if p_kind not in ('text','exchange_request','donation_request')
     or (p_kind = 'exchange_request' and v_l.type <> 'x') or (p_kind = 'donation_request' and v_l.type <> 'd')
  then raise exception 'bad_kind'; end if;
  if (select count(*) from public.messages where sender_id = v_uid and created_at > now() - interval '1 minute') >= 10
  then raise exception 'rate_limited'; end if;
  if not exists (select 1 from public.conversations where listing_id = p_listing and buyer_id = v_uid)
     and (select count(*) from public.conversations where buyer_id = v_uid and created_at > now() - interval '1 day') >= 20
  then raise exception 'too_many_chats'; end if;
  insert into public.conversations (listing_id, buyer_id, seller_id, buyer_read_at, last_message_at, last_sender_id, last_preview)
  values (p_listing, v_uid, v_l.seller_id, now(), now(), v_uid, left(v_body, 80))
  on conflict (listing_id, buyer_id) do update
    set last_message_at = now(), last_sender_id = v_uid, last_preview = left(v_body, 80), buyer_read_at = now()
  returning id into v_conv;
  insert into public.messages (conversation_id, sender_id, kind, body) values (v_conv, v_uid, p_kind, v_body);
  return v_conv;
end $$;

create or replace function public.send_message(p_conv uuid, p_body text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_body text := btrim(coalesce(p_body, '')); v_id bigint; v_c record;
begin
  if v_uid is null then raise exception 'login_required'; end if;
  perform public.assert_active(v_uid);
  select * into v_c from public.conversations where id = p_conv and (buyer_id = v_uid or seller_id = v_uid);
  if not found then raise exception 'not_found'; end if;
  if exists (select 1 from public.blocks where (blocker_id = v_uid and blocked_id in (v_c.buyer_id, v_c.seller_id))
                                          or (blocked_id = v_uid and blocker_id in (v_c.buyer_id, v_c.seller_id)))
  then raise exception 'blocked'; end if;
  if char_length(v_body) not between 1 and 1000 then raise exception 'bad_body'; end if;
  if (select count(*) from public.messages where sender_id = v_uid and created_at > now() - interval '1 minute') >= 10
  then raise exception 'rate_limited'; end if;
  insert into public.messages (conversation_id, sender_id, body) values (p_conv, v_uid, v_body) returning id into v_id;
  update public.conversations set last_message_at = now(), last_sender_id = v_uid, last_preview = left(v_body, 80),
    buyer_read_at  = case when buyer_id  = v_uid then now() else buyer_read_at  end,
    seller_read_at = case when seller_id = v_uid then now() else seller_read_at end
  where id = p_conv;
  return v_id;
end $$;

-- 6. Reports
create table if not exists public.reports (
  id          bigint generated always as identity primary key,
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_type text not null check (target_type in ('listing','user','conversation')),
  target_id   text not null,
  reason      text not null check (reason in ('scam','fake','misleading','spam','harassment','prohibited','other')),
  details     text not null default '' check (char_length(details) <= 500),
  status      text not null default 'open' check (status in ('open','resolved','dismissed')),
  resolution  text not null default '',
  resolved_by uuid references public.profiles (id) on delete set null,
  resolved_at timestamptz,
  created_at  timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);
alter table public.reports enable row level security;
drop policy if exists "Reporters and admins read reports" on public.reports;
create policy "Reporters and admins read reports" on public.reports for select to authenticated
  using (reporter_id = (select auth.uid()) or public.is_admin());
grant select on public.reports to authenticated;

create or replace function public.report_content(p_type text, p_id text, p_reason text, p_details text default '')
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_id bigint; v_det text := btrim(coalesce(p_details, ''));
begin
  if v_uid is null then raise exception 'login_required'; end if;
  perform public.assert_active(v_uid);
  if p_type not in ('listing','user','conversation') or char_length(v_det) > 500
     or p_reason not in ('scam','fake','misleading','spam','harassment','prohibited','other') then raise exception 'bad_request'; end if;
  if (select count(*) from public.reports where reporter_id = v_uid and created_at > now() - interval '1 day') >= 10
  then raise exception 'rate_limited'; end if;
  if p_type = 'listing' and not exists (select 1 from public.listings where id = p_id::bigint and seller_id is distinct from v_uid) then raise exception 'not_found'; end if;
  if p_type = 'user' and (p_id::uuid = v_uid or not exists (select 1 from public.profiles where id = p_id::uuid)) then raise exception 'not_found'; end if;
  if p_type = 'conversation' and not exists (select 1 from public.conversations where id = p_id::uuid and (buyer_id = v_uid or seller_id = v_uid)) then raise exception 'not_found'; end if;
  insert into public.reports (reporter_id, target_type, target_id, reason, details)
  values (v_uid, p_type, p_id, p_reason, v_det) on conflict do nothing returning id into v_id;
  if v_id is null then raise exception 'already_reported'; end if;
  return v_id;
exception when invalid_text_representation then raise exception 'not_found';
end $$;

-- 7. Admin actions. Every one checks is_admin() first.
create or replace function public.admin_resolve_report(p_report bigint, p_action text, p_note text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare v_r record; v_user uuid;
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  select * into v_r from public.reports where id = p_report;
  if not found then raise exception 'not_found'; end if;
  if p_action not in ('dismiss','resolve','remove_listing','suspend_user') then raise exception 'bad_action'; end if;
  if p_action = 'remove_listing' then
    if v_r.target_type <> 'listing' then raise exception 'bad_action'; end if;
    update public.listings set removed = true where id = v_r.target_id::bigint;
  elsif p_action = 'suspend_user' then
    if v_r.target_type = 'user' then v_user := v_r.target_id::uuid;
    elsif v_r.target_type = 'listing' then select seller_id into v_user from public.listings where id = v_r.target_id::bigint;
    else raise exception 'bad_action'; end if;
    if v_user is null or v_user = auth.uid() then raise exception 'bad_action'; end if;
    update public.profiles set suspended = true where id = v_user;
    update public.listings set removed = true where seller_id = v_user and not removed;
  end if;
  update public.reports set status = case when p_action = 'dismiss' then 'dismissed' else 'resolved' end,
    resolution = p_action || case when btrim(coalesce(p_note, '')) = '' then '' else ': ' || left(btrim(p_note), 200) end,
    resolved_by = auth.uid(), resolved_at = now() where id = p_report;
end $$;

create or replace function public.admin_set_suspended(p_user uuid, p_flag boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if p_user = auth.uid() then raise exception 'bad_action'; end if;
  update public.profiles set suspended = p_flag where id = p_user;
end $$;

-- Admins can read a conversation only through an open report about it, never freely
create or replace function public.admin_report_messages(p_report bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_r record;
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  select * into v_r from public.reports where id = p_report and target_type = 'conversation';
  if not found then raise exception 'not_found'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'sender_id', m.sender_id, 'kind', m.kind, 'body', m.body, 'created_at', m.created_at) order by m.created_at)
                   from public.messages m where m.conversation_id = v_r.target_id::uuid), '[]'::jsonb);
end $$;

revoke all on function public.submit_review(text, bigint, int, text), public.block_user(uuid), public.unblock_user(uuid),
  public.report_content(text, text, text, text), public.admin_resolve_report(bigint, text, text),
  public.admin_set_suspended(uuid, boolean), public.admin_report_messages(bigint),
  public.start_conversation(bigint, text, text), public.send_message(uuid, text) from public, anon;
grant execute on function public.submit_review(text, bigint, int, text), public.block_user(uuid), public.unblock_user(uuid),
  public.report_content(text, text, text, text), public.admin_resolve_report(bigint, text, text),
  public.admin_set_suspended(uuid, boolean), public.admin_report_messages(bigint),
  public.start_conversation(bigint, text, text), public.send_message(uuid, text) to authenticated;

-- 8. LAST STEP: make yourself admin. Replace the email with your own, then run just this line.
-- update public.profiles set is_admin = true where id = (select id from auth.users where email = 'your.name@somaiya.edu');
