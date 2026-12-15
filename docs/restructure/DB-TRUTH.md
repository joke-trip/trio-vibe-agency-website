# DB truth (stage 5)

- DB rows win; code fallback only fills missing/empty fields (sections, sectors, articles).
- Pricing ranges have one source: `src/lib/pricing-ranges.ts` (Launch 250–800/project, Growth 400–1,200/month, Partner 1,000–3,000/month).
- Shell degrades to fallback settings/sectors if Supabase is unreachable.
- Do NOT rerun full `db/seed.sql` on the live DB: it overwrites admin edits. Use insert-only missing-row seeding, back up settings/pricing first, upload storage objects before media rows.
- Bucket order warning: never rerun migration 202612130001/0002 after the public-media/private-documents + About cleanup SQL; they reopen documents and resurrect removed founder copy.
- Live proof still required from owner session: table counts, policies, publishable-key refusal, admin edit visible, real contact lead. Not claimed here.
- 2026-12-15: `202612150001_live_state_alignment.sql` now encodes live state
  (media public, documents private, append-only audit_logs, founders +
  articles.author_id dropped when empty). Manual `db/` files: several are
  superseded by migrations, several remain manual-only (admin grants, contact
  security, brand/pricing columns, redirects) — status table and squash plan
  in `docs/DB-AND-ASSETS.md`. Filename order is not apply order.
