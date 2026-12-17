// Kept out of brand-character.tsx so Fast Refresh only sees the
// component there.
/** Intrinsic sizes of the /site/v2/brand assets on R2, so every <img>
 * reserves its real aspect ratio before load (no CLS, no distortion).
 * Values are the actual file dimensions (verified 2026-12-17 against
 * media.triovibe.agency; 11 entries previously recorded an upscaled
 * size with the same aspect ratio). */
export const BRAND_IMAGE_DIMS: Record<string, { width: number; height: number }> = {
  "https://media.triovibe.agency/site/v2/brand/briefcase-growth.webp": { width: 640, height: 461 },
  "https://media.triovibe.agency/site/v2/brand/bullet-target.webp": { width: 530, height: 640 },
  "https://media.triovibe.agency/site/v2/brand/chess-queen.webp": { width: 300, height: 640 },
  "https://media.triovibe.agency/site/v2/brand/detective-hero.webp": { width: 533, height: 640 },
  "https://media.triovibe.agency/site/v2/brand/detective-pointing.webp": {
    width: 488,
    height: 640,
  },
  "https://media.triovibe.agency/site/v2/brand/detective-thinking.webp": {
    width: 624,
    height: 640,
  },
  "https://media.triovibe.agency/site/v2/brand/detective-board.webp": { width: 599, height: 640 },
  "https://media.triovibe.agency/site/v2/brand/detective-casefile.webp": {
    width: 515,
    height: 640,
  },
  "https://media.triovibe.agency/site/v2/brand/detective-chatbot.webp": { width: 442, height: 479 },
  "https://media.triovibe.agency/site/v2/brand/detective-gun.webp": { width: 461, height: 640 },
  "https://media.triovibe.agency/site/v2/brand/detective-phone.webp": { width: 602, height: 640 },
  "https://media.triovibe.agency/site/v2/brand/detective-walking.webp": { width: 445, height: 640 },
  "https://media.triovibe.agency/site/v2/brand/evidence-board.webp": { width: 527, height: 512 },
  "https://media.triovibe.agency/site/v2/brand/fingerprint-evidence.webp": {
    width: 480,
    height: 442,
  },
  "https://media.triovibe.agency/site/v2/brand/detective-approaching.webp": {
    width: 276,
    height: 760,
  },
  "https://media.triovibe.agency/site/v2/brand/detective-confident.webp": {
    width: 346,
    height: 760,
  },
  "https://media.triovibe.agency/site/v2/brand/detective-folder.webp": { width: 418, height: 760 },
  "https://media.triovibe.agency/site/v2/brand/detective-inspecting.webp": {
    width: 585,
    height: 760,
  },
  "https://media.triovibe.agency/site/v2/brand/detective-lapel.webp": { width: 274, height: 760 },
  "https://media.triovibe.agency/site/v2/brand/detective-leaving.webp": { width: 312, height: 760 },
  "https://media.triovibe.agency/site/v2/brand/detective-magnifier.webp": {
    width: 282,
    height: 760,
  },
  "https://media.triovibe.agency/site/v2/brand/detective-mobile.webp": { width: 310, height: 760 },
  "https://media.triovibe.agency/site/v2/brand/detective-notes.webp": { width: 497, height: 760 },
  "https://media.triovibe.agency/site/v2/brand/detective-presenting.webp": {
    width: 229,
    height: 760,
  },
  "https://media.triovibe.agency/site/v2/brand/detective-stop.webp": { width: 274, height: 760 },
  "https://media.triovibe.agency/site/v2/brand/prop-briefcase.webp": { width: 472, height: 480 },
  "https://media.triovibe.agency/site/v2/brand/prop-camera.webp": { width: 590, height: 480 },
  "https://media.triovibe.agency/site/v2/brand/prop-envelope.webp": { width: 597, height: 433 },
  "https://media.triovibe.agency/site/v2/brand/prop-exhibit-tag.webp": { width: 779, height: 480 },
  "https://media.triovibe.agency/site/v2/brand/prop-fedora.webp": { width: 798, height: 480 },
  "https://media.triovibe.agency/site/v2/brand/prop-folder.webp": { width: 454, height: 480 },
  "https://media.triovibe.agency/site/v2/brand/prop-key.webp": { width: 834, height: 301 },
  "https://media.triovibe.agency/site/v2/brand/prop-magnifier.webp": { width: 571, height: 480 },
  "https://media.triovibe.agency/site/v2/brand/prop-map.webp": { width: 678, height: 480 },
  "https://media.triovibe.agency/site/v2/brand/prop-microphone.webp": { width: 256, height: 480 },
  "https://media.triovibe.agency/site/v2/brand/prop-stamp.webp": { width: 335, height: 480 },
  "https://media.triovibe.agency/site/v2/brand/prop-stopwatch.webp": { width: 323, height: 480 },
  "https://media.triovibe.agency/site/v2/brand/prop-telephone.webp": { width: 746, height: 480 },
  "https://media.triovibe.agency/site/v2/brand/prop-typewriter.webp": { width: 726, height: 480 },
};

/**
 * Responsive derivatives for the brand characters/props. Display widths
 * in code are 28-260px, so 240w/480w WebP (q80, the uploadMedia
 * precedent) cover DPR 1-2 and the original stays the largest srcSet
 * entry. Files are generated and listed in
 * ~/workspace/trio-vibe-brand-derivatives/manifest.json with their R2
 * target keys (site/v2/brand/<name>-<width>.webp, bucket
 * trio-vibe-media); widths >= the original, or not smaller in bytes,
 * were skipped, so each asset lists exactly the widths that exist.
 *
 * NOT YET UPLOADED: this workspace has no R2 write credentials (see
 * docs/image-derivatives-backfill.md), so the flag stays false and no
 * srcSet points at a 404. After uploading the manifest files to R2 and
 * verifying a sample URL returns 200, flip this one boolean.
 */
export const BRAND_DERIVATIVES_PUBLISHED = false;

export const BRAND_DERIVATIVE_WIDTHS: Record<string, number[]> = {
  "https://media.triovibe.agency/site/v2/brand/briefcase-growth.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/bullet-target.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/chess-queen.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/detective-hero.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/detective-pointing.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/detective-thinking.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/detective-board.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/detective-casefile.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/detective-chatbot.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/detective-gun.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/detective-phone.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/detective-walking.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/evidence-board.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/fingerprint-evidence.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/detective-approaching.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/detective-confident.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/detective-folder.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/detective-inspecting.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/detective-lapel.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/detective-leaving.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/detective-magnifier.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/detective-mobile.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/detective-notes.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/detective-stop.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/prop-briefcase.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/prop-camera.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/prop-envelope.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/prop-exhibit-tag.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/prop-fedora.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/prop-folder.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/prop-key.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/prop-magnifier.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/prop-map.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/prop-microphone.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/prop-stamp.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/prop-stopwatch.webp": [240],
  "https://media.triovibe.agency/site/v2/brand/prop-telephone.webp": [240, 480],
  "https://media.triovibe.agency/site/v2/brand/prop-typewriter.webp": [240, 480],
};

/** srcSet for a brand asset, or undefined while derivatives are not
 * published / none exist for the asset (caller then serves src only). */
export function brandSrcSet(src: string): string | undefined {
  if (!BRAND_DERIVATIVES_PUBLISHED) return undefined;
  const widths = BRAND_DERIVATIVE_WIDTHS[src];
  const dims = BRAND_IMAGE_DIMS[src];
  if (!widths?.length || !dims || !src.endsWith(".webp")) return undefined;
  const stem = src.slice(0, -".webp".length);
  return [...widths.map((w) => `${stem}-${w}.webp ${w}w`), `${src} ${dims.width}w`].join(", ");
}
