-- UNISELL 2.0, Slice B2: real selling with photos
-- Paste into Supabase > SQL Editor > New query, then click Run. Safe to run more than once.

-- 1. Photos and server-side limits on listings
alter table public.listings add column if not exists photos text[] not null default '{}';
alter table public.listings drop constraint if exists listings_photos_max;
alter table public.listings add constraint listings_photos_max check (cardinality(photos) <= 3);
alter table public.listings drop constraint if exists listings_text_limits;
alter table public.listings add constraint listings_text_limits check (
  char_length(description) <= 1000 and char_length(wants) <= 120
  and char_length(campus) between 2 and 80 and price <= 1000000);

-- 2. Who may write. Verified students can create listings; sellers can edit or unlist only their own.
drop policy if exists "Verified students create listings" on public.listings;
create policy "Verified students create listings" on public.listings
  for insert to authenticated
  with check (seller_id = auth.uid() and is_sample = false and removed = false
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.verified));

drop policy if exists "Sellers update their own listings" on public.listings;
create policy "Sellers update their own listings" on public.listings
  for update to authenticated
  using (seller_id = auth.uid())
  with check (seller_id = auth.uid() and is_sample = false);

-- Only these columns can be written from the site (never id, seller_id on update, is_sample, created_at)
revoke insert, update on public.listings from authenticated;
grant insert (seller_id, seller_name, name, category, price, cond, type, glyph, hue, wants, campus, description, photos)
  on public.listings to authenticated;
grant update (name, category, price, cond, type, glyph, wants, campus, description, photos, removed)
  on public.listings to authenticated;

-- 3. The seller name always comes from their profile, so nobody can pose as someone else
create or replace function public.set_listing_seller()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  select coalesce(nullif(trim(full_name), ''), 'Student') into new.seller_name
  from public.profiles where id = new.seller_id;
  if new.seller_name is null then new.seller_name := 'Student'; end if;
  return new;
end $$;
drop trigger if exists set_listing_seller on public.listings;
create trigger set_listing_seller before insert on public.listings
  for each row when (new.seller_id is not null) execute function public.set_listing_seller();
revoke execute on function public.set_listing_seller() from public, anon, authenticated;

-- 4. Photo storage: public bucket, JPG/PNG/WebP up to 5 MB, uploads only into your own folder
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-photos', 'listing-photos', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Verified students upload to their own folder" on storage.objects;
create policy "Verified students upload to their own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = auth.uid()::text
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.verified));

drop policy if exists "Users delete their own photos" on storage.objects;
create policy "Users delete their own photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = auth.uid()::text);
