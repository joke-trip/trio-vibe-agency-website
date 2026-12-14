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
create index if not exists contact_submissions_event_id_idx
  on public.contact_submissions (event_id);
