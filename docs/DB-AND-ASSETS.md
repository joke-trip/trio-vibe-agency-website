# DB, types, lint and public assets — state and plan (2026-12-15)

Verified by grep/diff against the repo at main `de88de5` plus the already
present `202612150001_live_state_alignment.sql`. Nothing here was run against
the live database. `supabase/migrations/` is Lovable-managed (`AGENTS.md`):
never add/edit/rename files there by hand.

## Migration apply order (filename order is broken)

| # | File | Notes |
|---|---|---|
| 1 | `20261213010009_*.sql` … `20261213011942_*.sql` (5 files) | Base schema, RLS, `private.is_admin/is_editor`. Creates `founders` + `articles.author_id` (removed later). |
| 2 | `202612130001_review_fixes.sql` | Earlier filename, must run **after** base. Makes `documents` public-read — superseded by #5. Never re-run on live. |
| 3 | `202612130002_home_review_fixes.sql` | Restores "Three founders…" copy — superseded. Never re-run on live. |
| 4 | `20261214063136_*.sql`, `20261214063629_*.sql` | Pricing/budget tables, contact columns, message-length trigger. |
| 5 | `202612150001_live_state_alignment.sql` | Idempotent. `media` public, `documents` private, append-only `audit_logs`, guarded drop of `founders`/`articles.author_id`. |

A plain `supabase db push` / filename-ordered runner applies #2–#3 **before**
the base tables exist and fails (or worse, half-applies). Until the squash
below happens, rebuilds must use the table order above, manually.

## Squash / baseline plan (owner + Lovable, not a hand edit)

Do not rename or renumber the applied migrations in place: Lovable/Supabase
migration history keys on those versions, and rewriting them desyncs live.

1. Freeze schema changes; dump live schema (`supabase db dump --schema public,storage`
   or Lovable equivalent) and record row counts + bucket flags + policies.
2. Ask Lovable to create **one new baseline migration** (new timestamp, after
   `202612150001`) that is a no-op on live (`create table if not exists` /
   guarded DDL) but builds the full current schema on an empty DB, encoding
   the manual-only `db/` items below that are confirmed applied on live.
3. Prove it: apply baseline-only to a scratch project, diff schema vs live
   dump (tables, columns, policies, grants, buckets, triggers, functions);
   zero diff is the gate. Then seed + smoke-test admin/contact.
4. Only after that proof, and with owner approval, archive the pre-baseline
   migration files (move out of `supabase/migrations/`, keep in git history)
   and mark the baseline as the starting point in README. If Lovable cannot
   retire old versions, keep the files and keep the apply-order table above —
   a documented order beats a broken history.
5. Regenerate `src/integrations/supabase/types.ts` from live at the same time
   (see Types) so schema, migrations and types land in one change.

## Manual `db/` files — status (each file now carries this header)

| File | Status | Evidence |
|---|---|---|
| `public-media-private-documents-audit-logs.sql` | Superseded by `202612150001` | Diff: identical buckets/policies/audit_logs; migration adds founders drop. |
| `live-state-drift-2026-12-15.sql` | Partly superseded | Bucket/founders parts in `202612150001`; its 4 redirect rows exist only here. |
| `contact-message-length.sql` | Superseded by `20261214063629` | Migration drops the checks and adds the length trigger. |
| `about-us-cleanup.sql` | Partly superseded, now guarded | Section copy + founder media cleanup only here; `author_id`/`founders` statements errored after `202612150001`, now wrapped in existence checks. |
| `admin-grants.sql` | Encoded in `202612160001` (2026-12-16) | Content-table write grants + `private` execute grants in no migration; admin writes 42501 without it. |
| `contact-security-and-lead-source.sql` | Encoded in `202612160001` (2026-12-16) | Revoke anon insert + attribution columns (`intent`, `utm_*`, `gclid`, `event_id`…) in no migration. |
| `brand-groups-columns.sql` | **Manual-only** | `media.brand_*` columns in no migration, absent from types. |
| `master-audit-pricing-columns.sql` | **Manual-only** | `pricing_plans.deliverables_*` etc. in no migration, absent from types. |
| `short-url-redirects.sql` | **Manual-only** (data) | Redirect rows in no migration. |
| `seed.sql` | Fresh rebuild only | Never re-run on live; overwrites admin edits. |

Open question for the owner/Lovable session: which manual-only files have
actually been applied to live? Until confirmed, types deliberately do **not**
claim `brand_*` / `deliverables_*` / attribution columns.

## Types (`src/integrations/supabase/types.ts`)

Hand-aligned 2026-12-15 with `202612150001` (the only safe, evidenced delta):
removed `founders` table, `articles.author_id` (Row/Insert/Update +
relationship), added `audit_logs` exactly as that migration defines it
(`metadata: Json`, `ip_address: string | null`, append-only is a DB trigger,
not a type). Grep proof: no `Tables<"founders">`, `from("founders")` or
`.author_id` readers in `src/`; the one `author_id: null` in
`src/lib/fallback-content.ts` is cast `as unknown as Tables<"articles">[]`
and is harmless dead data for the lib owner to drop. This file is
generator-shaped: prefer `supabase gen types` from live over hand edits, and
regenerate after any manual-only file is confirmed applied.

## Lint (measured 2026-12-15, `npx eslint . -f json`)

10,379 errors / 3 warnings over 220 files; 10,361 (99.8%) are
`prettier/prettier` formatting, not code defects. Real findings: 16
`no-explicit-any`, 3 `react-refresh/only-export-components`, 1
`no-useless-escape`, 1 `no-control-regex`. Largest: `src/lib/og-case-gallery.ts`
3,719, `types.ts` 1,292 (generated, no-semicolon style vs `.prettierrc`
`semi: true`), `src/lib/og-case-sections.ts` 994.

- The 46 deleted UI stubs contributed **0** lint errors; deleting them is
  dead-code removal, not a lint fix.
- `types.ts` was **not** reformatted: hand-formatting a generated file is
  reverted by the next regeneration. Correct fix (config owner, outside this
  axis): add `src/integrations/supabase/types.ts` to eslint `ignores` and
  `.prettierignore` (like `routeTree.gen.ts` already is in `.prettierignore`),
  or pipe `gen types` output through prettier in the regen step.
- The remaining ~9k prettier errors are one mechanical `prettier --write`
  over `src/lib` etc. — a repo-wide formatting commit owned by whoever owns
  those files, best done alone so it does not bury real diffs. Not done here.

## Deleted UI stubs (2026-12-15)

46 identical 139-byte files in `src/components/ui/` (`export {};` plus a
"removed in final cleanup" comment — the shadcn templates were already
emptied, the files remained): accordion, alert, alert-dialog, aspect-ratio,
avatar, badge, breadcrumb, button, calendar, card, carousel, chart, checkbox,
collapsible, command, context-menu, dialog, drawer, dropdown-menu, form,
hover-card, input, input-otp, label, menubar, navigation-menu, pagination,
popover, progress, radio-group, resizable, scroll-area, select, separator,
sheet, sidebar, skeleton, slider, sonner, switch, table, tabs, textarea,
toggle, toggle-group, tooltip. Evidence: per-name grep for
`components/ui/<name>` and relative imports across all of `src/` returned zero
importers for every one; the 14 remaining `ui/` files are the real components.
`components.json` still points the shadcn CLI at `@/components/ui`, so any of
these can be re-added on demand. Recorded in `docs/restructure/DELETED.md`.

## Public assets (`public/`, read-only in this axis — nothing deleted)

Measured: 1,231 files, 55,853,286 bytes (53.3 MiB). 1,228 are `.svg`
(51.0 MiB) and 1,207 of those are wrappers around a base64-embedded WebP
raster (`<image href="data:image/webp;base64,…">`), i.e. photos paying the
~33% base64 tax plus SVG overhead, with no responsive variants from the file
itself. Largest single file: `case-studies/proenglish-uae/reel.b64.txt`
(2.23 MiB).

- `reel.b64.txt` is **used, do not delete**: `src/lib/case-studies-detail.ts`
  sets it as the ProEnglish case `video`, and the case route fetches it,
  `atob`-decodes to an MP4 blob on first play (text-only push path). Proper
  fix (owner/code axis): ship a real `.mp4`/`.webm` (or Supabase `media`
  bucket URL) and stream it — saves ~0.56 MiB of base64 overhead and enables
  range requests/seeking instead of full download-then-decode.
- SVG-wrapper extraction (asset axis, needs visual QA per image): decode each
  embedded WebP to a plain `.webp`, generate the responsive widths the site
  already requests, update the `src/lib` galleries that reference the `.svg`
  paths. Expected saving ≈ 25% of the 51 MiB before any recompression.
  Do it case-study by case-study (kanera 13 MiB, mon-me 8.1 MiB, kgy 6.1 MiB
  first), never as a blind bulk rename — references are string paths.
- Until then: these are static, cacheable files; the cost is repo/deploy
  size and per-image bytes, not server load. No unused file was proven in
  this axis, so none was removed.
