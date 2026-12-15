-- STATUS 2026-12-15: SUPERSEDED by supabase/migrations/202612150001_live_state_alignment.sql
-- (same buckets/policies/audit_logs, verified by diff). Kept as manual fallback only;
-- do not run on a DB where that migration already applied. See docs/DB-AND-ASSETS.md.
-- Public media / private documents + audit_logs (manual, idempotent).
--
-- MANUAL STEP (Abdo): run this whole file yourself in the Supabase SQL
-- Editor. It is NOT a migration and nothing runs it automatically.
-- Safe to re-run: every statement is idempotent.
--
-- Decisions encoded here:
--   * `media` bucket = public-read. Images use stable public CDN URLs
--     (cacheable, no expiry). Code: src/lib/media.server.ts resolvePaths.
--   * `documents` bucket = private. PDFs are served only through
--     short-lived signed URLs; no public read, no public fallback.
--   * Writes to both buckets stay editor + MFA (private.is_editor()).
--   * audit_logs is append-only: editors (MFA) may insert their own
--     rows, admins (MFA) may read, nobody may update/delete through
--     the API. Anon gets nothing.
--   * Turnstile is deliberately NOT configured here; it is deferred
--     until the Cloudflare/domain step. Leave all Turnstile env vars
--     empty until then (both keys together, never one alone).

begin;

-- ---------------------------------------------------------------------
-- 1) Buckets: media public, documents private.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public) values
  ('media', 'media', true),
  ('documents', 'documents', false)
on conflict (id) do update set public = excluded.public;

-- ---------------------------------------------------------------------
-- 2) Storage policies.
--    Public read: media only. Documents: editors read (for admin UI);
--    public delivery is via signed URLs minted server-side.
-- ---------------------------------------------------------------------
drop policy if exists "Public reads media and documents" on storage.objects;
drop policy if exists "Public reads media" on storage.objects;
create policy "Public reads media" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "Editors read media storage" on storage.objects;
drop policy if exists "Editors read documents storage" on storage.objects;
create policy "Editors read documents storage" on storage.objects
  for select to authenticated
  using (bucket_id = 'documents' and private.is_editor());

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

-- ---------------------------------------------------------------------
-- 3) audit_logs: append-only audit trail.
-- ---------------------------------------------------------------------
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  actor_user_id uuid,
  actor_email text,
  action text not null,
  entity_type text not null,
  entity_id text,
  old_data jsonb,
  new_data jsonb,
  metadata jsonb not null default '{}'::jsonb,
  ip_address inet,
  user_agent text,
  request_id uuid
);

-- If a partial table already existed, complete it.
alter table public.audit_logs add column if not exists created_at timestamptz not null default now();
alter table public.audit_logs add column if not exists actor_user_id uuid;
alter table public.audit_logs add column if not exists actor_email text;
alter table public.audit_logs add column if not exists action text;
alter table public.audit_logs add column if not exists entity_type text;
alter table public.audit_logs add column if not exists entity_id text;
alter table public.audit_logs add column if not exists old_data jsonb;
alter table public.audit_logs add column if not exists new_data jsonb;
alter table public.audit_logs add column if not exists metadata jsonb not null default '{}'::jsonb;
alter table public.audit_logs add column if not exists ip_address inet;
alter table public.audit_logs add column if not exists user_agent text;
alter table public.audit_logs add column if not exists request_id uuid;

-- Shape guards (added once; skipped if already present).
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'audit_logs_action_shape') then
    alter table public.audit_logs
      add constraint audit_logs_action_shape
      check (action ~ '^[a-z][a-z0-9_.-]{1,63}$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'audit_logs_entity_type_shape') then
    alter table public.audit_logs
      add constraint audit_logs_entity_type_shape
      check (entity_type ~ '^[a-z][a-z0-9_.-]{1,63}$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'audit_logs_text_lengths') then
    alter table public.audit_logs
      add constraint audit_logs_text_lengths
      check (
        (actor_email is null or char_length(actor_email) <= 320)
        and (entity_id is null or char_length(entity_id) <= 200)
        and (user_agent is null or char_length(user_agent) <= 512)
      );
  end if;
  if not exists (select 1 from pg_constraint where conname = 'audit_logs_json_sizes') then
    alter table public.audit_logs
      add constraint audit_logs_json_sizes
      check (
        (old_data is null or pg_column_size(old_data) <= 65536)
        and (new_data is null or pg_column_size(new_data) <= 65536)
        and pg_column_size(metadata) <= 16384
      );
  end if;
end $$;

create index if not exists audit_logs_created_at_idx
  on public.audit_logs (created_at desc);
create index if not exists audit_logs_actor_idx
  on public.audit_logs (actor_user_id, created_at desc);
create index if not exists audit_logs_entity_idx
  on public.audit_logs (entity_type, entity_id, created_at desc);
create index if not exists audit_logs_action_idx
  on public.audit_logs (action, created_at desc);

-- RLS: deny-by-default, append-only.
alter table public.audit_logs enable row level security;
alter table public.audit_logs force row level security;

revoke all on public.audit_logs from public, anon, authenticated;
grant select, insert on public.audit_logs to authenticated;
grant all on public.audit_logs to service_role;

drop policy if exists "Admins read audit logs" on public.audit_logs;
create policy "Admins read audit logs" on public.audit_logs
  for select to authenticated
  using (private.is_admin());

drop policy if exists "Editors append own audit logs" on public.audit_logs;
create policy "Editors append own audit logs" on public.audit_logs
  for insert to authenticated
  with check (
    private.is_editor()
    and actor_user_id = (select auth.uid())
  );

-- No update/delete policies exist, and no update/delete grants were
-- given, so the API cannot rewrite history. Belt and braces: a trigger
-- blocks update/delete for every role except the table owner running
-- maintenance in the SQL Editor (postgres / supabase_admin).
create or replace function private.audit_logs_append_only()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if current_user in ('postgres', 'supabase_admin') then
    return coalesce(new, old);
  end if;
  raise exception 'audit_logs is append-only';
end;
$$;

revoke execute on function private.audit_logs_append_only() from public, anon, authenticated;

drop trigger if exists audit_logs_append_only on public.audit_logs;
create trigger audit_logs_append_only
  before update or delete on public.audit_logs
  for each row execute function private.audit_logs_append_only();

commit;

-- Verify afterwards (read-only):
--   select id, public from storage.buckets where id in ('media','documents');
--     -> media = true, documents = false
--   select policyname, cmd, roles from pg_policies
--   where schemaname = 'storage' and tablename = 'objects';
--   select relrowsecurity, relforcerowsecurity from pg_class
--   where oid = 'public.audit_logs'::regclass;
--   -- As anon, a documents public URL must fail while a media public
--   -- URL loads; PDFs must only open through signed URLs from the site.
