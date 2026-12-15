-- Backend/security alignment 2026-12-16 (idempotent, safe to re-run).
--
-- Why: two security-critical fixes existed only as manual db/*.sql
-- files (contact-security-and-lead-source.sql, admin-grants.sql), so a
-- rebuild — or a live DB where the manual step was skipped — still
-- allowed direct anon inserts into contact_submissions (bypassing
-- Turnstile, honeypot and the server rate limit) and admin writes
-- failed with 42501. This migration encodes both, plus closing public
-- listing of the media storage bucket. It only revokes/adds columns/
-- grants behind existing RLS policies; no data is modified or dropped.
-- Supabase GitHub auto-apply will run this on merge to main.
begin;

-- 1) Contact submissions: server-only insert (service role after
--    Turnstile + rate limit + consent checks in contact.functions.ts).
revoke insert on public.contact_submissions from anon, authenticated;
drop policy if exists "Public can submit a validated brief" on public.contact_submissions;
grant all on public.contact_submissions to service_role;
grant select, update on public.contact_submissions to authenticated;

-- Structured lead attribution + consent columns (server length-caps).
alter table public.contact_submissions add column if not exists intent text;
alter table public.contact_submissions add column if not exists utm_medium text;
alter table public.contact_submissions add column if not exists utm_campaign text;
alter table public.contact_submissions add column if not exists utm_term text;
alter table public.contact_submissions add column if not exists utm_content text;
alter table public.contact_submissions add column if not exists gclid text;
alter table public.contact_submissions add column if not exists fbclid text;
alter table public.contact_submissions add column if not exists referrer text;
alter table public.contact_submissions add column if not exists landing_page text;
alter table public.contact_submissions add column if not exists event_id text;
alter table public.contact_submissions add column if not exists consent_at timestamptz;
alter table public.contact_submissions add column if not exists consent_version text;
alter table public.contact_submissions add column if not exists marketing_consent boolean not null default false;

-- One stored lead per client event_id. Guarded: if duplicate
-- event_ids already exist, skip index creation with a notice instead
-- of failing the whole migration (dedupe manually, then re-run).
do $$
begin
  if exists (
    select 1 from public.contact_submissions
    where event_id is not null
    group by event_id having count(*) > 1
  ) then
    raise notice 'contact_submissions has duplicate event_id values; unique index skipped';
  else
    create unique index if not exists contact_submissions_event_id_key
      on public.contact_submissions (event_id)
      where event_id is not null;
  end if;
end $$;

-- Align service_needed check with the form (up to 400 chars).
do $$
declare c text;
begin
  select conname into c from pg_constraint
   where conrelid = 'public.contact_submissions'::regclass
     and pg_get_constraintdef(oid) ilike '%service_needed%120%';
  if c is not null then
    execute format('alter table public.contact_submissions drop constraint %I', c);
    alter table public.contact_submissions
      add constraint contact_submissions_service_needed_len
      check (char_length(service_needed) between 2 and 400);
  end if;
end $$;

-- 2) Admin write grants (RLS policies already decide per row; these
--    only let authenticated attempt the writes admin code performs).
grant usage on schema private to authenticated;
grant execute on function private.is_admin(), private.is_editor() to authenticated;

do $$
declare
  t text;
begin
  foreach t in array array[
    'sections','stats','cases','portfolio_items','sectors','media',
    'capabilities','channels','pillars','process_steps','tool_groups',
    'tools','documents','services','article_categories','articles',
    'article_services','article_sectors','article_related','faqs',
    'site_settings','redirects','admin_users',
    'pricing_plans','pricing_faqs','budget_options','budget_rules'
  ] loop
    if to_regclass('public.' || t) is not null then
      execute format(
        'grant select, insert, update, delete on public.%I to authenticated', t);
    end if;
  end loop;
end $$;

-- 3) Media bucket: public objects stay downloadable by URL (public
--    bucket), but anonymous listing of every file is closed. Editors
--    keep read access for the admin media library. Documents bucket
--    policies are untouched (private, signed URLs only).
drop policy if exists "Public reads media" on storage.objects;
drop policy if exists "Editors read media storage" on storage.objects;
create policy "Editors read media storage" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and private.is_editor());

commit;

-- Verify afterwards (read-only):
--   select policyname, cmd, roles from pg_policies
--   where schemaname = 'public' and tablename = 'contact_submissions';
--     -> no INSERT policy for anon/authenticated
--   select column_name from information_schema.columns
--   where table_name = 'contact_submissions' and column_name = 'consent_at';
