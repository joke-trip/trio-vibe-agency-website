-- Grants / site_settings tightening (idempotent, safe to re-run).
--
-- site_settings was readable in full by anon (policy using (true))
-- with a free-form JSON admin UI: any sensitive key stored there in
-- future would have been public. The public site only ever reads
-- four keys (src/lib/settings.ts: brand, contact, seo, analytics —
-- all rendered into public pages), so anon/authenticated public
-- reads are now limited to exactly those rows; every other key is
-- admin-only. Admin CRUD is unchanged (RLS private.is_admin()).
--
-- Broad grants are narrowed without touching the reads/writes the
-- app needs:
--   * PUBLIC pseudo-role loses everything on public tables
--     (explicit anon/authenticated/service_role grants remain);
--   * anon keeps SELECT only (RLS still gates rows to visible/
--     published content and the four public settings keys);
--   * authenticated loses truncate/references/trigger everywhere,
--     and insert/delete on the sensitive tables it must not write
--     that way (contact inbox = select/update, audit = select/
--     insert, rate limits = service-role only);
--   * private-schema helper functions are not executable by
--     public/anon.
-- No data is modified or dropped; no policy is widened.
begin;

-- 1) site_settings: public keys only for anon + authenticated reads.
alter table public.site_settings enable row level security;
revoke all on public.site_settings from public, anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
grant all on public.site_settings to service_role;

drop policy if exists "Public reads site settings" on public.site_settings;
create policy "Public reads site settings" on public.site_settings
  for select to anon
  using (key in ('brand', 'contact', 'seo', 'analytics'));

drop policy if exists "Authenticated reads public site settings" on public.site_settings;
create policy "Authenticated reads public site settings" on public.site_settings
  for select to authenticated
  using (key in ('brand', 'contact', 'seo', 'analytics'));

drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings" on public.site_settings
  for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

-- 2) Broad grant narrowing across the public schema.
revoke all on all tables in schema public from public;
revoke insert, update, delete, truncate, references, trigger
  on all tables in schema public from anon;
revoke truncate, references, trigger
  on all tables in schema public from authenticated;
revoke all on all sequences in schema public from public, anon;

-- 3) Sensitive tables: least privilege, re-asserted explicitly so a
--    future broad grant cannot silently reopen them.
revoke all on public.contact_submissions from public, anon;
revoke insert, delete, truncate, references, trigger
  on public.contact_submissions from authenticated;
grant select, update on public.contact_submissions to authenticated;
grant all on public.contact_submissions to service_role;

revoke all on public.contact_rate_limits from public, anon, authenticated;
grant all on public.contact_rate_limits to service_role;

revoke all on public.audit_logs from public, anon;
revoke update, delete, truncate, references, trigger
  on public.audit_logs from authenticated;
grant select, insert on public.audit_logs to authenticated;
grant all on public.audit_logs to service_role;

revoke all on public.admin_users from public, anon;
grant select, insert, update, delete on public.admin_users to authenticated;
grant all on public.admin_users to service_role;

-- 4) Private helper functions: authenticated (RLS evaluation) and
--    service_role only; trigger-only helpers stay unexecutable.
revoke execute on all functions in schema private from public, anon;
grant usage on schema private to authenticated, service_role;
grant execute on function private.is_admin(), private.is_editor(),
  private.email_is_verified() to authenticated, service_role;
revoke execute on function private.enforce_publishing_role()
  from public, anon, authenticated;
grant execute on function private.enforce_publishing_role() to service_role;

-- Trigger-only helper in public: nobody needs direct EXECUTE.
do $$
begin
  if to_regprocedure('public.update_updated_at_column()') is not null then
    revoke execute on function public.update_updated_at_column()
      from public, anon, authenticated;
  end if;
end $$;

commit;

-- Verify afterwards (read-only):
--   select policyname, cmd, roles, qual from pg_policies
--    where schemaname = 'public' and tablename = 'site_settings';
--     -> anon/authenticated select limited to the four public keys
--   select grantee, privilege_type from information_schema.role_table_grants
--    where table_schema = 'public' and grantee in ('anon', 'PUBLIC');
--     -> anon SELECT only, no PUBLIC rows
