-- Admin allowlist: bind user_id, drop the user_metadata email branch.
--
-- user_metadata is editable by the user themselves in Supabase, so
-- accepting user_metadata.email_verified (migration 202612160002 and
-- the old src/admin/admin-access.ts) let anyone register a future
-- allowlisted email, set the flag by hand, enrol their own MFA and
-- become admin. This migration, in one transaction:
--   1) binds admin_users.user_id from auth.users for rows still
--      unbound, but ONLY where the auth account's email is confirmed
--      (email_confirmed_at is not null), the email matches exactly
--      one auth account, and that account is not already bound to a
--      different allowlist row;
--   2) redefines private.email_is_verified() without the
--      user_metadata branch (top-level claim + app_metadata only,
--      neither user-writable), mirroring admin-access.ts.
-- Binding runs first, so the owner/editor rows that already have a
-- confirmed account keep working by user_id alone and never depend
-- on the removed branch. Rows with no confirmed matching account
-- stay unbound: they can still match by a top-level/app_metadata
-- verified-email claim, otherwise an admin must bind user_id
-- manually — that is the intended fail-closed behaviour.
-- Idempotent; safe to re-run. No rows are deleted.
begin;

update public.admin_users au
   set user_id = u.id
  from auth.users u
 where au.user_id is null
   and u.email is not null
   and u.email_confirmed_at is not null
   and lower(u.email) = lower(au.email)
   -- exactly one auth account carries this email
   and (select count(*) from auth.users u2
         where lower(u2.email) = lower(au.email)) = 1
   -- and it is not already bound to another allowlist row
   and not exists (select 1 from public.admin_users other
                    where other.user_id = u.id and other.id <> au.id);

create or replace function private.email_is_verified()
returns boolean language sql stable security definer set search_path = public, private as $$
  select coalesce((select auth.jwt()) ->> 'email_verified', '') = 'true'
      or coalesce((select auth.jwt()) -> 'app_metadata' ->> 'email_verified', '') = 'true'
$$;
revoke execute on function private.email_is_verified() from public, anon;
grant execute on function private.email_is_verified() to authenticated, service_role;

-- Re-assert the allowlist functions/policy so this migration is
-- self-contained even if 202612160002 was applied in its old form.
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

commit;

-- Verify afterwards (read-only):
--   select email, role, active, user_id is not null as bound
--     from public.admin_users;
--   select pg_get_functiondef('private.email_is_verified()'::regprocedure);
--     -> no user_metadata branch
