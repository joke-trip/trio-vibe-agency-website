-- Scoped review fixes approved by owner: schema and permissions only.
-- No storage changes, content updates, or seeds.
alter table public.contact_submissions add column if not exists email text;
alter table public.contact_submissions add column if not exists phone text;
alter table public.contact_submissions add column if not exists budget_selections jsonb;
alter table public.contact_submissions add column if not exists recommended_plan text;
alter table public.contact_submissions add column if not exists utm_source text;
alter table public.documents add column if not exists file_size text;

create table if not exists public.pricing_plans (
 id uuid primary key default gen_random_uuid(), slug text unique not null,
 name_en text not null, name_ar text not null, promise_en text, promise_ar text,
 who_en text, who_ar text, features_en text[] not null default '{}', features_ar text[] not null default '{}',
 price_from numeric, billing_period text check (billing_period in ('monthly','one-time')),
 currency_by_market jsonb not null default '{"EG":"EGP","SA":"SAR","AE":"AED"}'::jsonb,
 most_chosen boolean not null default false, visible boolean not null default true,
 sort_order int not null default 0,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now());
grant select on public.pricing_plans to anon, authenticated;
grant insert, update, delete on public.pricing_plans to authenticated;
grant all on public.pricing_plans to service_role;
alter table public.pricing_plans enable row level security;
create policy pricing_plans_public_read on public.pricing_plans for select to anon using (visible);
create policy pricing_plans_editor_read on public.pricing_plans for select to authenticated using (visible or private.is_editor());
create policy pricing_plans_editor_write on public.pricing_plans for insert to authenticated with check (private.is_editor());
create policy pricing_plans_editor_update on public.pricing_plans for update to authenticated using (private.is_editor()) with check (private.is_editor());
create policy pricing_plans_editor_delete on public.pricing_plans for delete to authenticated using (private.is_editor());

create table if not exists public.pricing_faqs (
 id uuid primary key default gen_random_uuid(), question_en text, question_ar text,
 answer_en text, answer_ar text, visible boolean not null default true, sort_order int not null default 0,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now());
grant select on public.pricing_faqs to anon, authenticated;
grant insert, update, delete on public.pricing_faqs to authenticated;
grant all on public.pricing_faqs to service_role;
alter table public.pricing_faqs enable row level security;
create policy pricing_faqs_public_read on public.pricing_faqs for select to anon using (visible);
create policy pricing_faqs_editor_read on public.pricing_faqs for select to authenticated using (visible or private.is_editor());
create policy pricing_faqs_editor_write on public.pricing_faqs for insert to authenticated with check (private.is_editor());
create policy pricing_faqs_editor_update on public.pricing_faqs for update to authenticated using (private.is_editor()) with check (private.is_editor());
create policy pricing_faqs_editor_delete on public.pricing_faqs for delete to authenticated using (private.is_editor());

create table if not exists public.budget_options (
 id uuid primary key default gen_random_uuid(), step text not null, value text not null,
 label_en text, label_ar text, market text, currency text, min_amount numeric, max_amount numeric,
 visible boolean not null default true, sort_order int not null default 0,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(step, value, market));
grant select on public.budget_options to anon, authenticated;
grant insert, update, delete on public.budget_options to authenticated;
grant all on public.budget_options to service_role;
alter table public.budget_options enable row level security;
create policy budget_options_public_read on public.budget_options for select to anon using (visible);
create policy budget_options_editor_read on public.budget_options for select to authenticated using (visible or private.is_editor());
create policy budget_options_editor_write on public.budget_options for insert to authenticated with check (private.is_editor());
create policy budget_options_editor_update on public.budget_options for update to authenticated using (private.is_editor()) with check (private.is_editor());
create policy budget_options_editor_delete on public.budget_options for delete to authenticated using (private.is_editor());

create table if not exists public.budget_rules (
 id uuid primary key default gen_random_uuid(), service text, market text, scope text,
 budget_value text, plan_slug text references public.pricing_plans(slug),
 visible boolean not null default true, sort_order int not null default 0,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now());
grant select on public.budget_rules to anon, authenticated;
grant insert, update, delete on public.budget_rules to authenticated;
grant all on public.budget_rules to service_role;
alter table public.budget_rules enable row level security;
create policy budget_rules_public_read on public.budget_rules for select to anon using (visible);
create policy budget_rules_editor_read on public.budget_rules for select to authenticated using (visible or private.is_editor());
create policy budget_rules_editor_write on public.budget_rules for insert to authenticated with check (private.is_editor());
create policy budget_rules_editor_update on public.budget_rules for update to authenticated using (private.is_editor()) with check (private.is_editor());
create policy budget_rules_editor_delete on public.budget_rules for delete to authenticated using (private.is_editor());
create index if not exists budget_rules_plan_slug_idx on public.budget_rules(plan_slug);

create trigger pricing_plans_updated_at before update on public.pricing_plans for each row execute function public.update_updated_at_column();
create trigger pricing_faqs_updated_at before update on public.pricing_faqs for each row execute function public.update_updated_at_column();
create trigger budget_options_updated_at before update on public.budget_options for each row execute function public.update_updated_at_column();
create trigger budget_rules_updated_at before update on public.budget_rules for each row execute function public.update_updated_at_column();