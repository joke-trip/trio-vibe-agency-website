-- STATUS 2026-12-17: SUPERSEDED by supabase/migrations/202612160005_media_brand_columns.sql.
-- Kept for history; do not run on current live. See docs/DB-AND-ASSETS.md.
-- Company/logo grouping overrides for sector archive media.
-- Apply via Lovable/Supabase (project rule: do not edit supabase/migrations
-- by hand). Until applied, src/lib/brand-groups.ts provides the grouping
-- and the admin fields simply have no columns to save into yet.
alter table public.media add column if not exists brand_slug text;
alter table public.media add column if not exists brand_name_en text;
alter table public.media add column if not exists brand_name_ar text;
alter table public.media add column if not exists brand_logo_crop text;
create index if not exists media_brand_slug_idx on public.media (brand_slug);
