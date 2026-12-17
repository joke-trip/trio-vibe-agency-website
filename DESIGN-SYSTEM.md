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
- Radius: one monotonic scale — sm 8 / md 10 / lg 12 / xl 16 (inputs) /
  2xl 20 (cards, panels) / 3xl 28 (large panels, dialogs); pills 999px.
- One memorable element: the living orange glow behind the page + animated
  creative wall. Everything else stays quiet and disciplined.

## Typography (current, binding — verified against `src/styles.css` 2026-12-15)

- Two families site-wide, self-hosted via Fontsource (no Google Fonts):
  Latin display/body and numerals "Poppins" 400–800 (`--type-display`,
  `--type-body`); Arabic display/body "IBM Plex Sans Arabic (body/UI) + Alexandria (Arabic headings only)" 400–700,
  Arabic subset (`--type-ar-display`, `--type-ar-body`).
- Owner-requested STV Arabic (Regular/Bold only) is NOT shipped: no
  written commercial webfont/self-host licence was found, and its file
  metadata says all rights reserved. Ship STV only after that licence is
  documented. Lufga is likewise not shipped without a paid Web licence;
  Poppins (SIL OFL 1.1) is the licensed English choice.
- Arabic: letter-spacing 0 always; heading line-height ≥ 1.35; no clipped
  letter tails; body ≥ 16px, mobile body 17px.
- Numerals: Poppins tabular (`.stat-value`/`.bidi-num`), always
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

## Coordination pass 2026-12-16 (buttons, menus, type — binding)

- One button family in `src/styles.css`: `.btn-primary`, `.btn-secondary`,
  `.btn-chip`, `.btn-chip-active`, `.btn-icon` (+ `.btn-icon-lg` 48px for
  lightbox controls). Geometry tiers at the call site only: chip/icon
  44px, standard 48px, large CTA (`Cta`) 52px, submit 56px. The family
  owns shape (pill), the shared `--gradient-cta`, press scale .97, hover
  lift (hover-capable fine pointers only) and disabled state. No ad-hoc
  flat `bg-primary` buttons, no per-component icon-button strings.
- Semantic tokens: `--gradient-cta`, `--focus-offset: 2px`,
  `--dur-press .16s / --dur-fast .2s / --dur-base .3s / --dur-slow .45s /
--dur-menu .24s`, `--radius-input/panel/row`, `--control-h 48px`,
  `--control-h-lg 52px`, `--icon-btn 44px`. New component rules consume
  these; do not restate literal gradients/durations/offsets.
- Touch floor (44px), cursor affordance, input 16px text and display
  weight live in `@layer base` so call-site utilities win. No unlayered
  global min-height rules — they silently override `min-h-*`.
- Orange is the only accent, including pins/threads/dots. Red is
  functional only: form error states. No decorative red anywhere.
- Headings: h1–h4 Arabic = Alexandria, body/UI = IBM Plex Sans Arabic,
  Latin/numbers = Poppins (Poppins-first stacks are intentional). Title
  scale utilities: `.page-title` clamp(2rem,5vw,3.4rem),
  `.section-title` clamp(1.75rem,4.5vw,2.75rem),
  `.article-title` clamp(1.9rem,4.2vw,3rem). Arabic letter-spacing 0,
  except true `dir="ltr"` islands keep Latin tracking.
- Forms: inputs `rounded-xl` 16px text, labels 14px medium minimum
  (contact 16px), BrandSelect matches the same geometry; accessible
  name of a select includes label + selected value.
- One shared `Lightbox` for every gallery (archive, case pages);
  never a second hand-rolled dialog. Mono font only for admin
  code/JSON/markdown editing; the MFA code is Poppins tabular.
- Menus: desktop dropdown 240ms, mobile drawer 300ms with 40ms link
  stagger, pre-hydration CSS menu stays functional and its toggle is a
  real 44px target on the burger (no ghost focus).
- Character tags (`BrandCharacter`): label width is independent of the
  character width; never `break-words` a tag or cap it to the character box.
  Default is a caption in reserved flow under the character. Overlay only
  for a large character/short label with a reserved gutter, anchored inward
  in RTL/LTR; responsive tags caption on phones and overlay from `sm` up.
  Acceptance: Arabic/English at 390/360/1440, tag ≤2 lines, no broken word,
  no intersection with headings/body/CTAs during animation, no overflow.

## Type update 2026-12-15 (supersedes the 2026-12-13 note)

Current shipped type is Poppins (Latin display/body/numerals) + IBM Plex
Sans Arabic (Arabic display/body). STV remains pending a written
commercial webfont/self-host licence and must not be redistributed before
then. Custom brand dropdowns only (no native
select), real WhatsApp glyph, cinematic loader with progress.

## Unified typography & text motion (2026-12-17, binding)

Identity: Italian mafia / gang luxury, black + orange only. Confident, calm,
decisive motion — no word dancing, no bouncing, no orange wash over text.

### Type roles (one face/size/weight/leading per role, any tag)

- Stacks: `--font-heading` = Poppins, Alexandria, IBM Plex Sans Arabic
  (Arabic headings Alexandria); `--font-body` = Poppins, IBM Plex Sans
  Arabic (Arabic body/UI). No STV without a written web licence.
- Roles: `type-display`, `type-title`, `type-card-title`, `type-list-title`
  (dense list rows, 1.125rem), `type-lead`,
  `type-body`, `type-body-sm`, `type-caption`, `eyebrow`,
  `type-button-label`. Same role = same rendering on every template;
  title length never shrinks a title.
- Arabic leading: display 1.32, title 1.42, card/list-title 1.45, lead 1.8,
  body 1.85. Letter-spacing 0 in Arabic.
- Readable floor 13px (`--text-xs` 0.8125rem, `--text-sm` 0.9375rem).
- Owner-directed, never "fix": logo tagline `you imagine, we creat`,
  counters +04 / +121 / +95 / +$120K.

### Five motion categories only

1. Page intro 0.7s. 2. Section heading 0.65s, words once, 45ms stagger,
   no Reveal wrapper around it. 3. Content reveal once (never scrub),
   16px, 0.55s, 60ms stagger, applied by role on every template
   including Work/Pricing/Insights. 4. Interactive 0.18-0.24s, one
   response per button (press scale + shadow/border). 5. Ambient
   limited: logo marquee + background glow only; reading text never
   moves continuously.

- One easing `cubic-bezier(0.16,1,0.3,1)` (`src/lib/motion.ts`).
- Static by declared rule: article body, prices, forms/errors, footer,
  tables.
- Jump/fast scroll/Back/reload/language switch: zero hidden in-viewport
  headings, zero re-hide on scroll-up, zero double motion. SSR/no-JS/
  reduced-motion show complete content.

- iPhone acceptance guards: stats/eyebrow rest on near-black panels
  (`.proof-results`/`.proof-eyebrow`), never orange-on-orange; the logo
  marquee viewport is never masked (iOS Safari blanks masked ancestors
  of wide animated tracks) — edge fades are gradient overlays, the track
  is two explicit groups looping `translate3d(-50%)`; `<html lang/dir>`
  follows presented matches (`src/lib/presented-lang.ts`), not the
  pending URL, so Back never paints the old language in the new dir.

## Unified sections/cards/carousels (2026-12-17, binding)

Hero Welcome card is frozen: design, logo, content, place and identity do
not change in section/card rounds; only spacing and entry rhythm around it.

- Section shells: `SectionShell` (`density: standard|compact`) +
  `section-rhythm` / `section-rhythm-compact` / `section-head`. No legacy
  home/proof-cluster padding overrides; hero bottom spacing is pinned.
- Card family by role, not clones: `card-surface(-soft/-inset)`,
  `card-accent(-soft)`, `panel-surface(-soft)`, `panel-accent(-soft)`,
  `row-surface(-soft)`, `tile-surface`, evidence `Board` texture only where
  identity needs it, ruled stat strips stay unboxed. Radii: row/tile 16,
  card 20, panel 28, pill. Borders: neutral, accent 30%, active primary.
  Surfaces: card, card/60 soft, card/45 inset, black media well. Shadows:
  `--shadow-card/featured/board` only. Padding: `card-pad` / `panel-pad`
  tiers; grids: `grid-cards` gap 16→20px. Labels: `eyebrow`, `badge-solid`,
  `tag-outline`; interactive labels are `btn-chip` only.
- CTA placement: page-level `Cta` 52px, in-card/form `btn-*` 48px,
  filters `btn-chip` 44px. No ad-hoc pill links for the same tier.
- Choreography: section heading once (word stagger capped 180ms), then
  cards once 16px/0.55s, 60ms stagger capped 180ms; jump/Back/reload/
  language show complete content, scroll-up never re-hides. Carousels:
  500ms slide, autoplay only with reason, hover/focus/first-touch/button
  latch pause until Play, `aria-pressed` = actual paused state, in-view
  and tab-hidden gating, reduced-motion = no autoplay. Hover lift is
  `.card-lift` only (-4px, fine pointer), press/focus is the touch/keyboard
  equivalent. Article body, prices, forms, footer stay static.
