# Trio Vibe — Design System (binding)

Generated with UI UX Pro Max + frontend-design + Impeccable, constrained to the
owner's brief: Trio Vibe orange-on-dark identity and Velvet Frame typography.
The brief wins over any generic skill recommendation (no pink, no Brutalism,
no gold, no cream/serif template look).

## Identity tokens (source of truth: `src/styles.css`)
- Background: near-black warm `oklch(14.5% 0.008 45)`; card `oklch(18.5% 0.011 45)`.
- Primary orange: `oklch(72.3% 0.181 48.5)`; soft `oklch(81.2% 0.135 62)`;
  deep `oklch(58.6% 0.171 39)`. Orange is the only accent. No second hue.
- Foreground warm white; muted foreground must stay ≥ 4.5:1 on background.
- Radius: 0.75rem base; cards 1rem (rounded-2xl), pills fully rounded.
- One memorable element: the living orange glow behind the page + animated
  creative wall. Everything else stays quiet and disciplined.

## Typography (current, binding — verified against `src/styles.css` 2026-12-15)
- Two families site-wide, self-hosted via Fontsource (no Google Fonts):
  Latin display "Space Grotesk Variable" (`--type-display`); Arabic
  display/body and Latin body "IBM Plex Sans Arabic" 400–700, Arabic+Latin
  subsets (`--type-body`, `--type-ar-display`, `--type-ar-body`).
- Superseded and NOT loaded: Dubai, Readex Pro, Poppins, Lora, Changa,
  Manrope, Fraunces. Do not reintroduce a third family or swap either
  current family without an explicit owner decision; this document was
  corrected to match the shipped code, the fonts were not changed.
- Arabic: letter-spacing 0 always; heading line-height ≥ 1.35; no clipped
  letter tails; body ≥ 16px, mobile body 17px.
- Numerals: Space Grotesk tabular (`.stat-value`/`.bidi-num`), always
  `dir="ltr"` isolated (`.bidi-num`), so
  `12×`, `+4`, `158 ألف+ ر.س` read correctly inside RTL text.
- Section numbers: Western digits `01…07` in both languages, sequential,
  only where order is real (home sections, process steps).

## Information architecture (one logic, no mixing)
- Main menu = pages only: Home / Work / Services / Pricing / Contact.
  CTA "Start a project" → `/contact`. Language toggle always visible,
  never inside the mobile menu. Mobile: working hamburger, same links.
- Anchors live inside the home page / footer only, never in the main menu.
- Home = summaries, never full copies: hero → proof → 6 selected works →
  creative wall → services summary + content-plan PDFs → process →
  pricing teaser → final CTA. Full pricing + budget calculator live on
  `/pricing` only; the full qualification form lives on `/contact` only.
- Details live once on their page: `/work` (+ sectors + case anchors),
  `/services` index + 3 service pages, `/pricing`, `/contact`,
  `/privacy`, `/terms`. Insights stays hidden until articles are published.
- Footer mirrors the menu + privacy/terms + contact channels.

## Components & rules
- Work cards: one uniform grid. Every card = visual area (4:3) + category +
  title + result/description, linking to its own case/sector anchor — never
  all to the same page, never another brand's image under a title. Case
  cards lead with their documented metric panel when the stored creative
  belongs to another brand.
- Images always carry a caption or title context; sector archive images use
  their own alt text as caption. No captionless image blocks.
- Forms: visible labels, required fields marked `*`, errors next to fields,
  steps cannot be skipped to submit, privacy consent required, country dial
  codes, success pop-out with WhatsApp/email send. Touch targets ≥ 44px.
- Budget calculator recommends a plan that actually covers the chosen
  service; no invented prices or numeric ranges anywhere.
- Motion: Velvet ease `cubic-bezier(0.16,1,0.3,1)`, reveal 0.82s,
  transform/opacity only, `prefers-reduced-motion` respected, loader once
  per session, orange glow moves with scroll without blur jank on mobile.
- Accessibility floor: focus-visible ring, aria labels on icon buttons,
  alt text, no horizontal scroll at 390px, anchor landing clears the header
  (`scroll-margin-top`).

## Professional pass (2026-12-13, partner decisions)
- Sectors are first-class: home sector cards (cover + real count + direct
  link, one click), sector strip on /work and sector pages, lightbox with
  captions, other-sector navigation. Counts come from media rows (148).
- Mobile menu: full-screen blur drawer, staggered large links, hamburger
  morphs to X, sector shortcuts under Work, full-width CTA, WhatsApp/email,
  focus trap, Esc/backdrop close, scroll lock, safe-area.
- Pricing (owner-approved wide USD ranges, Egypt/Gulf calibrated):
  Launch $250–800/project, Growth $400–1,200/month, Partner
  $1,000–3,000/month. Calculator outputs a numeric estimate adjusted by
  market (EG 0.65 / SA 1.4 / AE 1.5) and scope, with approximate local
  conversion; ad spend separate; final price fixed in writing.
- About us page carries the brand story, how we work, team specialties
  (identity / content / performance), numbers and markets. No personal
  names or portraits are shown anywhere on the public site.
- Arabic copy: one professional human register (simple fusha), no dialect
  mixing in UI strings. Motion: transform/opacity, Velvet ease, touch 3D
  drift on hero, marquee pauses on interaction, reduced-motion respected.

## Type update 2026-12-15 (supersedes the 2026-12-13 note)
Current shipped type is the two-family system above: Space Grotesk Variable
(Latin display) + IBM Plex Sans Arabic (Arabic display/body, Latin body).
The 2026-12-13 Changa/Readex Pro/Manrope/Fraunces plan is not in the code
and must not be treated as current. Custom brand dropdowns only (no native
select), real WhatsApp glyph, cinematic loader with progress.
