create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = public, private as $$
  select (select auth.jwt()) ->> 'aal' = 'aal2' and exists (
    select 1 from public.admin_users
    where active and role = 'admin' and (
      user_id = (select auth.uid()) or lower(email) = lower((select auth.jwt()) ->> 'email')
    )
  )
$$;

create or replace function private.is_editor()
returns boolean language sql stable security definer set search_path = public, private as $$
  select (select auth.jwt()) ->> 'aal' = 'aal2' and exists (
    select 1 from public.admin_users
    where active and (
      user_id = (select auth.uid()) or lower(email) = lower((select auth.jwt()) ->> 'email')
    )
  )
$$;

revoke execute on function private.is_admin(), private.is_editor() from public, anon;
grant execute on function private.is_admin(), private.is_editor() to authenticated, service_role;