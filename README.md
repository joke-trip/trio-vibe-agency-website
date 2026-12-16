# Trio Vibe Agency Website

Bilingual (EN/AR RTL) TanStack Start site, Supabase-backed, deployed on
Cloudflare Workers on the custom domain. No Lovable links/badge in the
finished site; all absolute URLs come from `SITE_URL`.

## Run

```bash
npm install
npm run dev
npm run build
npm run typecheck   # tsc --noEmit
npm run lint
npm test
```

## Environment (set in Cloudflare, never commit values)

Copy `.env.example` to `.env` for local work. In production set the same names
in the Cloudflare Workers dashboard (Settings → Variables and Secrets);
secrets must be added as encrypted secrets, not plain variables.

| Variable | Where | Notes |
| --- | --- | --- |
| `SUPABASE_URL` | server | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | server | publishable/anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | server **secret** | bypasses RLS; never expose to the browser, never prefix with `VITE_` |
| `VITE_SUPABASE_URL` | browser | same project URL, public |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | browser | publishable/anon key, public |
| `SITE_URL` | server | absolute production origin, no trailing slash; the only absolute-URL base (canonical, sitemap, OG) |
| `TURNSTILE_SECRET_KEY` | server **secret** | DEFERRED until Cloudflare/domain step — leave empty for now |
| `VITE_TURNSTILE_SITE_KEY` | browser | DEFERRED until Cloudflare/domain step — leave empty for now |
| `CONTACT_NOTIFICATION_WEBHOOK` | server **secret** | optional contact-brief notification hook |
| `CONTACT_NOTIFICATION_WEBHOOK_SECRET` | server **secret** | HMAC-SHA256 signing key for webhook deliveries (unsigned when unset) |
| `DOCUMENT_SIGNING_SECRET` | server **secret** | HMAC key for private document URLs (falls back to service key) |
| `MEDIA_BASE_URL` | server | public R2 media origin (default in `wrangler.toml`) |

## Database (Supabase)

Full inventory, manual-file status and the squash plan:
[`docs/DB-AND-ASSETS.md`](docs/DB-AND-ASSETS.md). Do not edit
`supabase/migrations/` by hand (Lovable-managed, see `AGENTS.md`); schema
changes go through Lovable. Filename order is **not** apply order:

1. Apply the base migrations `20261213010009_*.sql` … `20261213011942_*.sql`
   in filename order (SQL editor or Supabase CLI).
2. Then apply `202612130001_review_fixes.sql`, then
   `202612130002_home_review_fixes.sql`, despite their earlier filenames —
   they reference the base tables and `private.is_editor()`. Note:
   `202612130001` makes the `documents` bucket public-read and `202612130002`
   restores founder copy; both are superseded by step 4 and must **never be
   re-run on the live DB** after it.
3. Then `20261214063136_*.sql` and `20261214063629_*.sql` (pricing/budget
   tables, contact columns and message-length trigger).
4. Then `202612150001_live_state_alignment.sql` (idempotent): `media` bucket
   public-read, `documents` bucket **private** (signed URLs only),
   append-only `audit_logs`, and `founders` + `articles.author_id` removed
   (guarded: only when `founders` is empty).
5. Manual files in `db/` are **not** migrations and nothing runs them
   automatically. Some are superseded by the migrations above; others
   (admin grants, contact security/lead-source, brand-group columns,
   pricing detail columns, redirects) exist only there. Check the status
   table in `docs/DB-AND-ASSETS.md` before running any of them, and never
   re-run full `db/seed.sql` on the live DB (it overwrites admin edits).
6. On a fresh rebuild only: run `db/seed.sql` for site content (sections,
   sectors, work, services…), then upload the media files and the two
   content-plan PDFs to the `media` and `documents` buckets at the
   `storage_path`s the seed references.
7. Admin access: create the admin user in Supabase Auth, add their email to
   `public.admin_users` (`role = 'admin'`, `active = true`), then sign in at
   `/auth` and enrol a TOTP second factor. Editing requires MFA (`aal2`);
   RLS write policies enforce the same. "Forgot password?" on `/auth` sends a
   Supabase reset email — keep the production domain in Supabase Auth
   Site URL / Redirect URLs so the link works.

## Edit content

Use `/admin` for sections, work, sectors, services, articles, pricing
plans/FAQs, budget options/rules, and the media library (search, preview,
upload, replace content-plan PDFs, copy public URLs, missing-alt warnings).
Prices ship empty ("Request a quote") until filled in admin — never invent
prices or metrics.

## Deploy (Cloudflare Workers)

1. Connect the GitHub repo to Cloudflare Workers (Workers Builds) or deploy
   with Wrangler using `wrangler.toml` (`name = "trio-vibe"`).
2. Build command: `npm run build`. Set every environment variable above in
   the Workers dashboard before the first deploy.
3. Attach the custom domain, set `SITE_URL` to that origin, and point
   Supabase Auth Site/Redirect URLs at it.
4. `public/_headers` ships security headers and `noindex` for `/admin` and
   `/auth`.
5. Submit `/sitemap.xml` to Search Console after the domain is live.
