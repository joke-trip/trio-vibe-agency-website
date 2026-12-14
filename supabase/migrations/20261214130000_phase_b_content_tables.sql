-- Phase B: content tables for testimonials, client logos and the work case pages.
--
-- Additive and idempotent. Nothing here alters or drops an existing table,
-- column or row. Safe to run more than once.
--
-- Reads are public (anon select, same pattern as the other content tables).
-- Writes are not granted to anon or authenticated: the admin saves these
-- tables through the server with the service role, after the same allowlist
-- and verified-second-factor check every other admin action uses. That keeps
-- this migration independent of which schema holds is_editor() today.

-- 1. Testimonials -----------------------------------------------------------

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  sort_order integer not null default 0,
  quote_en text not null,
  quote_ar text not null,
  name_en text not null,
  name_ar text not null,
  role_en text not null default '',
  role_ar text not null default '',
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists testimonials_sort_order_idx on public.testimonials (sort_order);

-- 2. Client logos -----------------------------------------------------------

create table if not exists public.client_logos (
  id uuid primary key default gen_random_uuid(),
  sort_order integer not null default 0,
  src text not null unique,
  name_en text not null,
  alt_en text not null default '',
  alt_ar text not null default '',
  w integer,
  h integer,
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists client_logos_sort_order_idx on public.client_logos (sort_order);

-- 3. Work cases -------------------------------------------------------------

create table if not exists public.work_cases (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  client text not null,
  kind text not null default 'scope' check (kind in ('scope', 'performance')),
  primary_service_area text,
  service_areas text[] not null default '{}',
  sector_en text not null default '',
  sector_ar text not null default '',
  market_en text not null default '',
  market_ar text not null default '',
  duration_en text not null default '',
  duration_ar text not null default '',
  services_en text not null default '',
  services_ar text not null default '',
  title_en text not null default '',
  title_ar text not null default '',
  summary_en text not null default '',
  summary_ar text not null default '',
  challenge_en text not null default '',
  challenge_ar text not null default '',
  strategy_en text not null default '',
  strategy_ar text not null default '',
  result_en text not null default '',
  result_ar text not null default '',
  objectives_en text[] not null default '{}',
  objectives_ar text[] not null default '{}',
  lesson_en text not null default '',
  lesson_ar text not null default '',
  evidence_en text not null default '',
  evidence_ar text not null default '',
  video text not null default '',
  image text not null default '',
  alt_en text not null default '',
  alt_ar text not null default '',
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.work_case_sections (
  id uuid primary key default gen_random_uuid(),
  case_slug text not null,
  lang text not null check (lang in ('en', 'ar')),
  sort_order integer not null default 0,
  title text not null default '',
  paras text[] not null default '{}',
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (case_slug, lang, sort_order)
);
create index if not exists work_case_sections_case_idx on public.work_case_sections (case_slug, lang, sort_order);

create table if not exists public.work_case_steps (
  id uuid primary key default gen_random_uuid(),
  case_slug text not null,
  lang text not null check (lang in ('en', 'ar')),
  sort_order integer not null default 0,
  title text not null default '',
  body text not null default '',
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (case_slug, lang, sort_order)
);
create index if not exists work_case_steps_case_idx on public.work_case_steps (case_slug, lang, sort_order);

create table if not exists public.work_case_gallery (
  id uuid primary key default gen_random_uuid(),
  case_slug text not null,
  sort_order integer not null default 0,
  src text not null,
  alt_en text not null default '',
  alt_ar text not null default '',
  caption_en text not null default '',
  caption_ar text not null default '',
  w integer,
  h integer,
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (case_slug, src)
);
create index if not exists work_case_gallery_case_idx on public.work_case_gallery (case_slug, sort_order);

create table if not exists public.work_case_metrics (
  id uuid primary key default gen_random_uuid(),
  case_slug text not null,
  sort_order integer not null default 0,
  value text not null default '',
  label_en text not null default '',
  label_ar text not null default '',
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (case_slug, sort_order)
);

-- 4. Grants and row level security -----------------------------------------

grant select on public.testimonials, public.client_logos, public.work_cases,
  public.work_case_sections, public.work_case_steps, public.work_case_gallery,
  public.work_case_metrics to anon, authenticated;
grant all on public.testimonials, public.client_logos, public.work_cases,
  public.work_case_sections, public.work_case_steps, public.work_case_gallery,
  public.work_case_metrics to service_role;

alter table public.testimonials enable row level security;
alter table public.client_logos enable row level security;
alter table public.work_cases enable row level security;
alter table public.work_case_sections enable row level security;
alter table public.work_case_steps enable row level security;
alter table public.work_case_gallery enable row level security;
alter table public.work_case_metrics enable row level security;

drop policy if exists "Public reads testimonials" on public.testimonials;
create policy "Public reads testimonials" on public.testimonials for select to anon, authenticated using (visible);

drop policy if exists "Public reads client logos" on public.client_logos;
create policy "Public reads client logos" on public.client_logos for select to anon, authenticated using (visible);

drop policy if exists "Public reads work cases" on public.work_cases;
create policy "Public reads work cases" on public.work_cases for select to anon, authenticated using (visible);

drop policy if exists "Public reads work case sections" on public.work_case_sections;
create policy "Public reads work case sections" on public.work_case_sections for select to anon, authenticated using (visible);

drop policy if exists "Public reads work case steps" on public.work_case_steps;
create policy "Public reads work case steps" on public.work_case_steps for select to anon, authenticated using (visible);

drop policy if exists "Public reads work case gallery" on public.work_case_gallery;
create policy "Public reads work case gallery" on public.work_case_gallery for select to anon, authenticated using (visible);

drop policy if exists "Public reads work case metrics" on public.work_case_metrics;
create policy "Public reads work case metrics" on public.work_case_metrics for select to anon, authenticated using (visible);

-- 5. updated_at triggers, only when the shared helper already exists ---------

do $$
declare
  t text;
begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'update_updated_at_column') then
    foreach t in array array['testimonials','client_logos','work_cases','work_case_sections','work_case_steps','work_case_gallery','work_case_metrics'] loop
      execute format('drop trigger if exists %I_updated_at on public.%I', t, t);
      execute format('create trigger %I_updated_at before update on public.%I for each row execute function public.update_updated_at_column()', t, t);
    end loop;
  end if;
end $$;
