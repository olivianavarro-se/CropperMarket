-- Protect contact details from logged-out visitors.
-- Apply only after the code that stops selecting suppliers(*) for logged-out visitors is live.

-- Suppliers: logged-out visitors (anon) can read every column except email and phone.
-- Signed-in users keep full read access ("sign in to view contact info").
revoke select on public.suppliers from anon;
grant select (
  id,
  user_id,
  business_name,
  supplier_type,
  description,
  logo_url,
  visible_to_buyers,
  visible_to_brokers,
  delivery_available,
  payment_methods,
  pickup_hours,
  created_at,
  updated_at
) on public.suppliers to anon;

-- Profiles: no longer public. Users read their own; suppliers read the people who sent them order requests.
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Suppliers can view profiles of their requesters"
  on public.profiles for select
  using (
    id in (
      select o.requester_id
      from public.order_requests o
      join public.suppliers s on s.id = o.supplier_id
      where s.user_id = auth.uid()
    )
  );
