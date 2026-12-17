# SITE_URL and indexability

Owner steps (Cloudflare/Lovable hosting dashboard):

1. Connect `triovibe.agency` to the production deployment and confirm HTTPS.
2. Set server environment variable `SITE_URL=https://triovibe.agency` (no trailing slash).
3. Redeploy/restart so the Worker reads the new environment.
4. Verify `/en` has no robots noindex, canonical/og/hreflang are absolute, `/sitemap.xml` lists EN+AR routes, `/robots.txt` declares the sitemap, and `/rss.xml` has items.

Turnstile values to set together in the same dashboard when Cloudflare is connected:
`TURNSTILE_SITE_KEY=<site key>`, `VITE_TURNSTILE_SITE_KEY=<same site key>`, `TURNSTILE_SECRET_KEY=<secret key>`.
Do not set only one side: the contact form fails closed by design.

Lovable badge: turn off "Edit with Lovable" in Lovable project settings; this is not a repo setting and is not faked with CSS.
