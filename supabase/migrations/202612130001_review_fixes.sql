-- Review fixes: public media/documents buckets, contact reply fields,
-- pricing/budget tables, Arabic data fixes, 12 capability services.
--
-- APPLY ORDER: despite the 202612130001 filename, run this AFTER the base
-- migrations 20261213010009 .. 20261213011942 (it references
-- contact_submissions, services, sectors, channels and private.is_editor()).
-- Every statement is idempotent, so re-running it is safe.
-- Prices stay empty (price_from null = "Request a quote"); never invent prices.

-- 1) Storage buckets: public-read for stable image/PDF URLs.
insert into storage.buckets (id, name, public) values
  ('media', 'media', true),
  ('documents', 'documents', true)
on conflict (id) do update set public = true;

-- Public read of objects in those buckets; writes stay editor+MFA only
-- (private.is_editor() requires aal2 and an active allowlist row).
drop policy if exists "Public reads media and documents" on storage.objects;
create policy "Public reads media and documents" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('media', 'documents'));
drop policy if exists "Editors upload media storage" on storage.objects;
create policy "Editors upload media storage" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('media', 'documents') and private.is_editor());
drop policy if exists "Editors update media storage" on storage.objects;
create policy "Editors update media storage" on storage.objects
  for update to authenticated
  using (bucket_id in ('media', 'documents') and private.is_editor())
  with check (bucket_id in ('media', 'documents') and private.is_editor());
drop policy if exists "Editors delete media storage" on storage.objects;
create policy "Editors delete media storage" on storage.objects
  for delete to authenticated
  using (bucket_id in ('media', 'documents') and private.is_editor());

-- 2) Contact reply + budget attribution fields; documents file_size
--    (admin replaceDocument writes it).
alter table public.contact_submissions add column if not exists email text;
alter table public.contact_submissions add column if not exists phone text;
alter table public.contact_submissions add column if not exists budget_selections jsonb;
alter table public.contact_submissions add column if not exists recommended_plan text;
alter table public.contact_submissions add column if not exists utm_source text;
alter table public.documents add column if not exists file_size text;

-- 3) Pricing / budget tables.
create table if not exists public.pricing_plans (
  id uuid primary key default gen_random_uuid(), slug text unique not null,
  name_en text not null, name_ar text not null, promise_en text, promise_ar text,
  who_en text, who_ar text, features_en text[] not null default '{}', features_ar text[] not null default '{}',
  price_from numeric, billing_period text check (billing_period in ('monthly','one-time')),
  currency_by_market jsonb not null default '{"EG":"EGP","SA":"SAR","AE":"AED"}'::jsonb,
  most_chosen boolean not null default false, visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.pricing_faqs (
  id uuid primary key default gen_random_uuid(), question_en text, question_ar text,
  answer_en text, answer_ar text, visible boolean not null default true, sort_order int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.budget_options (
  id uuid primary key default gen_random_uuid(), step text not null, value text not null,
  label_en text, label_ar text, market text, currency text, min_amount numeric, max_amount numeric,
  visible boolean not null default true, sort_order int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(step, value, market));
create table if not exists public.budget_rules (
  id uuid primary key default gen_random_uuid(), service text, market text, scope text,
  budget_value text, plan_slug text references public.pricing_plans(slug),
  visible boolean not null default true, sort_order int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
-- Columns added after an earlier draft of this file may be missing:
alter table public.budget_rules add column if not exists visible boolean not null default true;
alter table public.pricing_faqs add column if not exists created_at timestamptz not null default now();
alter table public.pricing_faqs add column if not exists updated_at timestamptz not null default now();
alter table public.budget_options add column if not exists created_at timestamptz not null default now();
alter table public.budget_options add column if not exists updated_at timestamptz not null default now();
alter table public.budget_rules add column if not exists created_at timestamptz not null default now();
alter table public.budget_rules add column if not exists updated_at timestamptz not null default now();

-- RLS deny-by-default: only the policies below grant anything.
-- Public reads visible rows; writes require editor/admin allowlist + MFA (aal2).
alter table public.pricing_plans enable row level security;
alter table public.pricing_faqs enable row level security;
alter table public.budget_options enable row level security;
alter table public.budget_rules enable row level security;
grant select on public.pricing_plans, public.pricing_faqs, public.budget_options, public.budget_rules to anon, authenticated;
grant insert, update, delete on public.pricing_plans, public.pricing_faqs, public.budget_options, public.budget_rules to authenticated;
grant all on public.pricing_plans, public.pricing_faqs, public.budget_options, public.budget_rules to service_role;

drop policy if exists pricing_plans_public_read on public.pricing_plans;
create policy pricing_plans_public_read on public.pricing_plans for select to anon using (visible);
drop policy if exists pricing_plans_editor_read on public.pricing_plans;
create policy pricing_plans_editor_read on public.pricing_plans for select to authenticated using (visible or private.is_editor());
drop policy if exists pricing_plans_editor_write on public.pricing_plans;
create policy pricing_plans_editor_write on public.pricing_plans for insert to authenticated with check (private.is_editor());
drop policy if exists pricing_plans_editor_update on public.pricing_plans;
create policy pricing_plans_editor_update on public.pricing_plans for update to authenticated using (private.is_editor()) with check (private.is_editor());
drop policy if exists pricing_plans_editor_delete on public.pricing_plans;
create policy pricing_plans_editor_delete on public.pricing_plans for delete to authenticated using (private.is_editor());

drop policy if exists pricing_faqs_public_read on public.pricing_faqs;
create policy pricing_faqs_public_read on public.pricing_faqs for select to anon using (visible);
drop policy if exists pricing_faqs_editor_read on public.pricing_faqs;
create policy pricing_faqs_editor_read on public.pricing_faqs for select to authenticated using (visible or private.is_editor());
drop policy if exists pricing_faqs_editor_write on public.pricing_faqs;
create policy pricing_faqs_editor_write on public.pricing_faqs for insert to authenticated with check (private.is_editor());
drop policy if exists pricing_faqs_editor_update on public.pricing_faqs;
create policy pricing_faqs_editor_update on public.pricing_faqs for update to authenticated using (private.is_editor()) with check (private.is_editor());
drop policy if exists pricing_faqs_editor_delete on public.pricing_faqs;
create policy pricing_faqs_editor_delete on public.pricing_faqs for delete to authenticated using (private.is_editor());

drop policy if exists budget_options_public_read on public.budget_options;
create policy budget_options_public_read on public.budget_options for select to anon using (visible);
drop policy if exists budget_options_editor_read on public.budget_options;
create policy budget_options_editor_read on public.budget_options for select to authenticated using (visible or private.is_editor());
drop policy if exists budget_options_editor_write on public.budget_options;
create policy budget_options_editor_write on public.budget_options for insert to authenticated with check (private.is_editor());
drop policy if exists budget_options_editor_update on public.budget_options;
create policy budget_options_editor_update on public.budget_options for update to authenticated using (private.is_editor()) with check (private.is_editor());
drop policy if exists budget_options_editor_delete on public.budget_options;
create policy budget_options_editor_delete on public.budget_options for delete to authenticated using (private.is_editor());

drop policy if exists budget_rules_public_read on public.budget_rules;
create policy budget_rules_public_read on public.budget_rules for select to anon using (visible);
drop policy if exists budget_rules_editor_read on public.budget_rules;
create policy budget_rules_editor_read on public.budget_rules for select to authenticated using (visible or private.is_editor());
drop policy if exists budget_rules_editor_write on public.budget_rules;
create policy budget_rules_editor_write on public.budget_rules for insert to authenticated with check (private.is_editor());
drop policy if exists budget_rules_editor_update on public.budget_rules;
create policy budget_rules_editor_update on public.budget_rules for update to authenticated using (private.is_editor()) with check (private.is_editor());
drop policy if exists budget_rules_editor_delete on public.budget_rules;
create policy budget_rules_editor_delete on public.budget_rules for delete to authenticated using (private.is_editor());

-- 4) Seed 3 pricing plans with EMPTY prices (price_from/billing_period null).
insert into public.pricing_plans (slug,name_en,name_ar,promise_en,promise_ar,who_en,who_ar,features_en,features_ar,most_chosen,sort_order) values
('launch','Launch','الانطلاق','Start with a clear identity or starter content system.','ابدأ بهوية واضحة أو نظام محتوى تأسيسي.','New brands getting started.','علامات جديدة في البداية.',array['Brand identity basics or starter content','Audit and direction'],array['أساسيات هوية أو محتوى تأسيسي','تدقيق واتجاه'],false,1),
('growth','Growth','النمو','Monthly content plus performance campaigns.','محتوى شهري مع حملات أداء.','Brands ready to grow consistently.','علامات جاهزة لنمو ثابت.',array['Monthly content system','Social management','Performance campaigns'],array['نظام محتوى شهري','إدارة سوشيال ميديا','حملات أداء'],true,2),
('partner','Partner','الشريك','Identity, content and media buying as one system.','الهوية والمحتوى والميديا باينج كنظام واحد.','Brands that want one growth partner.','علامات تريد شريك نمو واحدًا.',array['Identity + content + media buying','Priority support'],array['هوية + محتوى + ميديا باينج','دعم أولوية'],false,3)
on conflict (slug) do nothing;

-- 5) Arabic data fixes for live rows (sectors + Organic channel kind).
update public.sectors set seo_title_ar = 'أعمال التجميل — Trio Vibe' where slug = 'beauty-aesthetics';
update public.sectors set name_ar = 'القطاع الطبي والعيادات', seo_title_ar = 'أعمال القطاع الطبي والعيادات — Trio Vibe' where slug = 'medical-clinics';
update public.sectors set seo_title_ar = 'أعمال المنتجات والتجارة الإلكترونية — Trio Vibe' where slug = 'products-ecommerce';
update public.sectors set seo_title_ar = 'أعمال السيارات — Trio Vibe' where slug = 'automotive';
update public.sectors set seo_title_ar = 'أعمال الوكالات وخدمات الأعمال — Trio Vibe' where slug = 'agency-b2b';
update public.sectors set seo_title_ar = 'أعمال إدارة الأعمال — Trio Vibe' where slug = 'business-management';
update public.channels set kind_ar = 'عضوي' where title_en = 'Instagram' and kind_en = 'Organic';
update public.channels set kind_ar = 'عضوي + مدفوع' where title_en = 'TikTok' and kind_en = 'Organic + Paid';

-- 6) 12 capability services, published. Titles/intros are copied verbatim
--    from the capabilities in db/seed.sql — no new content invented.
--    Existing rows (e.g. only the 3 disciplines live) are completed/enabled.
insert into public.services (slug,discipline,title_en,title_ar,intro_en,intro_ar,status,visible,sort_order) values
('logo-design','Brand','Logo Design','تصميم الشعارات','Marks built to survive scale — from a storefront sign down to a 32px avatar.','شعارات تحافظ على وضوحها من لافتة المتجر حتى صورة 32 بكسل.','published',true,11),
('brand-identity','Brand','Brand Identity','الهوية البصرية','Type, colour, layout and rules that make every asset recognisably yours.','خطوط وألوان وتخطيط وقواعد تجعل كل أصل مميزًا لعلامتك.','published',true,12),
('branding-strategy','Brand','Branding Strategy','استراتيجية العلامة','Positioning, tone and message architecture defined before a single pixel moves.','التموضع والنبرة وبنية الرسائل تُحدد قبل تحريك أي بكسل.','published',true,13),
('social-media-design','Content','Social Media Design','تصميم السوشيال ميديا','Feed systems designed as a set, not as one-off posts that drift apart.','أنظمة فيد مصممة كمجموعة، لا منشورات منفصلة متباعدة.','published',true,11),
('social-media-management','Content','Social Media Management','إدارة السوشيال ميديا','Planning, publishing and community rhythm kept consistent month over month.','تخطيط ونشر وإيقاع مجتمع ثابت شهرًا بعد شهر.','published',true,12),
('content-creation','Content','Content Creation','صناعة المحتوى','Copy, art direction and production shaped around what the platform rewards.','كتابة وإخراج فني وإنتاج مبني على ما تكافئه المنصة.','published',true,13),
('video-editing','Content','Video Editing','مونتاج الفيديو','Pacing, sound and grade that hold attention past the first three seconds.','إيقاع وصوت وتلوين يحافظ على الانتباه بعد أول ثلاث ثوانٍ.','published',true,14),
('reels-short-form','Content','Reels / Short-form','ريلز / فيديو قصير','Vertical formats written for the hook and cut for the retention curve.','صيغ رأسية مكتوبة للهوك وممنتجة وفق منحنى الاحتفاظ.','published',true,15),
('paid-advertising','Performance','Paid Advertising','الإعلانات المدفوعة','Campaign structures, audiences and creative testing tied to profit, not vanity reach.','بنية حملات وجماهير واختبار كريتيف مرتبطة بالربح لا بالوصول الشكلي.','published',true,11),
('media-buying','Performance','Media Buying','ميديا باينج','Budget allocation and bidding decisions managed against tracked return.','توزيع ميزانية وقرارات مزايدة تُدار وفق عائد متتبع.','published',true,12),
('creative-strategy','Performance','Creative Strategy','استراتيجية الكريتيف','Angles, offers and hooks derived from data instead of guesswork.','زوايا وعروض وهوكات مستمدة من البيانات لا من التخمين.','published',true,13),
('marketing-strategy','Performance','Marketing Strategy','استراتيجية التسويق','The full picture: audience, funnel, channel mix and what to fix first.','الصورة الكاملة: الجمهور والقمع ومزيج القنوات وما يجب إصلاحه أولًا.','published',true,14)
on conflict (slug) do update set
  discipline = excluded.discipline, title_en = excluded.title_en, title_ar = excluded.title_ar,
  intro_en = excluded.intro_en, intro_ar = excluded.intro_ar,
  status = 'published', visible = true, sort_order = excluded.sort_order;
