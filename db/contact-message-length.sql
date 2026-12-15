-- STATUS 2026-12-15: SUPERSEDED by supabase/migrations/20261214063629_*.sql
-- (drops the message/service checks, adds validate_contact_submission_text trigger).
-- Kept for history; do not run on current live. See docs/DB-AND-ASSETS.md.
-- Contact message length: relax the 10-char minimum.
-- Run manually in the Supabase SQL editor (project rule: do not
-- edit supabase/migrations by hand). Safe to re-run.
--
-- The form labels the message optional and contactSchema accepts
-- empty/short text (only a 2000-char ceiling), but the base
-- migration created:
--   message text not null check (char_length(message) between 10 and 2000)
-- so an empty or short message failed at save time. This replaces
-- that check with the ceiling only: 0–2000 chars. The column stays
-- NOT NULL — the server always sends a string (possibly empty).
-- Until this runs, the server retries a check-violation insert
-- with the lead-source block appended, so no lead is lost either
-- way; after it runs, messages are stored exactly as written.

do $$
declare c text;
begin
  -- Drop every check constraint on contact_submissions that
  -- mentions message (the old 10–2000 check, or this file's own
  -- replacement when re-running), whatever its generated name is.
  for c in
    select conname from pg_constraint
     where conrelid = 'public.contact_submissions'::regclass
       and contype = 'c'
       and pg_get_constraintdef(oid) ilike '%message%'
  loop
    execute format('alter table public.contact_submissions drop constraint %I', c);
  end loop;
  alter table public.contact_submissions
    add constraint contact_submissions_message_len
    check (char_length(message) <= 2000);
end $$;

-- Verify: expect one row,
-- contact_submissions_message_len | CHECK ((char_length(message) <= 2000))
select conname, pg_get_constraintdef(oid) as definition
  from pg_constraint
 where conrelid = 'public.contact_submissions'::regclass
   and contype = 'c'
   and pg_get_constraintdef(oid) ilike '%message%';
