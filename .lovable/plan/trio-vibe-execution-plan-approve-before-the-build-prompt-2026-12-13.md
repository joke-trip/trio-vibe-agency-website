# Trio Vibe — Execution Plan (approve before the build prompt)

## 1. Verified from the two sites
**Colors (from trio-vibe.lovable.app CSS, carried over 1:1 as tokens):**
- background `oklch(14.5% .008 45)` · card `oklch(18.5% .011 45)` · muted `oklch(21.5% .014 45)` · accent surface `oklch(24.5% .02 45)`
- foreground `oklch(96.8% .004 60)` · muted text `oklch(68% .014 60)` · border `oklch(100% 0 0 / .1)`
- primary / brand-orange `oklch(72.3% .181 48.5)` · orange-soft `oklch(81.2% .135 62)` · orange-deep `oklch(58.6% .171 39)` · glow `oklch(72.3% .181 48.5 / .55)`
- gradient-orange: soft → orange → deep (100deg). No gold anywhere.

**Fonts (Velvet Frame's own pairing, used in both languages):**
- EN: Poppins (400–800) for body and headings; Lora Italic for the italic accent words ("_We create_", "_stand behind._").
- AR: Readex Pro (400/500/700) for body and headings; the italic accent becomes an orange gradient on Arabic (Arabic has no true italic).
- Velvet's script fonts (Great Vibes, Pinyon Script) are left out because they belong to its logo.
- Your current site uses Instrument Serif, Space Grotesk and JetBrains Mono. These get replaced as you asked. Flag 1 below covers this.

**Where Velvet Frame puts its guide downloads:** in "What we offer". They sit on the 4th and last service card, "Content plan + design + Voice Over", as two pill buttons side by side ("الخطة بالعربي" / "Content Plan (English)"). The services block comes right before the lead form ("Start your project").
**Mirror for Trio Vibe:** the two PDFs go as a featured "Content Plan" card at the end of **04 Capabilities**, so they sit just before Distribution and the brief form, matching the reference's position near the end of the page and ahead of the form. Same two-button pill treatment, the same reveal, and an orange hover glow. This replaces a separate PDF block in the page flow. It also repeats as a small module on service, sector and article pages.

## 2. Build order (one run)
1. Foundations: design tokens (one file), fonts, `/en` + `/ar` locale layout, `dir` switching, motion primitives (reveal, stagger, counter, marquee, parallax). They mirror automatically in RTL.
2. Database migrations, RLS and seed data, storage buckets, admin allowlist.
3. Data layer: typed queries per entity. Components never call the database directly.
4. Home sections in this order, one folder each: Header → Hero → 01 Performance proof → 02 Selected work (22, filterable) → Work library (8 sectors) → 03 Creative wall → 04 Capabilities (12, plus the PDF card) → 05 Distribution (6) → 06 Positioning → 07 Process (5) → 08 The Trio → 09 Ecosystem → Insights preview → Contact brief form → Footer.
5. Indexable pages: services, sectors, insights list and articles, plus the cross-link module.
6. /admin with full content and SEO editing.
7. SEO layer: head, hreflang, JSON-LD, sitemap, robots, prerender.
8. Security hardening, then an image import and optimisation run.
9. README, AGENTS.md, Cloudflare config, then browser checks in both languages.

## 3. Route map (EN + AR, all visible)
```text
/en  /ar                                   home
/{l}/services/[slug]                      12 capability pages
/{l}/work  /{l}/work/[sector]             portfolio + 8 sector pages
/{l}/work/case/[slug]                     4 case studies
/{l}/insights                             list
/{l}/insights/category/[cat]              marketing-news | tool-updates | e-marketing-tips
/{l}/insights/[slug]                      article
/admin/*                                  noindex, not in sitemap, login required
/sitemap.xml  /robots.txt
/  → redirects to /en (Accept-Language may choose /ar)
```
Every page gets a unique title and description from the database, a canonical, hreflang en/ar/x-default, Open Graph tags, and JSON-LD: Organization + WebSite on home, Service, CollectionPage, Article, and BreadcrumbList. The sitemap is built from the database and lists only published rows. Prerendering: all public routes render on the server, so crawlers get full HTML.

## 4. Database (normalized, translations in sibling tables)
- `locales`, `site_settings` (+`_i18n`), `seo_meta` (route key, locale, title, description, og image, noindex)
- `media_assets` (storage path, width/height, alt_en, alt_ar, source: drive / current_site / logo)
- `services` + `services_i18n` (pillar: brand / content / performance)
- `sectors` + `_i18n`, `work_items` + `_i18n` (category, sector, featured), `work_item_media` (ordering)
- `case_studies` + `_i18n` + `case_metrics`, `stats` + `_i18n`
- `distribution_channels`, `process_steps`, `positioning_points`, `founders`, `tools`, each with `_i18n`
- `downloads` (locale, storage path, pages, replaceable)
- `insight_categories` + `_i18n`, `insights` (status draft/review/published, published_at), `insights_i18n` (body stored as structured JSON, not HTML), `insight_relations` (to services, sectors, cases)
- `contact_submissions`, `admin_users` (allowlist)

**Admin scope:** create, edit, delete and reorder for every table above. Includes image upload with alt text in both languages, PDF replacement, a per-page SEO editor, an article editor with draft → review → publish and a private noindex preview, and a submissions inbox (read and archive only).

## 5. Image import pipeline
1. Read the 8 sector folders from your Google Drive through the Drive connector (you connect it during the build).
2. Fetch the 29 images from your current site and the logo you supply.
3. Convert each image to WebP in 800 and 1400 widths, record its width and height, and name files by sector and slug.
4. Upload to Supabase Storage in a public `media` bucket. PDFs go in a `downloads` bucket.
5. Seed `media_assets` with the folder name as the sector, plus EN/AR alt text you provide or approve.
6. Write an import report (count per sector, which must total 148) into the repo.

## 6. Security model
- Deny-by-default RLS on every table. Anonymous users can read only published rows.
- Writes are allowed only when `is_admin()` is true, a security-definer check against `admin_users`. Being signed in is not enough.
- Public sign-ups switched off. Admin pages require MFA (TOTP) at level aal2, checked both in the policies and in the app.
- `contact_submissions`: the public can only insert, and only admins can read. Inserts go through a server function with a Cloudflare Turnstile check, a hidden trap field, length and format validation, and a database trigger that throttles by hashed IP and email per time window.
- Article content renders from structured JSON through a whitelist renderer. No raw HTML is ever injected.
- The service-role key lives only in server and Cloudflare secrets, never in the browser or the repo (`.env.example` only).
- Cloudflare `_headers`: CSP, HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy. `X-Robots-Tag: noindex` on /admin and on previews.
- Storage: public read for media and downloads. Only admins can write.

## 7. Delivery
1. Code syncs to your GitHub repo. Migrations, seed data and the import report are in `supabase/`.
2. Cloudflare: connect the repo. Build command and output come from the README. Add the environment variables (Supabase URL, anon key, service-role key as a secret, Turnstile keys).
3. Add your custom domain in Cloudflare, then set the Supabase Auth site URL and redirect URLs to that domain.
4. Submit the sitemap to Search Console. Nothing in the app calls Lovable at runtime.

## 8. Flags: missing or conflicting
1. **Fonts:** switching to Poppins/Readex changes your current brand typography (Instrument Serif and Space Grotesk). Confirm.
2. **Cloudflare Pages vs. server rendering:** this stack runs best on Cloudflare Workers, which sit under the same Cloudflare dashboard. Pure Pages static hosting would need a fully prerendered export, and the form and admin then need a Worker anyway. Recommended: Workers.
3. **Rate limiting** has no built-in platform feature. The plan uses Turnstile plus a database throttle. You need a Turnstile site key and secret from your Cloudflare account.
4. **Drive access:** I need the folder link and permission to connect Google Drive. The 8 sector names and the per-image alt text are not confirmed yet.
5. **Content I could only partly read** from your current site, and will take only from your build prompt: the full list of 22 items (I saw about 18), the 12 capabilities, 6 channels, positioning text, 5 process steps, founder names, bios and photos, the tools list, and every Arabic text.
6. **Conflicting stats on your site:** the hero shows "12× Best documented ROAS", while the stats show "148× Best ROAS" and the cases show at most 33×. "1,954K+ SAR" also differs from Khadija's 158,900 SAR. Give me the correct figures.
7. **Contact details:** I found WhatsApp +201094262726. Confirm it, and send your email, social links and office cities.
8. **Insights:** there are no real articles yet. The preview section hides itself until one is published, so nothing gets made up.
9. **First admin:** send the email address to put on the allowlist. You'll create the account by invite and set up MFA on first login.
