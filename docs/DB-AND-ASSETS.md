# DB, types, lint and public assets — state and plan (updated 2026-12-16)

Verified by grep/diff against the repo at main `de88de5` plus the already
present `202612150001_live_state_alignment.sql`. Nothing here was run against
the live database. `supabase/migrations/` is Lovable-managed (`AGENTS.md`):
never add/edit/rename files there by hand.

## Migration apply order (filename order is broken)

| #   | File                                                      | Notes                                                                                                                                                                                                                                   |
| --- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `20261213010009_*.sql` … `20261213011942_*.sql` (5 files) | Base schema, RLS, `private.is_admin/is_editor`. Creates `founders` + `articles.author_id` (removed later).                                                                                                                              |
| 2   | `202612130001_review_fixes.sql`                           | Earlier filename, must run **after** base. Makes `documents` public-read — superseded by #5. Never re-run on live.                                                                                                                      |
| 3   | `202612130002_home_review_fixes.sql`                      | Restores "Three founders…" copy — superseded. Never re-run on live.                                                                                                                                                                     |
| 4   | `20261214063136_*.sql`, `20261214063629_*.sql`            | Pricing/budget tables, contact columns, message-length trigger.                                                                                                                                                                         |
| 5   | `202612150001_live_state_alignment.sql`                   | Idempotent. `media` public, `documents` private, append-only `audit_logs`, guarded drop of `founders`/`articles.author_id`.                                                                                                             |
| 6   | `202612160001_contact_security_admin_grants.sql`          | Encodes former manual `db/contact-security-and-lead-source.sql` + `db/admin-grants.sql`; closes public media-bucket listing.                                                                                                            |
| 7   | `202612160002_admin_email_verified.sql`                   | Verified-email admin match. Read its owner-lockout check before applying to a DB where it has not run.                                                                                                                                  |
| 8   | `202612160003_admin_bind_user_id.sql`                     | Binds `admin_users.user_id` from confirmed auth accounts; drops the user-editable `user_metadata` email branch. Must run after #7.                                                                                                      |
| 9   | `202612160004_grants_site_settings.sql`                   | Public `site_settings` reads limited to brand/contact/seo/analytics; broad grants narrowed.                                                                                                                                             |
| 10  | `202612160005_media_brand_columns.sql`                    | Encodes former manual `db/brand-groups-columns.sql` (`media.brand_*`). Note: `supabase/migrations/README.md` stops at #9 — this table and the root README are the complete order; that file is Lovable-managed and was not hand-edited. |

A plain `supabase db push` / filename-ordered runner applies #2–#3 **before**
the base tables exist and fails (or worse, half-applies). Until the squash
below happens, rebuilds must use the table order above, manually. No file
is renamed or renumbered to fix this: live migration history keys on the
existing versions, so the documented order is the fix, not a rename.

### Archive policy for the 10 `db/` one-offs

The `db/` files stay in place as the audit trail (each carries a STATUS
header); they are not moved into `supabase/migrations/` and not renamed,
because nothing runs them automatically and their headers are the record
of what was applied by hand. Archive = the status table below: a file
marked superseded/encoded is history only and must not be re-run; a
manual-only file is the sole record of that schema/data until a future
migration encodes it (as `202612160001`/`202612160005` did for three of
them). When the squash baseline below is proven, the superseded files
can move to `db/archive/` in the same owner-approved change — not
before, and never the manual-only ones.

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

| File                                            | Status                                 | Evidence                                                                                                                                         |
| ----------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `public-media-private-documents-audit-logs.sql` | Superseded by `202612150001`           | Diff: identical buckets/policies/audit_logs; migration adds founders drop.                                                                       |
| `live-state-drift-2026-12-15.sql`               | Partly superseded                      | Bucket/founders parts in `202612150001`; its 4 redirect rows exist only here.                                                                    |
| `contact-message-length.sql`                    | Superseded by `20261214063629`         | Migration drops the checks and adds the length trigger.                                                                                          |
| `about-us-cleanup.sql`                          | Partly superseded, now guarded         | Section copy + founder media cleanup only here; `author_id`/`founders` statements errored after `202612150001`, now wrapped in existence checks. |
| `admin-grants.sql`                              | Encoded in `202612160001` (2026-12-16) | Content-table write grants + `private` execute grants in no migration; admin writes 42501 without it.                                            |
| `contact-security-and-lead-source.sql`          | Encoded in `202612160001` (2026-12-16) | Revoke anon insert + attribution columns (`intent`, `utm_*`, `gclid`, `event_id`…) in no migration.                                              |
| `brand-groups-columns.sql`                      | Encoded in `202612160005` (2026-12-16) | `media.brand_*` columns; verified applied live that day. Do not re-run the manual file.                                                          |
| `master-audit-pricing-columns.sql`              | **Manual-only**                        | `pricing_plans.deliverables_*` etc. in no migration, absent from types.                                                                          |
| `short-url-redirects.sql`                       | **Manual-only** (data)                 | Redirect rows in no migration.                                                                                                                   |
| `seed.sql`                                      | Fresh rebuild only                     | Never re-run on live; overwrites admin edits.                                                                                                    |

Open question for the owner/Lovable session: which remaining manual-only
files (`master-audit-pricing-columns.sql`, `short-url-redirects.sql`, the
redirect rows in `live-state-drift-2026-12-15.sql`, the copy cleanup in
`about-us-cleanup.sql`) have actually been applied to live? Until
confirmed, types deliberately do **not** claim `deliverables_*` columns.
A rebuild from migrations alone therefore still does not reproduce live
pricing-detail columns or redirect rows — that gap is documented here,
not hidden.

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

## Public assets (`public/` — deleted locally 2026-12-16, `_headers` kept)

`public/` was already removed from GitHub (`a216b28`) after the R2
migration; the local copy still held 1,231 files / 56 MB. Reference
audit before deletion (2026-12-16): every asset path in `src/` resolves
to R2 (`media.triovibe.agency/site/v2/…`, 751 references) except the
logo, which `src/server.ts` serves from the Worker bundle at
`/brand/trio-vibe-logo-v2.svg`, and `/favicon.ico`, which redirects to
it. No test, script or config reads `public/` asset files. The local
asset tree was therefore deleted; `public/_headers` (1 KB, security
headers + `/admin`/`/auth` noindex + static cache policy) is the one
file the deploy still ships from `public/`, so it stays. A stale
`public-min/_headers` duplicate (missing the `/auth` block, referenced
by no config) was left untouched for its owner to remove.
