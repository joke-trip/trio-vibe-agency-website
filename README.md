# Trio Vibe Agency Website

Plan a complete website build for my agency Trio Vibe. Do not write code yet — produce one detailed, ordered execution plan that I will approve, then I will send you one single build prompt containing every specification and all data, and you will build everything in that one run.



The idea:

- A bilingual (English + Arabic with full RTL) dark premium agency website for Trio Vibe, a Creative & Growth Agency serving Egypt, Saudi Arabia and the UAE. Tagline: "You imagine. We create."

- Style/animation reference ONLY: https://velvet-frame-six.vercel.app/?fbclid=IwdGRjcAWD3LZleHRuA2FlbQIxMQBwZG9mAWZkaWQWUTqdpL4dwxoV5bQ0T228voyzOWD5VHNydGMGYXBwX2lkCjY2Mjg1NjgzNzkAAR9P2GS9A4hTCffMI6vQHCWvmzKHh3gNd1r2auehBAnZQpPTRT8wHkNu4mJsXw_aem_7TsX7tYrOvPB2hdxZ5Z45A — same animation level, motion timing, section rhythm and typography scale; never its content or gold colors.

- Content/colors source of truth: https://trio-vibe.lovable.app/#top — dark/black base with my orange accent, all copy, numbers, portfolio, founders and contact details from there.

- Both languages are equal: same font families as Velvet Frame in EN and AR, animation equally strong mirrored in RTL and LTR.

- Sections in order: Header, Hero, 01 Performance proof (stats + 4 cases), 02 Selected work (22 items, filterable), work library by sector (148 real images in 8 sectors from my Drive, each sector indexable for SEO + a portfolio filter), 03 Creative wall, 04 Capabilities (12 across Brand/Content/Performance), 05 Distribution (6 channels), 06 Positioning, 07 Process (5 steps), 08 The Trio (3 founders), 09 Ecosystem/tools, content-plan PDF downloads, latest Insights preview, Contact with a brief form + footer.

- SEO architecture (no hidden pages, ever): visible indexable pages only — one page per service (/en/services/[slug], /ar/services/[slug]), one per work sector, and a dedicated Insights articles section (/en/insights, /ar/insights + article pages) ready for ongoing publishing: marketing news, new-tool news/updates, and e-marketing tips as ready-made categories, managed from /admin as drafts until reviewed and published — after launch, publishing a new article must require only writing it in /admin, never code or redesign. Every article/service/sector page cross-links to related services, sector work, cases, the content-plan PDFs and contact. Technical SEO: /en + /ar URL structure with hreflang, unique meta per page, database-generated sitemap (published pages only), robots.txt, canonicals, JSON-LD, and crawler-ready prerendered HTML for every public route.

- Security is a first-class requirement, not obscurity: RLS deny-by-default on every table, an explicit admin allowlist (authenticated is NOT enough to write), public sign-ups disabled, MFA for admins, service-role key never in front-end/repo, contact submissions insert-only for the public and readable by admins only, spam/rate-limit protection on the form, sanitized article content (no raw HTML injection), security headers on Cloudflare, and /admin + drafts + previews noindex and excluded from the sitemap.

- My Supabase project is already connected before the build: everything database-driven (Postgres + Auth + Storage, RLS, migrations + seed in the repo), an /admin where I edit all content/images/SEO without code. GitHub is also already connected: code syncs to my repo, then deploys GitHub -> Cloudflare Pages -> my custom domain. No dependency on Lovable after delivery.

- Most important: smooth, professional, organized inside — content, images, design and SEO separated; one folder per section; design tokens in one place; data layer separated from UI; strong normalized database; README for the next editor. I must be able to add images and edit anything easily, and my AI assistant must be able to improve SEO later from GitHub without changing the design.

- Real images only: 148 from Drive + 29 from my current site + my supplied logo. No AI-generated or stock images. No invented data, metrics, bios or links.

- Content-plan PDF downloads: I already have two finished PDFs — the Arabic content plan (trio-vibe-content-plan-ar.pdf, 11 pages) and the English content plan (trio-vibe-content-plan-en.pdf, 11 pages), as two separate files. They go on the website in the SAME position and style as the guide downloads on the Velvet Frame reference: find where Velvet Frame places its guide-download block in the page flow and how its cards/buttons/animation look, and mirror that exact placement and treatment for my two PDFs — same relative spot, same card/button style and motion, but with Trio Vibe content and colors. Both files will be attached to the build prompt, stored in my Supabase Storage, linked from the database, and replaceable from /admin.



In your plan, confirm: the exact color tokens from my current site, the font pairing for EN+AR, the section-by-section build order, the database schema and admin scope, the image import pipeline, where exactly Velvet Frame places its guide downloads and where my two content-plan PDFs will sit to mirror it, the full SEO route map (services/sectors/insights in EN+AR, prerender + sitemap approach), the security model (RLS policies, admin allowlist, form protection, headers), and the GitHub/Cloudflare/domain delivery steps. Flag anything missing or conflicting instead of inventing it. Keep it tight — one plan, then we build in one prompt.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/722bcb5c-74f7-4378-9d2c-3b0929137da9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
