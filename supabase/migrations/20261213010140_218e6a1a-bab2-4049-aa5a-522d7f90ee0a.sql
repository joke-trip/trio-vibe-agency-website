drop policy "Admins manage the allowlist" on public.admin_users;
drop policy "Allowlisted users can read their own role" on public.admin_users;
create policy "Admins and users read allowlist roles" on public.admin_users for select to authenticated using (private.is_admin() or user_id = (select auth.uid()) or lower(email) = lower((select auth.jwt()) ->> 'email'));
create policy "Admins add allowlist users" on public.admin_users for insert to authenticated with check (private.is_admin());
create policy "Admins update allowlist users" on public.admin_users for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "Admins remove allowlist users" on public.admin_users for delete to authenticated using (private.is_admin());