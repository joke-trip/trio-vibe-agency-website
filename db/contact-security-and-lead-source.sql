-- STATUS 2026-12-15: MANUAL-ONLY — revoke anon insert + lead attribution columns exist in no migration.
-- A rebuild from migrations alone will NOT reproduce live until Lovable
-- encodes this as a migration. See docs/DB-AND-ASSETS.md.
-- Contact-form security + structured lead attribution.
-- Apply via Lovable/Supabase (project rule: do not edit
-- supabase/migrations by hand). Until this runs, the live database
-- still allows direct anon inserts into contact_submissions, which
-- bypass Turnstile, the honeypot timing check and the server rate
-- limit. The server code already inserts through the service role
-- only and retries without the new columns until they exist.

-- 1) Close the direct-insert bypass: only the service role (used by
--    the server function after Turnstile + rate-limit checks) may
--    insert. Admin read/update policies stay as they are.
revoke insert on public.contact_submissions from anon, authenticated;
drop policy if exists "Public can submit a validated brief" on public.contact_submissions;
grant all on public.contact_submissions to service_role;

-- 2) Structured lead attribution + deduplication id. Values are
--    already length-capped by contactSchema on the server.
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
-- One stored lead per client-generated event_id (retry-safe).
create unique index if not exists contact_submissions_event_id_key
  on public.contact_submissions (event_id)
  where event_id is not null;
-- The form accepts combined service names up to 400 chars; align the
-- table check so a valid multi-service brief cannot fail saving.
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
