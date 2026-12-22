// Exact public-site migration preview for dark-media-agency.net.
// Pages and assets are stored in the existing MEDIA_BUCKET R2 bucket under
// dark-media-exact/v1/. The original HTML/CSS/JS is served unchanged except
// that the original origin is rewritten to the preview origin so internal
// links, canonicals and assets stay inside the preview.
import logoSvg from "../assets/trio-vibe-dark-style-logo.svg?raw";
import faviconSvg from "../assets/trio-vibe-dark-style-favicon.svg?raw";
import {
  ICON_180_BASE64,
  ICON_192_BASE64,
  ICON_32_BASE64,
  ICON_512_BASE64,
  OG_SHARE_BASE64,
} from "./trio-logo-assets";
import { RAMADAN_GUIDE_PDF_BASE64 } from "./ramadan-guide-pdf";
import { RAMADAN_COVER_WEBP_BASE64 } from "./ramadan-guide-cover";

const PREFIX = "dark-media-exact/v1/";
// New Trio gang guide cover at a unique path; the old Dark Media green
// cover URL was cached immutable, so it is blocked and never reused.
const RAMADAN_COVER_PATH = "/assets/img/blog/trio-ramadan-operation-2027-cover-20261222.webp";
const OLD_RAMADAN_COVER_PATH = "/assets/img/blog/ramadan-marketing-playbook-2027-cover.webp";

// Owner-approved logo swap: the exact original Trio Vibe logo shape and
// colors, only scaled/fitted into Dark Media placements. The original
// .brand/.brand__mark + intro .mark/.sl animation hooks/timing are kept.
// Asset paths stay identical so every template, favicon, manifest, OG and
// JSON-LD reference resolves to the original Trio Vibe logo.
// Unique, never-before-used Trio logo paths. The old Dark Media logo URLs
// were served immutable for a year, so reusing them pinned the old logo in
// browsers; these paths cannot collide with any cached old asset.
const TRIO_LOGO_PATH = "/assets/img/trio-vibe-logo-v2-20261222.svg";
const TRIO_FAVICON_PATH = "/assets/img/trio-vibe-favicon-v2-20261222.svg";
const TRIO_OG_PATH = "/assets/img/trio-vibe-og-v2-20261222.jpg";
const LOGO_PNG: Record<string, string> = {
  "/assets/img/trio-vibe-favicon-32-v2-20261222.png": ICON_32_BASE64,
  "/assets/img/trio-vibe-apple-touch-v2-20261222.png": ICON_180_BASE64,
  "/assets/img/trio-vibe-logo-192-v2-20261222.png": ICON_192_BASE64,
  "/assets/img/trio-vibe-logo-512-v2-20261222.png": ICON_512_BASE64,
};
// Old Dark Media logo asset URLs: no longer served at all on the preview.
const REMOVED_OLD_LOGO_PATHS = new Set([
  "/assets/img/logo.svg",
  "/assets/img/favicon.svg",
  "/assets/img/favicon-32.png",
  "/assets/img/apple-touch-icon.png",
  "/assets/img/logo-192.png",
  "/assets/img/logo-512.png",
  "/assets/img/og-share.jpg",
  "/assets/img/trio-vibe-original-logo-20261222.svg",
  "/assets/img/trio-vibe-favicon-20261222.svg",
  "/assets/img/trio-vibe-favicon-32-20261222.png",
  "/assets/img/trio-vibe-apple-touch-20261222.png",
  "/assets/img/trio-vibe-logo-192-20261222.png",
  "/assets/img/trio-vibe-logo-512-20261222.png",
  "/assets/img/trio-vibe-og-20261222.jpg",
]);

function base64Response(b64: string, type: string, head: boolean): Response {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const headers = previewHeaders(type);
  headers.set("content-length", String(bytes.length));
  return new Response(head ? null : bytes, { headers });
}

// Owner update: tagline removed from logo, trio keeps original orange,
// vibe is white; same shape/font. Placements fit exact 3328x688 aspect,
// duplicate name/sub text hidden, animation hooks/timing unchanged.
const ORIGINAL_LOGO_CSS =
  "<style data-trio-original-logo>" +
  ".brand__mark use,.boot .sl use{x:573px;y:2008px;width:3328px;height:688px}.boot .sl svg{width:100%;height:100%}" +
  ".brand__mark{width:142px!important;height:29px!important;flex:0 0 auto!important}" +
  ".brand--lg .brand__mark{width:194px!important;height:40px!important}" +
  ".brand__name,.brand__sub{display:none!important}" +
  ".boot .mark{width:min(82vw,560px)!important;aspect-ratio:3328/688!important}" +
  "@media(max-width:480px){.brand__mark{width:128px!important;height:26px!important}.brand--lg .brand__mark{width:168px!important;height:35px!important}}" +
  "</style>";

function swapLogoText(text: string): string {
  const withCss = text.includes("</head>")
    ? text.replace("</head>", `${ORIGINAL_LOGO_CSS}</head>`)
    : text;
  return withCss
    // Point every old Dark Media logo reference (any ?v= cache query) at the
    // unique Trio paths so no cached old logo can ever be reused.
    .replace(/\/assets\/img\/logo\.svg(\?v=[^"#\s]*)?/g, TRIO_LOGO_PATH)
    .replace(/\/assets\/img\/favicon\.svg(\?v=[^"#\s]*)?/g, TRIO_FAVICON_PATH)
    .replace(
      /\/assets\/img\/favicon-32\.png(\?v=[^"#\s]*)?/g,
      "/assets/img/trio-vibe-favicon-32-v2-20261222.png",
    )
    .replace(
      /\/assets\/img\/apple-touch-icon\.png(\?v=[^"#\s]*)?/g,
      "/assets/img/trio-vibe-apple-touch-v2-20261222.png",
    )
    .replace(/\/assets\/img\/logo-192\.png(\?v=[^"#\s]*)?/g, "/assets/img/trio-vibe-logo-192-v2-20261222.png")
    .replace(/\/assets\/img\/logo-512\.png(\?v=[^"#\s]*)?/g, "/assets/img/trio-vibe-logo-512-v2-20261222.png")
    .replace(/\/assets\/img\/og-share\.jpg(\?v=[^"#\s]*)?/g, TRIO_OG_PATH)
    // Explicit SVG geometry attributes: Safari/iOS ignores CSS geometry
    // properties (x/y/width/height) on <use>, which left the logo invisible
    // there while Chromium rendered it. Attributes work everywhere and keep
    // the original Dark Media animation hooks/timing unchanged.
    .replaceAll(
      `<use href="${TRIO_LOGO_PATH}#m"/>`,
      `<use href="${TRIO_LOGO_PATH}#m" x="573" y="2008" width="3328" height="688"/>`,
    )
    .replace(/\/assets\/js\/intro\.js(\?v=[^"#\s]*)?/g, "/assets/js/intro.js?v=trio-online-20261222")
    .replaceAll(
      `use href="' + href + '"/></svg>`,
      `use href="' + href + '" x="573" y="2008" width="3328" height="688"/></svg>`,
    )
    // Dark Media placements hard-code a square viewBox; point them at the
    // original logo's exact viewBox so it is fitted, never squeezed.
    .replaceAll('viewBox="0 0 1278 1284"', 'viewBox="573 2008 3328 688"')
    .replaceAll("viewBox=\\\"0 0 1278 1284\\\"", 'viewBox=\\"573 2008 3328 688\\"')
    .replaceAll('brand__name">DARK MEDIA<', 'brand__name">TRIO VIBE<')
    .replaceAll('brand__sub">Creative Agency<', 'brand__sub"><')
    .replaceAll('brand__sub">Cairo, since 2017<', 'brand__sub"><')
    .replaceAll('brand__sub">للإبداع الرقمي<', 'brand__sub"><')
    .replaceAll('brand__sub">القاهرة، منذ ٢٠١٧<', 'brand__sub"><')
    .replaceAll("DARK_MEDIA://CAIRO", "TRIO_VIBE://CAIRO")
    .replaceAll("'BUILT IN THE DARK.'", "'TRIO'")
    .replaceAll("'DESIGNED TO STAND OUT.'", "'VIBE.'");
}

// Owner-approved identity swap (2026-12-22): Dark Media -> Trio Vibe
// everywhere in served text. Email/social are the exact old Trio Vibe
// values (triiovibe@gmail.com from contact form, Facebook Page from
// src/lib/social.ts, Instagram @triio_vibe). No Trio TikTok/X/Threads/
// LinkedIn exists, so those Dark links are removed, never invented.
// Domain triovibe.agency, Arabic name تريو فايب.
const TRIO_EMAIL = "triiovibe@gmail.com";
const TRIO_FACEBOOK = "https://www.facebook.com/profile.php?id=61591493924708";
const TRIO_INSTAGRAM = "https://www.instagram.com/triio_vibe/";

export function swapIdentityText(text: string, previewOrigin: string): string {
  // Protect the preview hostname (contains dark-media-...) from replacement.
  const PLACEHOLDER = "\u0000PREVIEW_ORIGIN\u0000";
  let out = text.split(previewOrigin).join(PLACEHOLDER);
  out = out
    // All contact numbers -> old Trio number 01094262726
    // (+201094262726 in tel/wa.me/international contexts).
    .replace(/wa\.me\/\+?20\d{10}/g, "wa.me/201094262726")
    .replace(/api\.whatsapp\.com\/send\?phone=\+?20\d{10}/g, "api.whatsapp.com/send?phone=201094262726")
    .replace(/tel:\+?20\d{10}/g, "tel:+201094262726")
    .replace(/tel:01\d{9}/g, "tel:+201094262726")
    .replaceAll("+201004465716", "+201094262726")
    .replaceAll("201004465716", "201094262726")
    .replaceAll("+20 100 446 5716", "+20 109 426 2726")
    .replaceAll("0100 446 5716", "0109 426 2726")
    .replaceAll("01004465716", "01094262726")
    // Remove X/TikTok social anchors + twitter:site meta (no Trio accounts).
    .replace(/<a\b[^>]*href="https:\/\/(?:www\.)?(?:x\.com\/Dark_Media_SMMA|tiktok\.com\/@dark_media_agency)\/?"[^>]*>[\s\S]*?<\/a>/g, "")
    .replace(/<meta name="twitter:site" content="@Dark_Media_SMMA">/g, "")
    // Owner update (2026-12-22): remove LinkedIn and GitHub everywhere —
    // social anchors/icons, JSON-LD sameAs, meta and bare references.
    .replace(/<a\b[^>]*href="https:\/\/(?:www\.)?(?:linkedin\.com|github\.com)\/[^"]*"[^>]*>[\s\S]*?<\/a>/gi, "")
    .replace(/<meta\b[^>]*content="[^"]*(?:linkedin\.com|github\.com)[^"]*"[^>]*>/gi, "")
    // JSON-LD sameAs entries for removed accounts.
    .replace(/"https:\/\/(?:x\.com\/Dark_Media_SMMA|www\.tiktok\.com\/@dark_media_agency|(?:www\.)?linkedin\.com\/[^"]*|(?:www\.)?github\.com\/[^"]*)",?/g, "")
    .replace(/"sameAs":\[\],?/g, "")
    .replace(/,\s*([}\]])/g, "$1")
    // Remaining bare URLs / textual mentions (e.g. hosting article).
    .replace(/https:\/\/(?:www\.)?(?:linkedin\.com|github\.com)\/[^\s"'<]+/gi, "")
    .replace(/deployed from GitHub/gi, "deployed from a code repository")
    .replace(/تُنشر من GitHub/g, "تُنشر من مستودع الكود")
    .replace(/\bLinkedIn\b/g, "professional platforms")
    .replace(/\bGitHub\b/g, "code repository")
    // Owner update (2026-12-22): visible email and mailto must both be
    // triiovibe@gmail.com; remove the Mohamed-Abdallah partnership
    // contact block entirely. Visible emails are split across span/wbr
    // tags, so plain text replacement missed them.
    .replace(
      /<li><a href="mailto:Mohamed-Abdallah@[^"]*">[\s\S]*?<\/a><\/li>/g,
      "",
    )
    .replace(
      /<span class="email" dir="ltr"><span>contact@<\/span><wbr><span><span class="nw">dark-media-agency\.net<\/span><\/span><\/span>/g,
      `<span class="email" dir="ltr">${TRIO_EMAIL}</span>`,
    )
    .replaceAll("Mohamed-Abdallah@dark-media-agency.net", "")
    .replaceAll("Mohamed-Abdallah@triovibe.agency", "")
    .replaceAll("contact@triovibe.agency", TRIO_EMAIL)
    // Exact contact/social replacements.
    .replaceAll("contact@dark-media-agency.net", TRIO_EMAIL)
    .replace(/https:\/\/(?:www\.)?facebook\.com\/DarkMediaSMMA\/?/g, TRIO_FACEBOOK)
    .replace(/https:\/\/(?:www\.)?instagram\.com\/dark_media_smma\/?/g, TRIO_INSTAGRAM)
    .replaceAll("@dark_media_smma", "@triio_vibe")
    .replaceAll("dark_media_smma", "triio_vibe")
    // Ramadan guide cover -> new Trio cover everywhere (article, OG,
    // JSON-LD, list thumbnails), same placement/presentation.
    .replaceAll(
      "ramadan-marketing-playbook-2027-cover.webp",
      "trio-ramadan-operation-2027-cover-20261222.webp",
    )
    // Filename with old name -> Trio filename (served via alias below).
    .replaceAll("hostinger-partner-dark-media.webp", "hostinger-partner-trio-vibe.webp")
    // Domain + name variants, longest first.
    .replaceAll("dark-media-agency.net", "triovibe.agency")
    .replaceAll("Dark Media Creative Agency", "Trio Vibe")
    .replaceAll("Dark Media Agency", "Trio Vibe")
    .replaceAll("دارك ميديا", "تريو فايب")
    .replaceAll("DARK MEDIA", "TRIO VIBE")
    .replaceAll("Dark Media", "Trio Vibe")
    .replaceAll("dark media", "trio vibe")
    .replaceAll("DarkMedia", "TrioVibe")
    .replaceAll("darkmedia", "triovibe")
    .replaceAll("Dark_Media", "Trio_Vibe")
    .replaceAll("dark_media", "trio_vibe")
    .replaceAll("dark-media", "trio-vibe");
  // Canonical/OG/hreflang point at final domain; internal navigation
  // (already rewritten to preview origin) stays on the preview.
  out = out
    .replace(/(<link rel="canonical" href=")(?:https:\/\/[^/"]+|\u0000PREVIEW_ORIGIN\u0000)/g, "$1https://triovibe.agency")
    .replace(/(<link rel="alternate" hreflang="[^"]+" href=")(?:https:\/\/[^/"]+|\u0000PREVIEW_ORIGIN\u0000)/g, "$1https://triovibe.agency")
    .replace(/(<meta property="og:url" content=")(?:https:\/\/[^/"]+|\u0000PREVIEW_ORIGIN\u0000)/g, "$1https://triovibe.agency")
    .replace(/(<meta property="og:image" content=")(?:https:\/\/[^/"]+|\u0000PREVIEW_ORIGIN\u0000)/g, "$1https://triovibe.agency");
  return out.split(PLACEHOLDER).join(previewOrigin);
}

// Owner update (2026-12-22): keep every animation exactly as-is, but
// change every green accent to Trio logo orange (#f17f21 primary,
// #d96a35 secondary). Covers signal dots/sparks, discount-bar dot,
// hover/focus, borders, icons, charts, badges, CSS variables, inline
// SVG fills/strokes, JS/canvas particles and loading accents.
// Intentionally untouched: client photos/logos/content images (binary,
// never rewritten), the WhatsApp brand icon, and the macOS traffic-light
// dot (#28c840) in the browser-chrome mock.
const GREEN_TO_ORANGE: Array<[RegExp, string]> = [
  [/#28e98c/gi, "#f17f21"],
  [/40\s*,\s*233\s*,\s*140/g, "241,127,33"],
  [/#0fa863/gi, "#d96a35"],
  [/#0a7a48/gi, "#d96a35"],
  [/#0a5c37/gi, "#b34d1f"],
  [/#9dffcf/gi, "#ffd2a8"],
  [/#b8ffd9/gi, "#ffd2a8"],
  [/#7ff0bd/gi, "#ffb877"],
  [/#d8f5e6/gi, "#ffd9b8"],
  [/rgba\(\s*160\s*,\s*255\s*,\s*240/g, "rgba(255,190,140"],
  [/rgba\(\s*150\s*,\s*245\s*,\s*200/g, "rgba(255,180,120"],
  // Dark green accent surfaces -> warm dark orange-brown equivalents.
  [/#0d2117/gi, "#241207"],
  [/#0a1f14/gi, "#1f1006"],
  [/#24322b/gi, "#33241a"],
  [/#1f2a24/gi, "#2b1d13"],
  [/#1d2621/gi, "#2a211c"],
  [/#04120b/gi, "#140b04"],
  [/#04140b/gi, "#140b04"],
  [/#021108/gi, "#140b04"],
  [/#06100b/gi, "#140b04"],
  [/#07100b/gi, "#100a06"],
  [/rgba\(\s*4\s*,\s*18\s*,\s*11/g, "rgba(20,11,4"],
  // Pale green-white spark/dot tints -> warm ivory, same lightness.
  [/#eafff4/gi, "#fff1e4"],
  [/#f3fff8/gi, "#fff6ec"],
  [/#f4fff9/gi, "#fff6ec"],
  [/#e4efe9/gi, "#f3e9df"],
  // Silver-green glow triplet -> warm glow.
  [/--gl:\s*226\s*,\s*232\s*,\s*228/g, "--gl:242,226,212"],
];

export function swapGreenAccentText(text: string): string {
  let out = text;
  for (const [pattern, replacement] of GREEN_TO_ORANGE)
    out = out.replace(pattern, replacement);
  return out;
}

// Owner update (2026-12-22): no office/branches yet — remove every
// branch/office presence comprehensively. Branch routes return 410,
// footer/section/counter/FAQ branch claims are removed or rewritten as
// remote/online, JSON-LD location/address/map data is stripped, and
// sitemap branch entries are dropped. Generic article/client mentions of
// a client's own branches (inventory, POS, local SEO) stay untouched.
export function stripBranchesText(text: string): string {
  let out = text;
  // Guarded structural removals: unguarded lazy scans over large pages
  // blow the Worker CPU budget (1102), so only run when markers exist.
  if (out.includes("<urlset"))
    out = out.replace(/<url>(?:(?!<\/url>)[\s\S])*?\/branches\/(?:(?!<\/url>)[\s\S])*?<\/url>\s*/g, "");
  if (out.includes("ftr__branches"))
    out = out.replace(
      /<div class="ftr__col ftr__col--wide">\s*<h2 class="ftr__h">(?:Branches|الفروع)<\/h2>[\s\S]*?<\/ul>\s*<\/div>/g,
      "",
    );
  if (out.includes("branch-grid"))
    out = out.replace(
      /<section class="sec">\s*<div class="wrap">\s*<div class="sh "[^>]*><h2 class="sh__t">(?:Three branches in Cairo\.|ثلاثة فروع في القاهرة\.)<\/h2>[\s\S]*?<\/section>/g,
      "",
    );
  out = out
    // Branch counter stat.
    .replace(
      /<div class="stat"[^>]*><dt>(?:branches across Cairo|فروع في القاهرة الكبرى)<\/dt><dd>[^<]*<\/dd><\/div>/g,
      "",
    )
    // FAQ: offices question -> remote working question (visible + JSON-LD).
    .replaceAll("Where are your offices?", "How do we meet?")
    .replaceAll("أين تقع مكاتبكم؟", "كيف نجتمع؟")
    .replace(
      /We have three branches in Cairo:[\s\S]{0,400}?opening hours\. Customer service answers/g,
      "We work fully online and meet over video calls from wherever you are. Customer service answers",
    )
    .replace(
      /لدينا ثلاثة فروع في القاهرة: شارع عباس العقاد بمدينة نصر، و٢٩ شارع الزيني بحدائق القبة، وعماير قريش بمدينة نصر\. وفي صفحة كل فرع عنوانه وخريطته ومواعيد عمله\. وخدمة العملاء متاحة/g,
      "نعمل أونلاين بالكامل ونجتمع عبر مكالمات الفيديو من أي مكان. وخدمة العملاء متاحة",
    )
    // Meta description branch sentence.
    .replaceAll(" Three branches in Cairo.", "")
    .replaceAll(" ثلاثة فروع في القاهرة.", "")
    // About/home own-branch claims -> remote wording.
    .replaceAll(
      "with three branches in Cairo and clients",
      "with clients",
    )
    .replaceAll("لنا ثلاثة فروع في القاهرة، وعملاؤنا", "عملاؤنا")
    .replaceAll(
      "From one laptop to three branches.",
      "From one laptop to a team around the world.",
    )
    .replaceAll(
      "من لابتوب واحد إلى ثلاثة فروع.",
      "من لابتوب واحد إلى فريق حول العالم.",
    )
    .replaceAll(
      "three branches in Cairo and our own systems",
      "our own systems",
    )
    .replaceAll("وثلاثة فروع في القاهرة، وأنظمتنا", "وأنظمتنا")
    .replaceAll(
      "online or at one of our three branches in Cairo,",
      "online,",
    )
    .replaceAll("أونلاين أو في أحد فروعنا الثلاثة في القاهرة،", "أونلاين،")
    // Meeting-type option: visit a branch.
    .replace(/<option value="office">[^<]*<\/option>/g, "")
    // Booking confirmation strings: no address to send.
    .replaceAll(
      "send you the meeting link or the address.",
      "send you the meeting link.",
    )
    .replaceAll(
      "ونرسل لك بعدها رابط المقابلة أو العنوان.",
      "ونرسل لك بعدها رابط المقابلة.",
    )
    // Office hours -> working hours.
    .replaceAll("Office hours", "Working hours")
    // Intro ticker branch segment (intro.js).
    .replace(/<span class="k">3<\/span> branches\s*/g, "")
    .replace(/<span class="k">٣<\/span> فروع ·\s*/g, "")
    // fx.js hover selector.
    .replaceAll(".branch, ", "")
    // JSON-LD branch LocalBusiness entities (contact pages).
    .replace(
      /,?\{"@type":\["ProfessionalService","LocalBusiness"\],"@id":"[^"]*\/branches\/[^"]*"[\s\S]*?\}(?=,\{"@type"|\]\})/g,
      "",
    )
    // JSON-LD: strip location/subOrganization/address/geo/hasMap/hours
    // and Google Maps sameAs entries.
    .replace(/"location":\[[^\]]*\],?/g, "")
    .replace(/"subOrganization":\[[^\]]*\],?/g, "")
    .replace(/"address":\{"@type":"PostalAddress"[^}]*\},?/g, "")
    .replace(/"geo":\{[^}]*\},?/g, "")
    .replace(/"hasMap":"[^"]*",?/g, "")
    .replace(/"openingHoursSpecification":\[(?:[^\]]|\](?!,))*?\],?/g, "")
    .replace(/"openingHours":\[[^\]]*\],?/g, "")
    .replace(/"https:\/\/www\.google\.com\/maps\?cid=\d+",?/g, "")
    .replace(/,\s*([}\]])/g, "$1")
    // Any remaining internal branch links.
    .replace(
      /<a\b[^>]*href="(?:https?:\/\/[^"]*)?\/(?:ar\/)?branches\/[^"]*"[^>]*>[\s\S]*?<\/a>/g,
      "",
    );
  // Inline CSS: drop branch-only rules, then strip branch selectors from
  // shared selector lists so no branch class names remain served.
  out = out
    .replace(/<style[^>]*>[\s\S]*?<\/style>/g, (block) =>
      block.replace(/[^{}]*\.(?:branch|ftr__branches)[^{}]*\{[^{}]*\}/g, (rule) =>
        rule.includes(",") && /\.(?!branch|ftr__branches)/.test(rule.split("{")[0])
          ? rule
          : "",
      ),
    )
    .replace(/html\[lang=ar\] \.branch__t,/g, "")
    .replace(/\.branch__t,/g, "")
    .replace(/,\.branch__t/g, "")
    .replace(/\.branch__a \.ic,/g, "")
    .replace(/@media\([^)]*\)\{\}/g, "");
  return out;
}

type R2Object = {
  body: ReadableStream;
  size: number;
  httpMetadata?: { contentType?: string };
  writeHttpMetadata?: (headers: Headers) => void;
};
type R2Bucket = {
  get: (
    key: string,
    options?: { range?: { offset: number; length?: number } },
  ) => Promise<R2Object | null>;
};

const CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
};

function contentType(path: string): string {
  const dot = path.lastIndexOf(".");
  return CONTENT_TYPES[dot >= 0 ? path.slice(dot).toLowerCase() : ""] ?? "application/octet-stream";
}

function previewHeaders(type: string): Headers {
  return new Headers({
    "content-type": type,
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "x-robots-tag": "noindex, nofollow",
    "cache-control":
      type.startsWith("text/html") || type.includes("xml") || type.startsWith("text/plain")
        ? "public, no-cache, max-age=0, must-revalidate"
      : "public, max-age=86400, stale-while-revalidate=604800",
  });
}

export async function darkMediaMigrationFetch(
  request: Request,
  env: unknown,
): Promise<Response | null> {
  const url = new URL(request.url);
  let bucket = (env as { MEDIA_BUCKET?: R2Bucket } | undefined)?.MEDIA_BUCKET;
  if (!bucket) {
    try {
      const cf = (await import(/* @vite-ignore */ "cloudflare:workers")) as {
        env?: { MEDIA_BUCKET?: R2Bucket };
      };
      bucket = cf.env?.MEDIA_BUCKET;
    } catch {
      /* not on Workers */
    }
  }
  if (!bucket) return null;

  // Ramadan guide: same article, same data-asset="ramadan-2027" download
  // form, same file path as the original. The preview endpoint validates
  // the form fields and returns the new Trio Vibe PDF; it stores nothing
  // and writes to no database.
  if (url.pathname === "/api/download.php" && request.method === "POST") {
    let data: Record<string, unknown> = {};
    try {
      data = (await request.json()) as Record<string, unknown>;
    } catch {
      /* invalid JSON falls through to validation error */
    }
    const name = typeof data.full_name === "string" ? data.full_name.trim() : "";
    const phone = typeof data.phone === "string" ? data.phone.replace(/\D/g, "") : "";
    const honeypot = typeof data.website === "string" ? data.website.trim() : "";
    if (data.asset !== "ramadan-2027" || !name || phone.length < 8 || honeypot) {
      return Response.json(
        { success: false, message: "invalid" },
        { status: 422, headers: { "cache-control": "no-store" } },
      );
    }
    return Response.json(
      {
        success: true,
        file: "/assets/files/ramadan-marketing-playbook-2027.pdf?v=trio-20261222",
      },
      { headers: { "cache-control": "no-store" } },
    );
  }
  if (url.pathname === "/assets/files/ramadan-marketing-playbook-2027.pdf") {
    if (request.method !== "GET" && request.method !== "HEAD") return null;
    const bytes = Uint8Array.from(atob(RAMADAN_GUIDE_PDF_BASE64), (c) =>
      c.charCodeAt(0),
    );
    const headers = previewHeaders("application/pdf");
    headers.set("content-length", String(bytes.length));
    headers.set(
      "content-disposition",
      'attachment; filename="ramadan-marketing-playbook-2027.pdf"',
    );
    headers.set("cache-control", "public, max-age=86400, must-revalidate");
    return new Response(request.method === "HEAD" ? null : bytes, { headers });
  }

  // Original PHP form/slot backends are not available from public
  // pages. Never write preview submissions anywhere.
  if (url.pathname.startsWith("/api/") && url.pathname.endsWith(".php")) {
    return Response.json(
      { ok: false, error: "migration_preview_backend_unavailable" },
      { status: 501, headers: { "cache-control": "no-store" } },
    );
  }

  if (request.method !== "GET" && request.method !== "HEAD") return null;

  let pathname: string;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    pathname = url.pathname;
  }
  // Branch pages removed: no office/branches yet.
  if (/^\/(?:ar\/)?branches(?:\/|$)/.test(pathname))
    return new Response(request.method === "HEAD" ? null : "Gone", {
      status: 410,
      headers: { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" },
    });
  if (pathname === "/en" || pathname === "/en/")
    return new Response(null, { status: 301, headers: { location: "/" + url.search } });
  if (pathname === "/favicon.ico") pathname = "/assets/img/trio-vibe-favicon-32-v2-20261222.png";

  const head = request.method === "HEAD";
  if (pathname === OLD_RAMADAN_COVER_PATH)
    return new Response(head ? null : "Gone", {
      status: 410,
      headers: { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" },
    });
  if (pathname === RAMADAN_COVER_PATH)
    return base64Response(RAMADAN_COVER_WEBP_BASE64, "image/webp", head);
  if (REMOVED_OLD_LOGO_PATHS.has(pathname))
    return new Response(head ? null : "Gone", {
      status: 410,
      headers: { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" },
    });
  if (pathname === TRIO_LOGO_PATH)
    return new Response(head ? null : logoSvg, { headers: previewHeaders("image/svg+xml") });
  if (pathname === TRIO_FAVICON_PATH)
    return new Response(head ? null : faviconSvg, { headers: previewHeaders("image/svg+xml") });
  if (LOGO_PNG[pathname]) return base64Response(LOGO_PNG[pathname], "image/png", head);
  if (pathname === TRIO_OG_PATH)
    return base64Response(OG_SHARE_BASE64, "image/jpeg", head);
  if (pathname === "/site.webmanifest") {
    const manifest = JSON.stringify({
      id: "/",
      name: "Trio Vibe",
      short_name: "Trio Vibe",
      description: "Trio Vibe",
      start_url: "/",
      scope: "/",
      display: "standalone",
      background_color: "#050605",
      theme_color: "#050605",
      icons: [
        { src: "/assets/img/trio-vibe-logo-192-v2-20261222.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "/assets/img/trio-vibe-logo-512-v2-20261222.png", sizes: "512x512", type: "image/png", purpose: "any" },
      ],
    });
    return new Response(head ? null : manifest, {
      headers: (() => { const h = previewHeaders("application/manifest+json; charset=utf-8"); h.set("cache-control", "public, no-cache, max-age=0, must-revalidate"); return h; })(),
    });
  }

  const isAsset =
    pathname.startsWith("/assets/") ||
    pathname.startsWith("/media/") ||
    pathname === "/site.webmanifest" ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt";
  const pagePath = pathname.endsWith("/") ? pathname : `${pathname}/`;
  // Renamed Trio filename aliases the original R2 object.
  const assetPath = pathname.replace(
    "hostinger-partner-trio-vibe.webp",
    "hostinger-partner-dark-media.webp",
  );
  const key = isAsset
    ? `${PREFIX}files${assetPath}`
    : `${PREFIX}pages${pagePath}index.html`;

  // Video range requests.
  const range = request.headers.get("range");
  if (isAsset && range) {
    const match = /^bytes=(\d+)-(\d*)$/.exec(range);
    if (match) {
      const offset = Number(match[1]);
      const end = match[2] ? Number(match[2]) : undefined;
      const object = await bucket.get(key, {
        range: { offset, ...(end !== undefined ? { length: end - offset + 1 } : {}) },
      });
      if (!object) return new Response("Not found", { status: 404 });
      const headers = previewHeaders(contentType(pathname));
      headers.set("accept-ranges", "bytes");
      headers.set(
        "content-range",
        `bytes ${offset}-${offset + object.size - 1}/${object.size + offset}`,
      );
      headers.set("content-length", String(object.size));
      return new Response(request.method === "HEAD" ? null : object.body, {
        status: 206,
        headers,
      });
    }
  }

  const object = await bucket.get(key);
  if (!object) {
    if (!isAsset && !pathname.endsWith("/")) {
      const slashed = await bucket.get(`${PREFIX}pages${pathname}/index.html`);
      if (slashed)
        return new Response(null, {
          status: 301,
          headers: { location: `${pathname}/${url.search}` },
        });
    }
    return null;
  }

  const type = object.httpMetadata?.contentType ?? contentType(isAsset ? pathname : ".html");
  const headers = previewHeaders(type);
  if (
    type.startsWith("text/html") ||
    type.startsWith("text/css") ||
    type.includes("javascript") ||
    type.startsWith("application/json") ||
    type.startsWith("image/svg+xml") ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt"
  ) {
    const text = await new Response(object.body).text();
    // Sitemap/robots advertise the final domain; pages keep internal
    // navigation on the preview origin.
    const originTarget =
      pathname === "/sitemap.xml" || pathname === "/robots.txt"
        ? "https://triovibe.agency"
        : url.origin;
    const rewritten = stripBranchesText(
      swapGreenAccentText(
        swapIdentityText(
        swapLogoText(
          text
            .replaceAll("https://dark-media-agency.net", originTarget)
            .replaceAll("http://dark-media-agency.net", originTarget)
            // Version-bump recolored JS so cached green particles/intro
            // accents are never served after the orange swap.
            .replace(/\/assets\/js\/fx\.js(\?v=[^"#\s]*)?/g, "/assets/js/fx.js?v=trio-online-20261222")
            .replace(/\/assets\/js\/intro\.js(\?v=[^"#\s]*)?/g, "/assets/js/intro.js?v=trio-online-20261222"),
          ),
          url.origin,
        ),
      ),
    );
    return new Response(request.method === "HEAD" ? null : rewritten, { headers });
  }
  headers.set("content-length", String(object.size));
  if (pathname.endsWith(".mp4")) headers.set("accept-ranges", "bytes");
  return new Response(request.method === "HEAD" ? null : object.body, { headers });
}
