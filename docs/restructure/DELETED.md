# Deleted files

No file is deleted without a row here: path, category, and grep/import evidence.

## Stage 6

- No content/link-bearing file deleted in this pass; dead-file candidates require import-graph confirmation before deletion (recorded, not removed blindly).
- `!important` in styles.css: 58 (was ~65 at baseline).

## 2026-12-15 — empty shadcn UI stubs

46 identical 139-byte `export {};` stubs identified for deletion from `src/components/ui/` (snapshot push cannot delete; remote removal pending a deletion-capable commit)
(accordion … tooltip; full list in `docs/DB-AND-ASSETS.md`). Category: dead
template files. Evidence: per-name grep for `components/ui/<name>` and
relative imports across `src/` — zero importers for each; 14 real `ui/`
components remain. Re-add any via shadcn CLI (`components.json` unchanged).
