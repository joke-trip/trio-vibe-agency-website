-- STATUS 2026-12-17: ENCODED in supabase/migrations/202612170001_backend_atomicity_pricing_redirects.sql
-- (written, live application unverified). Do not apply this manual copy
-- separately once that migration is the path. See docs/DB-AND-ASSETS.md.
-- Master-audit pricing detail columns. Apply via Lovable/Supabase after
-- owner confirms package quantities; code already reads these when present
-- and admin save retries without them until this runs. No counts seeded:
-- quantities stay fixed in each written proposal by scope.
alter table public.pricing_plans add column if not exists deliverables_en text[] not null default '{}';
alter table public.pricing_plans add column if not exists deliverables_ar text[] not null default '{}';
alter table public.pricing_plans add column if not exists excluded_en text;
alter table public.pricing_plans add column if not exists excluded_ar text;
alter table public.pricing_plans add column if not exists duration_en text;
alter table public.pricing_plans add column if not exists duration_ar text;
