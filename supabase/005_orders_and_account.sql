-- UNISELL 2.0, Slice C: carts, wishlists, orders and rental bookings saved to the account
-- Paste into Supabase > SQL Editor > New query, then click Run. Safe to run more than once.

create extension if not exists btree_gist with schema extensions;

-- 1. Cart and wishlist, one row per user, readable and writable only by that user
create table if not exists public.user_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  cart       jsonb not null default '[]' check (jsonb_typeof(cart) = 'array' and jsonb_array_length(cart) <= 50),
  wishlist   jsonb not null default '[]' check (jsonb_typeof(wishlist) = 'array' and jsonb_array_length(wishlist) <= 200),
  updated_at timestamptz not null default now()
);
alter table public.user_data enable row level security;
drop policy if exists "Users read their own data" on public.user_data;
create policy "Users read their own data" on public.user_data for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Users insert their own data" on public.user_data;
create policy "Users insert their own data" on public.user_data for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "Users update their own data" on public.user_data;
create policy "Users update their own data" on public.user_data for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update on public.user_data to authenticated;

-- 2. Orders and their items. Nobody can write these directly; only the place_order function below can.
create table if not exists public.orders (
  id                text primary key,
  user_id           uuid not null references auth.users (id) on delete cascade,
  subtotal          numeric(12,2) not null default 0,
  shipping          numeric(12,2) not null default 0,
  total             numeric(12,2) not null default 0,
  method            text not null check (method in ('upi','card')),
  fulfilment_mode   text not null check (fulfilment_mode in ('Campus pickup','Home delivery')),
  fulfilment_detail text not null default '',
  status            text not null default 'Confirmed',
  created_at        timestamptz not null default now()
);
create table if not exists public.order_items (
  id         bigint generated always as identity primary key,
  order_id   text not null references public.orders (id) on delete cascade,
  listing_id bigint references public.listings (id) on delete set null,
  name       text not null,
  price      numeric(12,2) not null,
  qty        int not null default 1,
  rent_from  date,
  rent_to    date
);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);
create index if not exists order_items_order_idx on public.order_items (order_id);
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
drop policy if exists "Users read their own orders" on public.orders;
create policy "Users read their own orders" on public.orders for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Users read their own order items" on public.order_items;
create policy "Users read their own order items" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));
grant select on public.orders, public.order_items to authenticated;

-- 3. Rental bookings. Everyone can see WHICH DATES are taken, never who took them.
--    The database itself refuses overlapping dates, so two students can never book the same item at once.
create table if not exists public.bookings (
  id         bigint generated always as identity primary key,
  listing_id bigint not null references public.listings (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  order_id   text references public.orders (id) on delete cascade,
  start_date date not null,
  end_date   date not null,
  check (end_date >= start_date and end_date - start_date <= 29),
  constraint bookings_no_overlap exclude using gist (listing_id with =, daterange(start_date, end_date, '[]') with &&)
);
alter table public.bookings enable row level security;
drop policy if exists "Booked dates are public" on public.bookings;
create policy "Booked dates are public" on public.bookings for select to anon, authenticated using (true);
revoke all on public.bookings from anon, authenticated;
grant select (listing_id, start_date, end_date) on public.bookings to anon, authenticated;

-- 4. Placing an order. Prices are looked up here from the listings table, so the browser cannot set its own price.
create or replace function public.place_order(p_items jsonb, p_mode text, p_detail text, p_method text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid(); v_it jsonb; v_l record; v_oid text;
  v_sub numeric := 0; v_ship numeric := 0; v_line numeric; v_qty int; v_d1 date; v_d2 date;
begin
  if v_uid is null then raise exception 'login_required'; end if;
  if not exists (select 1 from public.profiles where id = v_uid and verified) then raise exception 'verify_required'; end if;
  if p_mode not in ('Campus pickup','Home delivery') or p_method not in ('upi','card') then raise exception 'bad_request'; end if;
  if p_mode = 'Home delivery' and char_length(coalesce(p_detail, '')) < 10 then raise exception 'address_required'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 50 then raise exception 'empty_cart'; end if;

  v_oid := 'TXN_' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  insert into public.orders (id, user_id, method, fulfilment_mode, fulfilment_detail)
  values (v_oid, v_uid, p_method, p_mode, left(coalesce(p_detail, ''), 300));

  for v_it in select * from jsonb_array_elements(p_items) loop
    select * into v_l from public.listings where id = (v_it ->> 'id')::bigint and not removed;
    if not found then raise exception 'listing_unavailable'; end if;
    if v_l.seller_id = v_uid then raise exception 'own_listing'; end if;
    v_qty := greatest(1, least(coalesce((v_it ->> 'qty')::int, 1), 20));
    if v_l.type = 'b' then
      v_line := v_l.price * v_qty;
      insert into public.order_items (order_id, listing_id, name, price, qty) values (v_oid, v_l.id, v_l.name, v_l.price, v_qty);
    elsif v_l.type = 'r' then
      v_d1 := (v_it ->> 'from')::date; v_d2 := (v_it ->> 'to')::date;
      if v_d1 is null or v_d2 is null or v_d2 < v_d1 or v_d2 - v_d1 > 29 or v_d1 < current_date then raise exception 'bad_dates'; end if;
      v_line := v_l.price * (v_d2 - v_d1 + 1);
      insert into public.bookings (listing_id, user_id, order_id, start_date, end_date) values (v_l.id, v_uid, v_oid, v_d1, v_d2);
      insert into public.order_items (order_id, listing_id, name, price, qty, rent_from, rent_to) values (v_oid, v_l.id, v_l.name, v_line, 1, v_d1, v_d2);
    else
      raise exception 'not_purchasable';
    end if;
    v_sub := v_sub + v_line;
  end loop;

  if p_mode = 'Home delivery' and v_sub < 5000 then v_ship := 99; end if;
  update public.orders set subtotal = v_sub, shipping = v_ship, total = v_sub + v_ship where id = v_oid;
  return jsonb_build_object('id', v_oid, 'total', v_sub + v_ship, 'shipping', v_ship);
end $$;
revoke all on function public.place_order(jsonb, text, text, text) from public, anon;
grant execute on function public.place_order(jsonb, text, text, text) to authenticated;
