# Image derivatives — state and backfill plan (2026-12-16)

## What already works

- New admin uploads: the admin UI sends 480/800/1200 WebP+AVIF
  variants with the original; `uploadMedia`
  (src/admin/admin.functions.ts) stores them in R2 under
  `optimized/library/<id>-<width>.<format>` and records them in
  `media.optimized_paths`.
- Rendering: `resolveMedia` (src/lib/media.server.ts) expands
  `optimized_paths` into `webpSrcSet`/`avifSrcSet`, and MediaImage
  emits `<picture>` sources with `sizes`.
- Code-level covers (case studies / articles under
  `/site/v1/.../*.svg`) ship pre-generated `-480`/`-960` variants;
  `localSrcSet`/`localThumb` (src/lib/responsive-image.ts) pick them.

## What is missing

The 87 live images over 1 MB (largest 5.43 MB) are pre-existing
library rows whose `optimized_paths` is empty, so pages serve the
original. Nothing in the repo generates derivatives for existing
rows: there is no image transcoder dependency (no sharp), and the
read path only expands what is already recorded.

## Blocked: backfill needs credentials not available to this change

Generating and publishing derivatives for existing rows requires,
in one job: reading originals from the R2 `trio-vibe-media` bucket,
transcoding 480/800/1200 WebP+AVIF, writing them back to R2, and
updating `media.optimized_paths` with the service-role key. None of
those credentials/bindings are available in this workspace, and
inventing a new upload endpoint for it would widen the attack
surface. Documented as blocked instead.

## Backfill job spec (when run with owner credentials)

1. List `media` rows where `optimized_paths` is empty/`{}` and the
   original is PNG/JPEG/WebP over ~300 KB.
2. For each: download original from R2, transcode widths
   480/800/1200 (skip widths >= original width) to WebP (q80) and
   AVIF (q55), upload to `optimized/library/<id>-<width>.<format>`
   (same naming as uploadMedia).
3. Update `optimized_paths` to `{"480":{"webp":"...","avif":"..."},...}`.
4. Verify a sample page's srcset resolves 200 and page weight drops;
   originals stay for lightbox/zoom.
