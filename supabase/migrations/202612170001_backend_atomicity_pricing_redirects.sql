-- Backend alignment 2026-12-17 (idempotent, safe to re-run; NOT
-- applied to live by this change set — apply via the normal
-- migration path and verify with the read-only checks at the end).
--
-- Closes three drifts the 2026-12-17 comprehensive review confirmed:
--  1) pricing_plans detail columns existed only in
--     db/master-audit-pricing-columns.sql (manual-only), so a rebuild
--     from migrations differed from live and every pricing read/admin
--     save paid a failed-query retry until they landed.
--  2) short-URL redirect rows existed only in db/short-url-redirects.sql
--     and db/live-state-drift-2026-12-15.sql. The code copy
--     (src/lib/short-redirects.ts) is what actually serves them; these
--     rows make a rebuilt database match. Insert-missing only: an
--     admin-edited row is never overwritten by re-running this file.
--  3) Admin article relations and row reordering were multi-request
--     delete/insert and batched updates: a mid-operation failure left
--     an article stripped of relations or a half-applied order. The
--     two RPCs below do each operation in one transaction.
--
-- RPC security: SECURITY INVOKER (the default) with a fixed empty
-- search_path and fully-qualified names, so the caller's RLS policies
-- decide every row exactly as the direct table writes did (editors,
-- aal2 via private.is_editor()/is_admin()). Execute is revoked from
-- public/anon and granted to authenticated only; anon can never call
-- them through the Data API. The reorder table name is whitelisted
-- (the registry's sortable tables) before any dynamic SQL.
begin;

-- 1) Pricing detail columns (same definitions as the manual file).
alter table public.pricing_plans add column if not exists deliverables_en text[] not null default '{}';
alter table public.pricing_plans add column if not exists deliverables_ar text[] not null default '{}';
alter table public.pricing_plans add column if not exists excluded_en text;
alter table public.pricing_plans add column if not exists excluded_ar text;
alter table public.pricing_plans add column if not exists duration_en text;
alter table public.pricing_plans add column if not exists duration_ar text;

-- 2) Short-URL redirects (mirrors src/lib/short-redirects.ts).
insert into public.redirects (old_path, new_path, status_code, sort_order, visible) values
  ('/about', '/en/about', 301, 10, true),
  ('/contact', '/en/contact', 301, 11, true),
  ('/insights', '/en/insights', 301, 12, true),
  ('/pricing', '/en/pricing', 301, 13, true),
  ('/privacy', '/en/privacy', 301, 14, true),
  ('/services', '/en/services', 301, 15, true),
  ('/terms', '/en/terms', 301, 16, true),
  ('/work', '/en/work', 301, 17, true),
  ('/ar/marketing-agency-egypt', '/ar/markets/egypt', 301, 20, true),
  ('/en/marketing-agency-egypt', '/en/markets/egypt', 301, 21, true),
  ('/ar/marketing-agency-saudi-arabia', '/ar/markets/saudi-arabia', 301, 22, true),
  ('/en/marketing-agency-saudi-arabia', '/en/markets/saudi-arabia', 301, 23, true),
  ('/ar/marketing-agency-uae', '/ar/markets/uae', 301, 24, true),
  ('/en/marketing-agency-uae', '/en/markets/uae', 301, 25, true),
  ('/ar/insights/marketing-strategy', '/ar/insights/category/e-marketing-tips', 301, 26, true),
  ('/en/insights/marketing-strategy', '/en/insights/category/e-marketing-tips', 301, 27, true),
  ('/insights/marketing-strategy', '/ar/insights/category/e-marketing-tips', 301, 28, true)
on conflict (old_path) do nothing;

-- 3a) Atomic article relations: all three sets replace in one
-- transaction or none of them change.
create or replace function public.admin_save_article_relations(
  p_article_id uuid,
  p_service_ids uuid[],
  p_sector_ids uuid[],
  p_related_ids uuid[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if coalesce(array_length(p_service_ids, 1), 0) > 20
     or coalesce(array_length(p_sector_ids, 1), 0) > 20
     or coalesce(array_length(p_related_ids, 1), 0) > 20 then
    raise exception 'too many relations';
  end if;
  if not exists (select 1 from public.articles where id = p_article_id) then
    raise exception 'article not found';
  end if;

  delete from public.article_services where article_id = p_article_id;
  insert into public.article_services (article_id, service_id)
    select p_article_id, id from unnest(coalesce(p_service_ids, '{}'::uuid[])) as id
    on conflict do nothing;

  delete from public.article_sectors where article_id = p_article_id;
  insert into public.article_sectors (article_id, sector_id)
    select p_article_id, id from unnest(coalesce(p_sector_ids, '{}'::uuid[])) as id
    on conflict do nothing;

  delete from public.article_related where article_id = p_article_id;
  insert into public.article_related (article_id, related_article_id)
    select p_article_id, id from unnest(coalesce(p_related_ids, '{}'::uuid[])) as id
    where id <> p_article_id
    on conflict do nothing;
end;
$$;
revoke execute on function public.admin_save_article_relations(uuid, uuid[], uuid[], uuid[]) from public, anon;
grant execute on function public.admin_save_article_relations(uuid, uuid[], uuid[], uuid[]) to authenticated;

-- 3b) Atomic reorder: one UPDATE over the id list; a missing or
-- RLS-hidden id aborts the whole reorder instead of half-applying it.
create or replace function public.admin_reorder_rows(
  p_table text,
  p_ids uuid[]
)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  updated integer;
begin
  if p_table not in (
    'sections', 'stats', 'cases', 'portfolio_items', 'sectors',
    'capabilities', 'channels', 'pillars', 'process_steps',
    'tool_groups', 'tools', 'documents', 'services',
    'article_categories', 'faqs', 'redirects', 'media',
    'pricing_plans', 'pricing_faqs', 'budget_options', 'budget_rules'
  ) then
    raise exception 'table is not sortable: %', p_table;
  end if;
  if coalesce(array_length(p_ids, 1), 0) > 250 then
    raise exception 'too many rows';
  end if;
  if (select count(distinct id) from unnest(coalesce(p_ids, '{}'::uuid[])) as id)
     <> coalesce(array_length(p_ids, 1), 0) then
    raise exception 'duplicate ids';
  end if;

  execute format(
    'update public.%I as t set sort_order = v.ord
       from unnest($1) with ordinality as v(id, ord)
      where t.id = v.id',
    p_table
  ) using p_ids;
  get diagnostics updated = row_count;
  if updated <> coalesce(array_length(p_ids, 1), 0) then
    raise exception 'reorder matched % of % rows', updated, coalesce(array_length(p_ids, 1), 0);
  end if;
  return updated;
end;
$$;
revoke execute on function public.admin_reorder_rows(text, uuid[]) from public, anon;
grant execute on function public.admin_reorder_rows(text, uuid[]) to authenticated;

commit;

-- Verify afterwards (read-only):
--   select column_name from information_schema.columns
--    where table_schema = 'public' and table_name = 'pricing_plans'
--      and column_name in ('deliverables_en','deliverables_ar',
--        'excluded_en','excluded_ar','duration_en','duration_ar');
--   select count(*) from public.redirects where status_code = 301;
--   select proname, prosecdef from pg_proc p
--     join pg_namespace n on n.oid = p.pronamespace
--    where n.nspname = 'public'
--      and proname in ('admin_save_article_relations','admin_reorder_rows');
--     -> prosecdef = false (invoker; RLS decides)
--   select has_function_privilege('anon',
--     'public.admin_reorder_rows(text,uuid[])'::regprocedure, 'execute');
--     -> false
