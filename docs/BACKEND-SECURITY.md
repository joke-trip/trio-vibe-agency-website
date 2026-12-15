# Backend / security / data — state after 2026-12-16 fix round

## Edge cache (`src/lib/edge-cache.ts`, used by `src/server.ts`)
- Only anonymous GET/HEAD of `/ar|/en…`, `/rss.xml`, `/sitemap.xml`,
  `/robots.txt` enter the Cloudflare Cache API. Cookies/authorization,
  admin/auth/api/downloads/_serverFn, root language redirect and all
  mutations are `private, no-store`.
- A response is stored/served only after status + content-type + body
  validation (complete HTML/XML, non-empty). Empty/invalid 200s are
  never stored, poisoned entries are deleted, and with no valid stale
  copy an invalid 200 becomes a no-store 502.
- Origin 5xx/429/invalid/throw serves the last valid copy stale for
  up to a day (`x-tv-cache: STALE-ERROR`).
- Tracking params are stripped from cache keys; `?page=1` 301s to the
  bare listing URL. Asset cache headers apply only to 200s (a 404
  asset is no longer immutable for a year); 5xx is always no-store.

## Content cache & Supabase load
- In-isolate cache is bounded (200 keys), refuses degraded payloads
  (`cacheIf`), and serves stale-if-error for 1 h with the error logged.
- Every server Supabase fetch has a 5 s timeout
  (`src/lib/fetch-timeout.ts`; the same one-liner is in the generated
  `client.server.ts`/`auth-middleware.ts` — reapply after regen).
- List queries no longer select bodies/SEO internals/keyword fields;
  pricing plans are cached; admin lists select registry columns
  instead of `*`; reorder updates run in parallel batches.

## Fallback CMS precedence
- Published DB rows win; code fallback fills empty fields only
  (`src/lib/content-merge.ts`). A DB body ≥500 chars wins over the
  code body; shorter stand-ins are filled by the long-form code body.
- Unpublish/hide sticks: `src/lib/fallback-guard.server.ts` checks
  (service role, server-only) whether a fallback slug exists in the
  DB in a non-public state and suppresses the fallback everywhere
  (article page/list, home, sector/service, RSS, sitemap).
- Limit: hard-deleting a fallback-backed row looks like "never
  seeded", so the fallback returns. Unpublish/hide instead of
  deleting fallback-backed content until a tombstone table exists.
- Future-dated published articles are hidden until their date.

## Contact form
- Server-only insert via service role; Turnstile fail-closed (key
  pair, action + hostname required, remoteip sent), consent required
  server-side and stamped with a server-fixed version, rate limit
  keyed on `cf-connecting-ip` (not spoofable XFF), honeypot + timing
  trap (too fast / future / stale), event_id dedupe.
- Migration `202612160001` encodes the previously manual-only SQL:
  revoke anon/authenticated insert, attribution + consent columns,
  guarded unique event_id index, admin write grants, and closing
  anonymous listing of the media storage bucket. Idempotent; no data
  modified. Auto-applies on merge to main (Supabase GitHub sync).

## Audit logs
- Every admin mutation (create/update/delete/reorder/relations/
  media upload/document replace) writes an append-only `audit_logs`
  row as the signed-in editor (RLS: actor must be auth.uid()).
  Metadata holds changed key names + slug/status only — no bodies,
  no contact PII. Insert failure is logged loudly, not fatal.

## .env
- `.env` is tracked on GitHub main (verified 2026-12-15) despite
  `.gitignore`. It must be deleted from the repo by the coordinator
  (delete_file) and any secret values it contained rotated, since
  git history retains them. `.env.example` now names every variable
  the code reads, including `DOCUMENT_SIGNING_SECRET`/`MEDIA_BASE_URL`.

## Migrations / squash
- Do not rename/renumber applied migrations (history desync). The
  safe squash remains the baseline plan in `docs/DB-AND-ASSETS.md`:
  dump live, one guarded baseline migration via Lovable, prove zero
  schema diff on a scratch project, only then archive old files.
- New migrations must be idempotent and assume auto-apply to
  production on merge: no destructive DDL, guard index creation
  against existing duplicates, never re-run superseded files.

## Not verified live (needs owner/coordinator)
- Whether the manual db/*.sql files were applied to live Supabase
  (migration 202612160001 makes contact/admin-grants moot either way).
- Turnstile end-to-end (needs a real form submission), audit insert
  under a real editor session, media-bucket listing closure effect
  on any legacy Supabase-hosted media URLs.
