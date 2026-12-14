# Architecture and content map

Read this with `AGENTS.md` before changing anything. This page answers one
question: for any piece of text or image on the site, where does it come from?

## The three data paths

Every page reads content through one of three paths, and the order matters.

1. **Database first.** A server function in `src/lib/*.functions.ts` queries
   Supabase with the public key. If the table has rows, those rows are what the
   page shows.
2. **Code fallback.** If the table is empty, or the query fails, the page falls
   back to a constant in `src/lib/*.ts` or a component. This is why the site
   never renders blank.
3. **Code override.** Removed in Phase A. There used to be code that replaced
   database fields unconditionally. Nothing should override the database now;
   the only role for a constant is to fill a field the row leaves empty.

The rule that follows: **the database wins whenever it has rows.** If you edit
content in `/admin` and the site does not change, the bug is a code override,
not the admin.

## Where each piece of content lives

| Content | Source today | Where |
|---|---|---|
| Home hero, proof, work, capabilities, process headlines | Database, code fills blank fields | `sections` table, fallback in `src/lib/home.functions.ts` |
| All other home section copy (about, positioning, creative, distribution, ecosystem, downloads, insights, contact) | Database | `sections` table |
| Performance stats | Database | `stats` |
| Home performance cases | Database | `cases` |
| Selected work grid | Database | `portfolio_items` |
| Capabilities, channels, pillars, process steps, tools, tool groups, content-plan PDFs | Database | `capabilities`, `channels`, `pillars`, `process_steps`, `tools`, `tool_groups`, `documents` |
| Services and service pages | Database, code fallback | `services` |
| Work sectors and sector pages | Database, code fallback | `sectors` |
| The 20 case studies (text) | Code only | `src/lib/og-case-studies.ts`, `src/lib/case-studies.ts` |
| Case galleries, chapters, steps, results | Code only | `src/lib/og-case-gallery.ts`, `og-case-sections.ts`, `og-case-details.ts` |
| The 68 client logos | Code only | `src/lib/og-client-logos.ts` |
| The 22 grouped brand logos (home) | Code only | `src/lib/brand-groups.ts` |
| The 12 testimonials | Code only | `src/components/sections/testimonials/index.tsx` |
| Articles | Database first, code fallback | `articles`, fallback in `src/lib/fallback-content.ts` |
| Article categories | Database plus code | `article_categories` |
| Pricing plans | Database, currently empty so code | `pricing_plans`, fallback in `src/components/pricing/pricing-section.tsx` |
| FAQs | Database | `faqs` |
| Redirects | Database | `redirects`, handled in `src/routes/$.tsx` |
| Brand name, phone, WhatsApp, email, Instagram, SEO defaults | Database | `site_settings` |
| Contact briefs | Database, write only from the form | `contact_submissions` |
| Images and PDFs | Supabase storage | buckets `media`, `documents` |
| Privacy and terms text | Code | `src/routes/$lang.privacy.tsx`, `$lang.terms.tsx` |
| Admin allowlist and roles | Database | `admin_users` |

Items marked "code only" are the Phase B candidate list: testimonials, client
logos, brand groups, and the case-study content.

## Database state and the manual SQL files

Migrations in `supabase/migrations/` are applied by Lovable. Files in `db/` are
applied by hand in the SQL editor, and nothing tracks whether they ran. Check
before assuming.

| File | What it changes | Status |
|---|---|---|
| `supabase/migrations/20261213010009_...` to `20261213011942_...` | Base schema, RLS, storage policies | Applied |
| `supabase/migrations/202612130001_review_fixes.sql` | Contact reply columns, pricing and budget tables, public storage buckets | Applied 2026-12-14 |
| `db/seed.sql` | Content seed, including the admin allowlist row | Applied |
| `db/about-us-cleanup.sql` | Renames the team section to about us | Applied |
| `db/brand-groups-columns.sql` | `brand_slug`, `brand_name_en`, `brand_name_ar`, `brand_logo_crop` on `media` | **Pending** |
| `db/master-audit-pricing-columns.sql` | `deliverables_*`, `excluded_*`, `duration_*` on `pricing_plans` | **Pending** |

How to check a column exists, without any tooling:

```
select column_name from information_schema.columns
where table_schema = 'public' and table_name = 'media';
```

`src/integrations/supabase/types.ts` is generated from the database and has
drifted from it: it declares the contact reply columns and not the pricing
tables. Regenerate it after the pending files run.

## Generated files, never edited by hand

- `src/routeTree.gen.ts` from the files in `src/routes/`
- `src/integrations/supabase/types.ts` from the live database
- `src/integrations/supabase/client.ts`, `client.server.ts`, `auth-middleware.ts`

## Auth and admin

Email and password only. Three things must all be true: the user exists in
Supabase Authentication, the email is confirmed, and there is an active row in
`admin_users` (role `admin` or `editor`). Every admin action also requires a
verified second factor (`aal2`), enrolled by the app itself on first visit to
`/admin`.

## Known fragilities

- Two case systems: `cases` (home page, database) and `case-studies` (work
  pages, code). They should become one table.
- The 20 case-study slugs are typed by hand in `src/routes/sitemap[.]xml.ts`.
- `.env` is committed and `.gitignore` un-ignores it. It currently holds only
  the public key, but the mechanism is wrong.
- Storage buckets are private, so images use signed links that expire after two
  hours.

## Phase B: the content tables

Seven tables carry content that used to live only in code:

| Table | Rows after the import | Read by |
|---|---|---|
| `testimonials` | 12 | the home page testimonials block |
| `client_logos` | 68 | the work index logo wall |
| `work_cases` | 20 | not yet, see below |
| `work_case_sections` | 150 | not yet, see below |
| `work_case_steps` | about 30 | not yet, see below |
| `work_case_gallery` | 400 or more | not yet, see below |
| `work_case_metrics` | a handful | not yet, see below |

Created by `supabase/migrations/20261214130000_phase_b_content_tables.sql`.
Additive and idempotent; it creates tables, grants, read policies and indexes,
and touches nothing that already exists.

Writes are not granted to anon or authenticated on these tables. The admin
saves them through the server with the service role, after the same allowlist
and verified-second-factor check every other admin action uses, because that
check does not depend on which schema holds `is_editor()`.

The one-time import lives in `src/admin/import.functions.ts` and appears in
`/admin` as "Import built-in content". It inserts with `on conflict do nothing`
and never updates, so a second run cannot duplicate a row or undo an edit.
Testimonials have no natural unique key, so they are seeded only when the table
is empty.

`src/lib/content-seed.ts` turns the built-in copy into rows, and
`src/lib/work-content.ts` turns rows back into the view model. The test
`src/test/content-seed.test.ts` round-trips the two and fails if the table path
would ever render something different from the code path.

**Still reading code on purpose:** the twenty case pages
(`src/routes/$lang.work.case.$slug.tsx`) read `case-studies.ts` and
`case-studies-detail.ts` directly inside the component. Switching them means
moving that data into the route loader and passing it through three
sub-components, which can change what the page renders. The data is imported
and editable in the admin, and each of those collections says so in its header.
The switch happens as its own reviewed step.
