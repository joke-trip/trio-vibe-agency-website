<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (review fixes)
Map: src/routes (EN/AR pages), src/components (sections/layout/pricing), src/lib (server functions, contact, media, seo), src/admin, db/seed.sql, supabase/migrations.
Rules: never invent prices/metrics/bios; Arabic must not use letter-spacing or split letters; language toggle stays visible in header (no menu); loading screen short + reduced-motion safe; public media uses stable public URLs, not signed; .env never committed; SITE_URL is the only absolute-URL base; RLS deny-by-default, admin allowlist + MFA; test EN+AR desktop+mobile before merge.

## Deployment & data (review fixes)
Contact text validation in the database must match `contactSchema`: optional project details and the combined services limit; enforce it with the contact validation trigger so existing form choices persist without changing presentation.
Provision admin credentials only through the Supabase Auth admin API, then bind `admin_users.user_id`; never commit credentials or bypass MFA, because the allowlist and verified second factor protect editing.
Cloudflare Workers (`wrangler.toml`, name `trio-vibe`); env vars and steps in README.md / `.env.example` — `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY` and `CONTACT_NOTIFICATION_WEBHOOK` are encrypted secrets, never `VITE_`-prefixed or committed. Migration order: base `20261213010009`…`20261213011942` first, then `202612130001_review_fixes.sql` (idempotent; buckets media/documents public-read, pricing/budget RLS deny-by-default with editor+MFA writes, 3 empty-price plans, Arabic fixes, 12 capability services), then `db/seed.sql`. Admin: allowlist row in `admin_users` + TOTP MFA (aal2) via `/auth`; media library lives in `/admin` → Media library.

## Working rules for any tool or person editing this repo

Read this before changing anything. The same content can live in three places
(the database, a code constant, a code fallback), and silent disagreement
between them is what breaks this site. The map of what lives where is in
`docs/architecture.md`.

1. **Content lives in the database. Code holds fallbacks only.** A fallback is
   used when the table is empty or the query fails. When the table has rows the
   database wins, always. Once a table is populated, the matching constant is
   deleted rather than kept "just in case".
2. **A new section or content type ships with all four pieces in one change:**
   the table and its RLS policy in `supabase/migrations`, the admin entry in
   `src/admin/registry.ts`, the server function that reads it, and the code
   fallback. Three out of four is a half-built feature; do not merge it.
3. **Never change a URL, a slug, a canonical, an hreflang pair or the sitemap**
   without explicit approval. Slugs are public identities, and the 20 case-study
   slugs are also typed by hand in `src/routes/sitemap[.]xml.ts`.
4. **Never touch the design in a content task.** No change to `src/styles.css`
   tokens, fonts, colours, spacing, motion, or to component markup.
5. **Do not hand-edit generated files.** `src/routeTree.gen.ts`,
   `src/integrations/supabase/types.ts`, `client.ts` and `auth-middleware.ts`
   are generated. Regenerate them, and never let `types.ts` drift from the live
   database.
6. **Every schema change goes in `supabase/migrations`** as an idempotent,
   timestamped file: `create ... if not exists`, `drop policy if exists` before
   `create policy`, no table or column drops, no data deletion. Files in `db/`
   are manual; record each one in `docs/architecture.md` as applied or pending.
7. **Run `npm run typecheck` and `npm run test`** before proposing a change, and
   state which of the three data paths (database, constant, fallback) you
   changed.
8. **One section or one table per change.** No sweeping regeneration of pages,
   and no rewriting files you were not asked to touch.
9. **Log the real reason.** Failures log code, message, details and hint through
   `describeError` in `src/lib/log-error.ts`. A friendly message for the visitor
   never replaces the log line.
