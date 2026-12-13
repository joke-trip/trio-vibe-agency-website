create type public.admin_role as enum ('admin', 'editor');
create type public.publish_status as enum ('draft', 'review', 'published');

create table public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique,
  email text not null unique check (char_length(email) <= 255),
  role public.admin_role not null default 'editor',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.admin_users to authenticated;
grant all on public.admin_users to service_role;
alter table public.admin_users enable row level security;
create policy "Allowlisted users can read their own role" on public.admin_users for select to authenticated using (user_id = (select auth.uid()) or lower(email) = lower((select auth.jwt()) ->> 'email'));

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where active and role = 'admin' and (user_id = (select auth.uid()) or lower(email) = lower((select auth.jwt()) ->> 'email')))
$$;
create or replace function public.is_editor()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where active and (user_id = (select auth.uid()) or lower(email) = lower((select auth.jwt()) ->> 'email')))
$$;
revoke execute on function public.is_admin(), public.is_editor() from public, anon;
grant execute on function public.is_admin(), public.is_editor() to authenticated, service_role;
create policy "Admins manage the allowlist" on public.admin_users for all to authenticated using (public.is_admin()) with check (public.is_admin());

create or replace function public.update_updated_at_column() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

create table public.sectors (
  id uuid primary key default gen_random_uuid(), slug text not null unique,
  name_en text not null, name_ar text not null, intro_en text not null default '', intro_ar text not null default '',
  seo_title_en text not null default '', seo_title_ar text not null default '', seo_description_en text not null default '', seo_description_ar text not null default '',
  sort_order integer not null default 0, visible boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.sectors to anon, authenticated; grant all on public.sectors to service_role;
alter table public.sectors enable row level security;
create policy "Public reads visible sectors" on public.sectors for select to anon using (visible);
create policy "Editors manage sectors" on public.sectors for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.media (
  id uuid primary key default gen_random_uuid(), sector_id uuid references public.sectors(id) on delete set null,
  storage_path text not null unique, optimized_paths jsonb not null default '{}'::jsonb,
  alt_en text not null default '', alt_ar text not null default '', width integer not null, height integer not null,
  section text not null, sort_order integer not null default 0, visible boolean not null default true,
  focal_x numeric not null default 50 check (focal_x between 0 and 100), focal_y numeric not null default 50 check (focal_y between 0 and 100),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.media to anon, authenticated; grant all on public.media to service_role;
alter table public.media enable row level security;
create policy "Public reads visible media" on public.media for select to anon using (visible and (sector_id is null or exists (select 1 from public.sectors s where s.id = sector_id and s.visible)));
create policy "Editors manage media" on public.media for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.site_settings (
  key text primary key, value jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon, authenticated; grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Public reads site settings" on public.site_settings for select to anon using (true);
create policy "Admins manage site settings" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table public.sections (
  id uuid primary key default gen_random_uuid(), key text not null unique, media_id uuid references public.media(id) on delete set null,
  eyebrow_en text not null default '', eyebrow_ar text not null default '', headline_en text not null default '', headline_ar text not null default '',
  sub_en text not null default '', sub_ar text not null default '', body_en text not null default '', body_ar text not null default '',
  sort_order integer not null default 0, visible boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.sections to anon, authenticated; grant all on public.sections to service_role;
alter table public.sections enable row level security;
create policy "Public reads visible sections" on public.sections for select to anon using (visible);
create policy "Editors manage sections" on public.sections for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.stats (
  id uuid primary key default gen_random_uuid(), value numeric not null, prefix text not null default '', suffix text not null default '',
  label_en text not null, label_ar text not null, note_en text not null default '', note_ar text not null default '',
  sort_order integer not null default 0, visible boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.stats to anon, authenticated; grant all on public.stats to service_role;
alter table public.stats enable row level security;
create policy "Public reads visible stats" on public.stats for select to anon using (visible);
create policy "Editors manage stats" on public.stats for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.cases (
  id uuid primary key default gen_random_uuid(), slug text not null unique, media_id uuid references public.media(id) on delete set null,
  title_en text not null, title_ar text not null, category_en text not null, category_ar text not null,
  description_en text not null, description_ar text not null, metric_en text not null, metric_ar text not null,
  sort_order integer not null default 0, visible boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.cases to anon, authenticated; grant all on public.cases to service_role;
alter table public.cases enable row level security;
create policy "Public reads visible cases" on public.cases for select to anon using (visible);
create policy "Editors manage cases" on public.cases for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(), media_id uuid references public.media(id) on delete set null,
  category text not null check (category in ('Branding','Social Media','Video')),
  title_en text not null, title_ar text not null, description_en text not null, description_ar text not null,
  tags_en text not null default '', tags_ar text not null default '', sort_order integer not null default 0, visible boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.portfolio_items to anon, authenticated; grant all on public.portfolio_items to service_role;
alter table public.portfolio_items enable row level security;
create policy "Public reads visible portfolio" on public.portfolio_items for select to anon using (visible);
create policy "Editors manage portfolio" on public.portfolio_items for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.capabilities (
  id uuid primary key default gen_random_uuid(), discipline text not null check (discipline in ('Brand','Content','Performance')),
  title_en text not null, title_ar text not null, description_en text not null, description_ar text not null,
  sort_order integer not null default 0, visible boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.capabilities to anon, authenticated; grant all on public.capabilities to service_role;
alter table public.capabilities enable row level security;
create policy "Public reads visible capabilities" on public.capabilities for select to anon using (visible);
create policy "Editors manage capabilities" on public.capabilities for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.channels (
  id uuid primary key default gen_random_uuid(), title_en text not null, title_ar text not null, kind_en text not null, kind_ar text not null,
  description_en text not null, description_ar text not null, sort_order integer not null default 0, visible boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.channels to anon, authenticated; grant all on public.channels to service_role;
alter table public.channels enable row level security;
create policy "Public reads visible channels" on public.channels for select to anon using (visible);
create policy "Editors manage channels" on public.channels for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.pillars (
  id uuid primary key default gen_random_uuid(), title_en text not null, title_ar text not null, description_en text not null, description_ar text not null,
  sort_order integer not null default 0, visible boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.pillars to anon, authenticated; grant all on public.pillars to service_role;
alter table public.pillars enable row level security;
create policy "Public reads visible pillars" on public.pillars for select to anon using (visible);
create policy "Editors manage pillars" on public.pillars for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.process_steps (
  id uuid primary key default gen_random_uuid(), title_en text not null, title_ar text not null, description_en text not null, description_ar text not null,
  sort_order integer not null default 0, visible boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.process_steps to anon, authenticated; grant all on public.process_steps to service_role;
alter table public.process_steps enable row level security;
create policy "Public reads visible process steps" on public.process_steps for select to anon using (visible);
create policy "Editors manage process steps" on public.process_steps for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.founders (
  id uuid primary key default gen_random_uuid(), media_id uuid references public.media(id) on delete set null,
  name_en text not null, name_ar text not null, role_en text not null default 'Founder', role_ar text not null default 'مؤسس',
  bio_en text not null default '', bio_ar text not null default '', sort_order integer not null default 0, visible boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.founders to anon, authenticated; grant all on public.founders to service_role;
alter table public.founders enable row level security;
create policy "Public reads visible founders" on public.founders for select to anon using (visible);
create policy "Editors manage founders" on public.founders for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.tool_groups (
  id uuid primary key default gen_random_uuid(), title_en text not null, title_ar text not null, sort_order integer not null default 0, visible boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.tool_groups to anon, authenticated; grant all on public.tool_groups to service_role;
alter table public.tool_groups enable row level security;
create policy "Public reads visible tool groups" on public.tool_groups for select to anon using (visible);
create policy "Editors manage tool groups" on public.tool_groups for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.tools (
  id uuid primary key default gen_random_uuid(), group_id uuid not null references public.tool_groups(id) on delete cascade,
  title_en text not null, title_ar text not null, sort_order integer not null default 0, visible boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.tools to anon, authenticated; grant all on public.tools to service_role;
alter table public.tools enable row level security;
create policy "Public reads visible tools" on public.tools for select to anon using (visible and exists (select 1 from public.tool_groups g where g.id = group_id and g.visible));
create policy "Editors manage tools" on public.tools for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.documents (
  id uuid primary key default gen_random_uuid(), language text not null unique check (language in ('en','ar')),
  title_en text not null, title_ar text not null, description_en text not null default '', description_ar text not null default '',
  storage_path text not null unique, page_count integer not null check (page_count > 0), sort_order integer not null default 0, visible boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.documents to anon, authenticated; grant all on public.documents to service_role;
alter table public.documents enable row level security;
create policy "Public reads visible documents" on public.documents for select to anon using (visible);
create policy "Editors manage documents" on public.documents for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.services (
  id uuid primary key default gen_random_uuid(), slug text not null unique, discipline text not null check (discipline in ('Brand','Content','Performance')),
  title_en text not null, title_ar text not null, intro_en text not null default '', intro_ar text not null default '', body_en text not null default '', body_ar text not null default '',
  seo_title_en text not null default '', seo_title_ar text not null default '', seo_description_en text not null default '', seo_description_ar text not null default '',
  status public.publish_status not null default 'draft', sort_order integer not null default 0, visible boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.services to anon, authenticated; grant all on public.services to service_role;
alter table public.services enable row level security;
create policy "Public reads published services" on public.services for select to anon using (visible and status = 'published');
create policy "Editors manage services" on public.services for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.article_categories (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title_en text not null, title_ar text not null,
  sort_order integer not null default 0, visible boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.article_categories to anon, authenticated; grant all on public.article_categories to service_role;
alter table public.article_categories enable row level security;
create policy "Public reads visible article categories" on public.article_categories for select to anon using (visible);
create policy "Editors manage article categories" on public.article_categories for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.articles (
  id uuid primary key default gen_random_uuid(), slug_en text not null unique, slug_ar text not null unique,
  title_en text not null default '', title_ar text not null default '', excerpt_en text not null default '', excerpt_ar text not null default '', body_en text not null default '', body_ar text not null default '',
  cover_media_id uuid references public.media(id) on delete set null, author_id uuid references public.founders(id) on delete set null,
  category_id uuid references public.article_categories(id) on delete set null, status public.publish_status not null default 'draft', featured boolean not null default false,
  published_at timestamptz, source_name text, source_url text, news_date date,
  seo_title_en text not null default '', seo_title_ar text not null default '', seo_description_en text not null default '', seo_description_ar text not null default '',
  primary_keyword_en text not null default '', primary_keyword_ar text not null default '', search_intent_en text not null default '', search_intent_ar text not null default '',
  sort_order integer not null default 0, visible boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (source_url is null or source_url ~ '^https://')
);
grant select on public.articles to anon, authenticated; grant all on public.articles to service_role;
alter table public.articles enable row level security;
create policy "Public reads published articles" on public.articles for select to anon using (visible and status = 'published' and published_at is not null and published_at <= now());
create policy "Editors manage articles" on public.articles for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.article_services (article_id uuid not null references public.articles(id) on delete cascade, service_id uuid not null references public.services(id) on delete cascade, primary key(article_id,service_id));
grant select on public.article_services to anon, authenticated; grant all on public.article_services to service_role;
alter table public.article_services enable row level security;
create policy "Public reads published article service links" on public.article_services for select to anon using (exists(select 1 from public.articles a where a.id=article_id and a.status='published' and a.visible and a.published_at<=now()) and exists(select 1 from public.services s where s.id=service_id and s.status='published' and s.visible));
create policy "Editors manage article service links" on public.article_services for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.article_sectors (article_id uuid not null references public.articles(id) on delete cascade, sector_id uuid not null references public.sectors(id) on delete cascade, primary key(article_id,sector_id));
grant select on public.article_sectors to anon, authenticated; grant all on public.article_sectors to service_role;
alter table public.article_sectors enable row level security;
create policy "Public reads published article sector links" on public.article_sectors for select to anon using (exists(select 1 from public.articles a where a.id=article_id and a.status='published' and a.visible and a.published_at<=now()) and exists(select 1 from public.sectors s where s.id=sector_id and s.visible));
create policy "Editors manage article sector links" on public.article_sectors for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.article_related (article_id uuid not null references public.articles(id) on delete cascade, related_article_id uuid not null references public.articles(id) on delete cascade, primary key(article_id,related_article_id), check(article_id<>related_article_id));
grant select on public.article_related to anon, authenticated; grant all on public.article_related to service_role;
alter table public.article_related enable row level security;
create policy "Public reads published related articles" on public.article_related for select to anon using (exists(select 1 from public.articles a where a.id=article_id and a.status='published' and a.visible and a.published_at<=now()) and exists(select 1 from public.articles r where r.id=related_article_id and r.status='published' and r.visible and r.published_at<=now()));
create policy "Editors manage related articles" on public.article_related for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.faqs (
  id uuid primary key default gen_random_uuid(), service_id uuid references public.services(id) on delete cascade, sector_id uuid references public.sectors(id) on delete cascade, page_key text,
  question_en text not null, question_ar text not null, answer_en text not null, answer_ar text not null, sort_order integer not null default 0, visible boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.faqs to anon, authenticated; grant all on public.faqs to service_role;
alter table public.faqs enable row level security;
create policy "Public reads visible FAQs" on public.faqs for select to anon using (visible and (service_id is null or exists(select 1 from public.services s where s.id=service_id and s.status='published' and s.visible)) and (sector_id is null or exists(select 1 from public.sectors s where s.id=sector_id and s.visible)));
create policy "Editors manage FAQs" on public.faqs for all to authenticated using (public.is_editor()) with check (public.is_editor());

create table public.redirects (
  id uuid primary key default gen_random_uuid(), old_path text not null unique, new_path text not null, status_code integer not null default 301 check(status_code in (301,302,307,308)),
  visible boolean not null default true, sort_order integer not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.redirects to anon, authenticated; grant all on public.redirects to service_role;
alter table public.redirects enable row level security;
create policy "Public reads active redirects" on public.redirects for select to anon using (visible);
create policy "Admins manage redirects" on public.redirects for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(), name text not null check(char_length(name) between 2 and 100), brand text not null check(char_length(brand) between 2 and 120),
  market text not null check(char_length(market) between 2 and 80), service_needed text not null check(char_length(service_needed) between 2 and 120),
  budget_range text not null check(char_length(budget_range) between 1 and 80), message text not null check(char_length(message) between 10 and 2000),
  status text not null default 'unread' check(status in ('unread','read')), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant insert on public.contact_submissions to anon, authenticated; grant select, update on public.contact_submissions to authenticated; grant all on public.contact_submissions to service_role;
alter table public.contact_submissions enable row level security;
create policy "Public can submit a validated brief" on public.contact_submissions for insert to anon, authenticated with check (char_length(name)<=100 and char_length(brand)<=120 and char_length(message)<=2000);
create policy "Admins read the contact inbox" on public.contact_submissions for select to authenticated using (public.is_admin());
create policy "Admins update the contact inbox" on public.contact_submissions for update to authenticated using (public.is_admin()) with check (public.is_admin());

create table public.contact_rate_limits (
  key_hash text primary key, window_started_at timestamptz not null default now(), attempts integer not null default 0, updated_at timestamptz not null default now()
);
grant all on public.contact_rate_limits to service_role;
alter table public.contact_rate_limits enable row level security;

create or replace function public.consume_contact_rate_limit(p_key text, p_limit integer default 5)
returns boolean language plpgsql security definer set search_path = public as $$
declare current_attempts integer;
begin
  insert into public.contact_rate_limits(key_hash,attempts) values (p_key,1)
  on conflict(key_hash) do update set attempts = case when public.contact_rate_limits.window_started_at < now()-interval '1 hour' then 1 else public.contact_rate_limits.attempts+1 end,
    window_started_at = case when public.contact_rate_limits.window_started_at < now()-interval '1 hour' then now() else public.contact_rate_limits.window_started_at end, updated_at=now()
  returning attempts into current_attempts;
  return current_attempts <= greatest(1,least(p_limit,10));
end $$;
revoke execute on function public.consume_contact_rate_limit(text,integer) from public, anon, authenticated;
grant execute on function public.consume_contact_rate_limit(text,integer) to service_role;

create or replace function public.enforce_publishing_role() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'published' and (tg_op='INSERT' or old.status is distinct from new.status) and (select auth.uid()) is not null and not public.is_admin() then
    raise exception 'Only admins can publish';
  end if;
  return new;
end $$;
create trigger articles_publish_guard before insert or update on public.articles for each row execute function public.enforce_publishing_role();
create trigger services_publish_guard before insert or update on public.services for each row execute function public.enforce_publishing_role();

do $$ declare t text; begin
  foreach t in array array['admin_users','sectors','media','site_settings','sections','stats','cases','portfolio_items','capabilities','channels','pillars','process_steps','founders','tool_groups','tools','documents','services','article_categories','articles','faqs','redirects','contact_submissions'] loop
    execute format('create trigger %I_updated_at before update on public.%I for each row execute function public.update_updated_at_column()',t,t);
  end loop;
end $$;

create index media_sector_order_idx on public.media(sector_id,sort_order) where visible;
create index portfolio_category_order_idx on public.portfolio_items(category,sort_order) where visible;
create index articles_public_idx on public.articles(status,published_at desc) where visible;
create index articles_category_idx on public.articles(category_id,published_at desc);
create index services_public_idx on public.services(status,slug) where visible;
create index admin_users_user_id_idx on public.admin_users(user_id);

create policy "Editors read media storage" on storage.objects for select to authenticated using (bucket_id in ('media','documents') and public.is_editor());
create policy "Editors upload media storage" on storage.objects for insert to authenticated with check (bucket_id in ('media','documents') and public.is_editor());
create policy "Editors update media storage" on storage.objects for update to authenticated using (bucket_id in ('media','documents') and public.is_editor()) with check (bucket_id in ('media','documents') and public.is_editor());
create policy "Editors delete media storage" on storage.objects for delete to authenticated using (bucket_id in ('media','documents') and public.is_editor());