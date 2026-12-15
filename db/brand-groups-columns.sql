-- STATUS 2026-12-15: MANUAL-ONLY — media.brand_* columns exist in no migration.
-- A rebuild from migrations alone will NOT reproduce live until Lovable
-- encodes this as a migration. See docs/DB-AND-ASSETS.md.
-- Company/logo grouping overrides for sector archive media.
-- Apply via Lovable/Supabase (project rule: do not edit supabase/migrations
-- by hand). Until applied, src/lib/brand-groups.ts provides the grouping
-- and the admin fields simply have no columns to save into yet.
alter table public.media add column if not exists brand_slug text;
alter table public.media add column if not exists brand_name_en text;
alter table public.media add column if not exists brand_name_ar text;
alter table public.media add column if not exists brand_logo_crop text;
create index if not exists media_brand_slug_idx on public.media (brand_slug);
