# Media cache / HSTS / nosniff — what the repo controls and what needs the Cloudflare panel

Checked live 2026-12-16:

- `https://triovibe.agency/ar` already sends `Strict-Transport-Security:
  max-age=31536000; includeSubDomains` and `x-content-type-options: nosniff`
  (src/server.ts for worker responses, `public/_headers` for static assets).
- `https://media.triovibe.agency/...` (R2 custom domain) sends
  `Cache-Control: public, max-age=31536000, immutable` from object metadata.
  Re-checked live 2026-12-16 (later the same day): HSTS and nosniff are
  now present on media responses too (panel Transform Rule / zone HSTS
  evidently applied), but `cf-cache-status: DYNAMIC` remains — the
  objects are still not edge-cached, so every image view is an R2
  origin fetch. That last item is panel-only (step 2 below).

## Already in code (no panel action)

- New uploads: `r2Put` (src/lib/r2.server.ts) writes public media with
  `cacheControl: public, max-age=31536000, immutable`; private documents get
  `private, no-store`. The one-time migration script
  (scripts/r2-migrate/worker.js) set the same metadata. Existing objects
  already carry it (verified on originals, derivatives and brand SVGs).
- Main domain HSTS/nosniff: src/server.ts + `_headers` (see above).
- Static build assets: `_headers` now pins `/assets/*` immutable and the
  unhashed image dirs to 30 days + stale-while-revalidate, matching
  server.ts (static assets bypass the worker).

## Panel-only (cannot be set from this repo)

`media.triovibe.agency` is an R2 custom domain, not a Worker route, so no
code in this repo runs for those responses. R2 object metadata can carry
Cache-Control/Content-Type only — not HSTS or nosniff. In the Cloudflare
dashboard for the triovibe.agency zone:

1. **Response headers** — DONE as of the 2026-12-16 re-check (HSTS +
   nosniff live on media). For reference, the rule that does this:
   Rules → Transform Rules → Modify Response Header:
   - If: Hostname equals `media.triovibe.agency`
   - Set static: `Strict-Transport-Security: max-age=31536000; includeSubDomains`
   - Set static: `X-Content-Type-Options: nosniff`
2. **Edge cache for media — still open (DYNAMIC live)** — Caching →
   Cache Rules → Create rule, name e.g. `media edge cache`:
   - If: Hostname equals `media.triovibe.agency`
   - Cache eligibility: Eligible for cache
   - Edge TTL: Use cache-control header if present (objects already
     send immutable 1-year Cache-Control), or override to 1 year.
   - Browser TTL: Respect origin.
   - Deploy, then request any media URL twice: first response MISS,
     second `cf-cache-status: HIT`. Until this rule exists every
     image view is an R2 origin fetch (DYNAMIC).
3. Optional zone-wide HSTS (SSL/TLS → Edge Certificates → HTTP Strict
   Transport Security) would cover the media subdomain too, but it also
   forces HTTPS for every subdomain — enable only if all subdomains are
   HTTPS-ready. The Transform Rule above is the scoped option.

Do not add a Worker route for `media.triovibe.agency/*` to do this: it
would conflict with the R2 custom domain and put the site worker in front
of every image for two headers the panel sets natively.
