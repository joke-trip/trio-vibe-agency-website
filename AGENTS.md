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
