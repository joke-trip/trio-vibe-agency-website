-- STATUS 2026-12-15: MANUAL-ONLY — admin write grants + private schema execute grants exist in no migration.
-- A rebuild from migrations alone will NOT reproduce live until Lovable
-- encodes this as a migration. See docs/DB-AND-ASSETS.md.
-- Admin write grants (manual, idempotent — safe to re-run).
--
-- MANUAL STEP (Abdo): run this file yourself in the Supabase SQL Editor.
-- It is NOT a migration and nothing runs it automatically.
--
-- Why: the base migrations grant only SELECT to `authenticated` on the
-- content tables, while the admin code (src/admin/admin.functions.ts,
-- running as the signed-in user) inserts/updates/deletes. RLS policies
-- already allow those writes, but without table-level grants Postgres
-- answers 42501 "permission denied for table ...".
--
-- Safety model (unchanged): RLS stays deny-by-default on every table.
-- These grants only let `authenticated` *attempt* writes; the existing
-- policies still decide per row:
--   * content tables  -> private.is_editor()  (allowlist + MFA aal2)
--   * site_settings / redirects / admin_users -> private.is_admin()
--     (admin role + MFA aal2)
--   * contact_submissions -> admins may update (inbox status) only
-- Nothing is granted to `anon`, and no policy is created or widened here.

begin;

-- 1) private schema: policies call private.is_editor()/is_admin(), but
--    the base migration revoked schema USAGE from `authenticated`
--    (service_role only), which can make policy evaluation fail with
--    "permission denied for schema private". USAGE + EXECUTE lets a
--    signed-in user resolve/call those two boolean checks (they only
--    ever answer about the caller's own allowlist row). Anon gets
--    nothing.
grant usage on schema private to authenticated;
grant execute on function private.is_admin(), private.is_editor() to authenticated;

-- 2) Editor-managed content tables (registry in src/admin/registry.ts +
--    article relation tables written by saveArticleRelations).
--    SELECT is re-granted so update/delete filters can read rows;
--    it is already granted by the base migrations (no-op if so).
grant select, insert, update, delete on
  public.sections,
  public.stats,
  public.cases,
  public.portfolio_items,
  public.sectors,
  public.media,
  public.capabilities,
  public.channels,
  public.pillars,
  public.process_steps,
  public.tool_groups,
  public.tools,
  public.documents,
  public.services,
  public.article_categories,
  public.articles,
  public.article_services,
  public.article_sectors,
  public.article_related,
  public.faqs
to authenticated;

-- 3) Admin-only tables (policies require private.is_admin()).
grant select, insert, update, delete on
  public.site_settings,
  public.redirects,
  public.admin_users
to authenticated;

-- 4) Contact inbox: admins read + update status. No delete (the admin
--    code refuses it too) and no extra insert grant beyond the public
--    submission policy/grant that already exists.
grant select, update on public.contact_submissions to authenticated;

-- 5) Pricing/budget tables arrive with the review-fixes migration,
--    which already grants these writes. Re-assert them only if the
--    tables exist, so this file also works before that migration runs
--    (a plain GRANT on a missing table would abort the whole script).
do $$
declare
  t text;
begin
  foreach t in array array['pricing_plans', 'pricing_faqs', 'budget_options', 'budget_rules'] loop
    if to_regclass('public.' || t) is not null then
      execute format(
        'grant select, insert, update, delete on public.%I to authenticated', t);
    end if;
  end loop;
end $$;

commit;

-- Verify afterwards (optional, read-only):
--   select table_name, privilege_type
--   from information_schema.role_table_grants
--   where grantee = 'authenticated' and table_schema = 'public'
--   order by table_name, privilege_type;
-- And in the app: sign in at /auth, complete MFA, edit any row in
-- /admin — it should save instead of returning permission denied.
