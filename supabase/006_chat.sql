-- UNISELL 2.0, Slice D: chat between buyers and sellers
-- Paste into Supabase > SQL Editor > New query, then click Run. Safe to run more than once.

-- 1. Conversations: one per buyer per listing. Only the two people in it can ever read it.
create table if not exists public.conversations (
  id             uuid primary key default gen_random_uuid(),
  listing_id     bigint not null references public.listings (id) on delete cascade,
  buyer_id       uuid not null references public.profiles (id) on delete cascade,
  seller_id      uuid not null references public.profiles (id) on delete cascade,
  created_at     timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  last_sender_id uuid,
  last_preview   text not null default '',
  buyer_read_at  timestamptz not null default 'epoch',
  seller_read_at timestamptz not null default 'epoch',
  unique (listing_id, buyer_id),
  check (buyer_id <> seller_id)
);
create table if not exists public.messages (
  id              bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id       uuid not null references public.profiles (id) on delete cascade,
  kind            text not null default 'text' check (kind in ('text','exchange_request','donation_request')),
  body            text not null check (char_length(body) between 1 and 1000),
  created_at      timestamptz not null default now()
);
create index if not exists messages_conv_idx on public.messages (conversation_id, created_at);
create index if not exists conversations_buyer_idx on public.conversations (buyer_id, last_message_at desc);
create index if not exists conversations_seller_idx on public.conversations (seller_id, last_message_at desc);

alter table public.conversations enable row level security;
alter table public.messages enable row level security;
drop policy if exists "Participants read their conversations" on public.conversations;
create policy "Participants read their conversations" on public.conversations for select to authenticated
  using (buyer_id = (select auth.uid()) or seller_id = (select auth.uid()));
drop policy if exists "Participants read their messages" on public.messages;
create policy "Participants read their messages" on public.messages for select to authenticated
  using (exists (select 1 from public.conversations c where c.id = conversation_id
         and (c.buyer_id = (select auth.uid()) or c.seller_id = (select auth.uid()))));
-- Reading only. All writing goes through the functions below, which enforce the rules.
grant select on public.conversations, public.messages to authenticated;

-- 2. Start a conversation (buyers only). Also used for exchange and donation requests.
create or replace function public.start_conversation(p_listing bigint, p_body text, p_kind text default 'text')
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_l record; v_conv uuid; v_body text := btrim(coalesce(p_body, ''));
begin
  if v_uid is null then raise exception 'login_required'; end if;
  if not exists (select 1 from public.profiles where id = v_uid and verified) then raise exception 'verify_required'; end if;
  if char_length(v_body) not between 1 and 1000 then raise exception 'bad_body'; end if;
  select * into v_l from public.listings where id = p_listing and not removed and seller_id is not null;
  if not found then raise exception 'listing_unavailable'; end if;
  if v_l.seller_id = v_uid then raise exception 'own_listing'; end if;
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

-- 3. Reply in a conversation you belong to
create or replace function public.send_message(p_conv uuid, p_body text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_body text := btrim(coalesce(p_body, '')); v_id bigint;
begin
  if v_uid is null then raise exception 'login_required'; end if;
  if not exists (select 1 from public.conversations where id = p_conv and (buyer_id = v_uid or seller_id = v_uid))
  then raise exception 'not_found'; end if;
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

-- 4. Read state and the unread badge
create or replace function public.mark_read(p_conv uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.conversations set buyer_read_at = now()  where id = p_conv and buyer_id  = auth.uid();
  update public.conversations set seller_read_at = now() where id = p_conv and seller_id = auth.uid();
end $$;

create or replace function public.unread_count()
returns int language sql security definer set search_path = '' stable as $$
  select count(*)::int from public.conversations c
  where (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
    and c.last_sender_id <> auth.uid()
    and c.last_message_at > case when c.buyer_id = auth.uid() then c.buyer_read_at else c.seller_read_at end;
$$;

revoke all on function public.start_conversation(bigint, text, text), public.send_message(uuid, text),
  public.mark_read(uuid), public.unread_count() from public, anon;
grant execute on function public.start_conversation(bigint, text, text), public.send_message(uuid, text),
  public.mark_read(uuid), public.unread_count() to authenticated;

-- 5. Live updates: new messages are pushed to the people allowed to read them
do $$ begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null; when undefined_object then null;
end $$;
