-- UNISELL 2.0, fix: unlisting failed with "Could not remove the listing"
-- Cause: unlisting sets removed = true, but the read rule only allowed rows where removed = false.
-- Postgres also checks the NEW row of an update against the read rule, so the update was rejected.
-- Fix: sellers can always read their own listings, even removed ones. The public still sees only live listings.
-- Paste into Supabase > SQL Editor > New query, then click Run. Safe to run more than once.

drop policy if exists "Live listings are public to read" on public.listings;
drop policy if exists "Live listings are public, sellers see their own" on public.listings;
create policy "Live listings are public, sellers see their own" on public.listings
  for select to anon, authenticated
  using (not removed or seller_id = (select auth.uid()));
