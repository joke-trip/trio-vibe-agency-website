-- media.brand_* grouping overrides (was db/brand-groups-columns.sql,
-- manual-only). Without these columns every public media query selecting
-- brand_slug errored and retried with base columns, doubling PostgREST
-- requests/egress. Idempotent.
alter table public.media add column if not exists brand_slug text;
alter table public.media add column if not exists brand_name_en text;
alter table public.media add column if not exists brand_name_ar text;
alter table public.media add column if not exists brand_logo_crop text;
create index if not exists media_brand_slug_idx on public.media (brand_slug);
