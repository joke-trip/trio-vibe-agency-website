-- Admin allowlist: email matching requires a verified email.
--
-- Before this, private.is_admin()/is_editor() and the admin_users
-- select policy matched on lower(email) = JWT email alone. If
-- sign-ups are open and email confirmation is off, registering the
-- owner's email would inherit admin (including self-enrolled MFA).
-- Now the email branch also requires email_verified in the JWT
-- (top-level or user_metadata, depending on provider), mirroring
-- src/admin/admin-access.ts. user_id matching is unchanged and is
-- the primary path.
--
-- OWNER LOCKOUT CHECK before applying to live: the seeded row
-- (abdoooha131ssan@gmail.com) has no user_id. Either confirm the
-- owner's token carries email_verified, or bind the id first:
--   update public.admin_users
--      set user_id = (select id from auth.users
--                      where lower(email) = 'abdoooha131ssan@gmail.com')
--    where lower(email) = 'abdoooha131ssan@gmail.com' and user_id is null;
-- Idempotent; safe to re-run. Not applied by this change set.

create or replace function private.email_is_verified()
returns boolean language sql stable security definer set search_path = public, private as $$
  select coalesce((select auth.jwt()) ->> 'email_verified', '') = 'true'
      or coalesce((select auth.jwt()) -> 'user_metadata' ->> 'email_verified', '') = 'true'
      or coalesce((select auth.jwt()) -> 'app_metadata' ->> 'email_verified', '') = 'true'
$$;
revoke execute on function private.email_is_verified() from public, anon;
grant execute on function private.email_is_verified() to authenticated, service_role;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = public, private as $$
  select (select auth.jwt()) ->> 'aal' = 'aal2' and exists (
    select 1 from public.admin_users
    where active and role = 'admin'
      and (user_id = (select auth.uid())
           or (private.email_is_verified()
               and lower(email) = lower((select auth.jwt()) ->> 'email')))
  )
$$;

create or replace function private.is_editor()
returns boolean language sql stable security definer set search_path = public, private as $$
  select (select auth.jwt()) ->> 'aal' = 'aal2' and exists (
    select 1 from public.admin_users
    where active
      and (user_id = (select auth.uid())
           or (private.email_is_verified()
               and lower(email) = lower((select auth.jwt()) ->> 'email')))
  )
$$;

revoke execute on function private.is_admin(), private.is_editor() from public, anon;
grant execute on function private.is_admin(), private.is_editor() to authenticated, service_role;

drop policy if exists "Admins and users read allowlist roles" on public.admin_users;
create policy "Admins and users read allowlist roles" on public.admin_users
  for select to authenticated
  using (private.is_admin()
         or user_id = (select auth.uid())
         or (private.email_is_verified()
             and lower(email) = lower((select auth.jwt()) ->> 'email')));
