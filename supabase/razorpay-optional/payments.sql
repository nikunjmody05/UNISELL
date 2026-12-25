-- UNISELL 2.0, Slice E: Razorpay payments (test mode)
-- Paste into Supabase > SQL Editor > New query, then click Run. Safe to run more than once.

-- 1. Payment fields on orders. Existing (simulated) orders count as paid.
alter table public.orders add column if not exists payment_status text not null default 'paid'
  check (payment_status in ('pending','paid'));
alter table public.orders add column if not exists razorpay_order_id text unique;
alter table public.orders add column if not exists razorpay_payment_id text;
alter table public.orders add column if not exists paid_at timestamptz;
alter table public.orders drop constraint if exists orders_method_check;
alter table public.orders add constraint orders_method_check check (method in ('upi','card','razorpay'));

-- The server functions (which hold the Razorpay secret) use the service role to confirm payments
grant select, update on public.orders to service_role;
grant select on public.order_items, public.bookings to service_role;

-- 2. Create an order that is waiting for payment. Prices come from the listings table, never the browser.
--    Rental dates are held for 15 minutes; unpaid orders older than that are removed, which frees the dates.
create or replace function public.create_pending_order(p_items jsonb, p_mode text, p_detail text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid(); v_it jsonb; v_l record; v_oid text;
  v_sub numeric := 0; v_ship numeric := 0; v_line numeric; v_qty int; v_d1 date; v_d2 date;
begin
  if v_uid is null then raise exception 'login_required'; end if;
  if not exists (select 1 from public.profiles where id = v_uid and verified) then raise exception 'verify_required'; end if;
  if p_mode not in ('Campus pickup','Home delivery') then raise exception 'bad_request'; end if;
  if p_mode = 'Home delivery' and char_length(coalesce(p_detail, '')) < 10 then raise exception 'address_required'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 50 then raise exception 'empty_cart'; end if;

  delete from public.orders where payment_status = 'pending' and razorpay_payment_id is null
    and created_at < now() - interval '15 minutes';

  v_oid := 'TXN_' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  insert into public.orders (id, user_id, method, fulfilment_mode, fulfilment_detail, status, payment_status)
  values (v_oid, v_uid, 'razorpay', p_mode, left(coalesce(p_detail, ''), 300), 'Pending payment', 'pending');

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

-- 3. If the buyer closes the payment window without paying, release the order and its rental dates
create or replace function public.cancel_pending_order(p_order text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.orders where id = p_order and user_id = auth.uid()
    and payment_status = 'pending' and razorpay_payment_id is null;
end $$;

revoke all on function public.create_pending_order(jsonb, text, text), public.cancel_pending_order(text) from public, anon;
grant execute on function public.create_pending_order(jsonb, text, text), public.cancel_pending_order(text) to authenticated;
