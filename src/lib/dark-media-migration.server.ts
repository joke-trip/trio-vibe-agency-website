// Exact public-site migration preview for dark-media-agency.net.
// Pages and assets are stored in the existing MEDIA_BUCKET R2 bucket under
// dark-media-exact/v4/. The original HTML/CSS/JS is served unchanged except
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
import { DELETED_ARTICLES, NEW_ARTICLE_SLUGS, swapArticlesText } from "./articles-rewrite.server";

const PREFIX = "dark-media-exact/v4/";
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
    .replace(/\/assets\/js\/intro\.js(\?v=[^"#\s]*)?/g, "/assets/js/intro.js?v=trio-mafia-v4-20261224")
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
    .replaceAll("'DESIGNED TO STAND OUT.'", "'VIBE.'")
    // Owner slogan (creat, not create) in the footer signature place.
    .replaceAll(
      "Built in the dark. Designed to stand out.</span>",
      "you imagine we creat</span>",
    )
    // Owner slogan in the hero (Abdo, 2026-12-25: «الشعار في الهيرو
    // وأزرار برتقالية»): Dark's 4-line motto was the biggest text on
    // the site while Trio's slogan sat small in the footer. Same
    // staggered presentation and sizes (small/huge/small-outline/
    // huge-outline, 44/104 desktop), one word per line, AR and EN
    // (hero display is English on both). No layout or size change.
    .replaceAll(
      '<span class="hl"><span data-line>Built in</span></span>',
      '<span class="hl"><span data-line>you</span></span>',
    )
    .replaceAll(
      '<span class="hl"><span data-line class="em">the dark<span class="hl__dot">.</span></span></span>',
      '<span class="hl"><span data-line class="em">imagine</span></span>',
    )
    .replaceAll(
      '<span class="hl hl--out"><span data-line>Designed to</span></span>',
      '<span class="hl hl--out"><span data-line>we</span></span>',
    )
    .replaceAll(
      '<span class="hl hl--out"><span data-line data-torch data-fill="stand out.">stand out.</span></span>',
      '<span class="hl hl--out"><span data-line data-torch data-fill="creat">creat</span></span>',
    );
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
  [/#9dffcf/gi, "#ff8a26"],
  [/#b8ffd9/gi, "#ff8a26"],
  [/#7ff0bd/gi, "#ff8a26"],
  [/#d8f5e6/gi, "#ff8a26"],
  [/rgba\(\s*160\s*,\s*255\s*,\s*240/g, "rgba(255,138,38"],
  [/rgba\(\s*150\s*,\s*245\s*,\s*200/g, "rgba(255,138,38"],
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
  // Pale green-white spark/dot tints -> white, keeping lightness neutral.
  [/#eafff4/gi, "#ffffff"],
  [/#f3fff8/gi, "#ffffff"],
  [/#f4fff9/gi, "#ffffff"],
  [/#e4efe9/gi, "#ffffff"],
  // Silver-green glow triplet -> neutral glow.
  [/--gl:\s*226\s*,\s*232\s*,\s*228/g, "--gl:255,255,255"],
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

// Owner update (2026-12-22): mafia identity animation system replaces
// every space/constellation/star/galaxy/black-hole shape site-wide.
// Same placement, lightness and timing family as the original site;
// only the drawn shapes change: cigar smoke + embers (background),
// smoke ring rings (service/habit nodes), influence-map lines, coin
// trails (eco steps), coin rating marks, and in the About hero a
// rotating smoke ring / smoke ring around a dark center with an orange
// ember orbit (labels: حلقة الدخان / دائرة النفوذ / قلب العملية).
// Checkpoint before this change: branch
// checkpoint-before-mafia-animation-20261222 at db69450.
const MAFIA_CSS =
  "<style data-trio-mafia-animation>" +
  ".orion__l,.ly__l{stroke:rgba(241,127,33,.45)!important}" +
  ".orion__l--sword{stroke:rgba(217,106,53,.55)!important}" +
  ".orion__dot,.ly__dot{fill:#f17f21!important}" +
  ".orion__spk,.ly__spk{stroke:#f17f21!important;fill:none!important}" +
  ".cs__spark{display:none!important}" +
  ".eco__comet{stroke:#f17f21!important;filter:drop-shadow(0 0 6px rgba(241,127,33,.8))!important}" +
  
  ".stars{color:#f17f21!important}" +
  ".mafia-warmap{overflow:visible}.mafia-warmap .wm-grid{stroke:rgba(241,127,33,.035);stroke-width:1}" +
  ".mafia-warmap .wm-contour{fill:none;stroke:rgba(241,127,33,.13);stroke-width:1}" +
  ".mafia-warmap .wm-territory{fill:rgba(241,127,33,.025);stroke:rgba(241,127,33,.68);stroke-width:1.25;stroke-dasharray:2 7;animation:wm-dash 7s linear infinite,wm-in 1.1s ease both}" +
  ".mafia-warmap .orion__l,.mafia-warmap .ly__l{stroke:#f17f21!important;stroke-width:1.45;stroke-linecap:round;stroke-dasharray:1 8!important;filter:drop-shadow(0 0 5px rgba(241,127,33,.6));animation:wm-in 1s ease .35s both}" +
  ".mafia-warmap .wm-pin{fill:#080605;stroke:#ff8a26;stroke-width:1.2}" +
  ".mafia-warmap .wm-ring{fill:none;stroke:rgba(241,127,33,.52);transform-box:fill-box;transform-origin:center;animation:wm-pulse 3.2s ease-in-out infinite}" +
  ".mafia-warmap .wm-core{fill:#f17f21;filter:drop-shadow(0 0 6px #f17f21)}" +
  ".mafia-warmap .wm-crown,.mafia-warmap .wm-figure{fill:none;stroke:#ff8a26;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 9px rgba(241,127,33,.5));animation:wm-in 1s ease .8s both}" +
  ".mafia-warmap .wm-figure{stroke:rgba(255,138,38,.55);stroke-width:1.1}" +
  ".mafia-warmap .wm-pinwrap{transform-box:fill-box;transform-origin:center;animation:wm-pop .8s cubic-bezier(.2,.9,.2,1) both}" +
  ".mafia-warmap .wm-ember{fill:#ff8a26;filter:drop-shadow(0 0 7px #f17f21)}" +
  ".mafia-warmap .wm-label,.mafia-warmap .hsky__n{fill:#f3e7dc;font-weight:700}" +
  ".mafia-warmap .wm-code{fill:#a98a76;letter-spacing:.18em}@media(max-width:480px){.mafia-warmap .wm-code{display:none}}" +
  "@keyframes wm-dash{to{stroke-dashoffset:-45}}" +
  "@keyframes wm-in{from{opacity:0}to{opacity:1}}" +
  "@keyframes wm-pop{from{opacity:0;transform:scale(.55)}to{opacity:1;transform:scale(1)}}" +
  "@keyframes wm-pulse{50%{transform:scale(1.4);opacity:.2}}" +
  "@media(prefers-reduced-motion:reduce){.orion__spk,.ly__spk,.cs__spark,.mafia-warmap .wm-territory,.mafia-warmap .wm-ring,.mafia-warmap .wm-pinwrap,.mafia-warmap .wm-crown,.mafia-warmap .wm-figure,.mafia-warmap .orion__l,.mafia-warmap .ly__l{animation:none!important}}" +
  "</style>";
const MAFIA_JS =
  "<script data-trio-mafia-animation>(function(){try{" +
  "var NS='http://www.w3.org/2000/svg',AR=document.documentElement.lang==='ar';" +
  "function el(n,at,parent){var e=document.createElementNS(NS,n);for(var k in at)e.setAttribute(k,at[k]);if(parent)parent.appendChild(e);return e;}" +
  // Turn every constellation SVG (services Orion / about Lyra) into a
  // luxury mafia war map: planning grid, territory boundary, contours,
  // curved animated supply routes and pulsing planning pins. Same SVG,
  // same placement/size and draw-in timing family as the original.
  "document.querySelectorAll('svg').forEach(function(svg){if(svg.classList.contains('mafia-warmap'))return;" +
  "var lines=svg.querySelectorAll('.orion__l,.ly__l');if(!lines.length)return;" +
  "var vb=(svg.getAttribute('viewBox')||'0 0 440 520').split(/\\s+/).map(Number),W=vb[2]||440,H=vb[3]||520;" +
  "svg.classList.add('mafia-warmap');" +
  "var defs=svg.querySelector('defs')||el('defs',{},svg);" +
  "var gid='wmGlow'+Math.random().toString(36).slice(2,7);" +
  "defs.innerHTML+='<radialGradient id=\"'+gid+'\"><stop offset=\"0\" stop-color=\"#f17f21\" stop-opacity=\".26\"/><stop offset=\"1\" stop-color=\"#f17f21\" stop-opacity=\"0\"/></radialGradient>';" +
  "var back=el('g',{class:'wm-back','aria-hidden':'true'});svg.insertBefore(back,svg.firstChild.nextSibling);" +
  "el('ellipse',{cx:W/2,cy:H/2,rx:W*.46,ry:H*.42,fill:'url(#'+gid+')',opacity:.85},back);" +
  "for(var ci=0;ci<3;ci++){var yy=H*(.72+ci*.09);el('path',{class:'wm-contour',d:'M'+(-W*.05)+' '+yy+' C '+(W*.3)+' '+(yy-H*.13)+' '+(W*.55)+' '+(yy+H*.05)+' '+(W*.78)+' '+(yy-H*.1)+' S '+(W*1.02)+' '+(yy-H*.04)+' '+(W*1.05)+' '+(yy-H*.02)},back);}" +
  "var dots=[].slice.call(svg.querySelectorAll('.orion__dot,.ly__dot'));" +
  "var xs=dots.map(function(d){return +d.getAttribute('cx')}),ys=dots.map(function(d){return +d.getAttribute('cy')});" +
  "var minX=Math.min.apply(null,xs),maxX=Math.max.apply(null,xs),minY=Math.min.apply(null,ys),maxY=Math.max.apply(null,ys);" +
  "var px=(maxX-minX)*.16+14,py=(maxY-minY)*.12+14;" +
  "var terr=[[minX-px,(minY+maxY)/2],[minX-px*.4,minY-py],[(minX+maxX)/2,minY-py*1.25],[maxX+px*.5,minY-py*.5],[maxX+px,(minY+maxY)/2],[maxX+px*.4,maxY+py],[(minX+maxX)/2,maxY+py*1.2],[minX-px*.5,maxY+py*.6]];" +
  "el('polygon',{class:'wm-territory',points:terr.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')},back);" +
  "lines.forEach(function(p){var m=/M([\\d.]+) ([\\d.]+)L([\\d.]+) ([\\d.]+)/.exec(p.getAttribute('d')||'');if(!m)return;var x1=+m[1],y1=+m[2],x2=+m[3],y2=+m[4],mx=(x1+x2)/2,my=(y1+y2)/2,dx=x2-x1,dy=y2-y1;p.setAttribute('d','M'+x1+' '+y1+' Q '+(mx-dy*.14).toFixed(1)+' '+(my+dx*.14).toFixed(1)+' '+x2+' '+y2);p.classList.add('wm-route');});" +
  "var rid='wmRoute'+Math.random().toString(36).slice(2,7);if(lines[0]){lines[0].id=rid;var emb=el('circle',{class:'wm-ember',r:3.2,'aria-hidden':'true'},svg);var am=el('animateMotion',{dur:'5.5s',repeatCount:'indefinite',begin:'1.2s'},emb);var mp=el('mpath',{},am);mp.setAttribute('href','#'+rid);}" +
  "var isLy=!!svg.querySelector('.ly__l');" +
  "svg.querySelectorAll('.orion__spk,.ly__spk').forEach(function(p,idx){var m=/M([\\d.]+) ([\\d.]+)H([\\d.]+)M([\\d.]+) ([\\d.]+)V([\\d.]+)/.exec(p.getAttribute('d')||'');if(!m)return;var cx=+m[4],cy=+m[2],r=Math.max(7,(+m[3]-+m[1])*.42);var g=el('g',{class:'wm-pinwrap','aria-hidden':'true',style:'animation-delay:'+(.55+idx*.16)+'s'});p.parentNode.insertBefore(g,p);el('circle',{class:'wm-ring',cx:cx,cy:cy,r:r*1.7},g);el('circle',{class:'wm-pin',cx:cx,cy:cy,r:r},g);el('circle',{class:'wm-core',cx:cx,cy:cy,r:Math.max(2.2,r*.34)},g);p.remove();});" +
  "if(isLy){/* About: mafia-scene pins are the only label set; no generated duplicate labels. */" +
  "var cxm=(minX+maxX)/2-W*.15,cym=(minY+maxY)/2,fs2=Math.min(W,H)*.16;el('path',{class:'wm-figure','aria-hidden':'true',d:'M'+(cxm-fs2*.62)+' '+(cym-fs2*.18)+' Q '+cxm+' '+(cym-fs2*.34)+' '+(cxm+fs2*.62)+' '+(cym-fs2*.18)+' M'+(cxm-fs2*.34)+' '+(cym-fs2*.2)+' L'+(cxm-fs2*.26)+' '+(cym-fs2*.72)+' Q '+cxm+' '+(cym-fs2*.88)+' '+(cxm+fs2*.26)+' '+(cym-fs2*.72)+' L'+(cxm+fs2*.34)+' '+(cym-fs2*.2)+' M'+(cxm-fs2*.42)+' '+(cym+fs2*.78)+' L'+(cxm-fs2*.2)+' '+(cym+fs2*.05)+' L'+cxm+' '+(cym+fs2*.34)+' L'+(cxm+fs2*.2)+' '+(cym+fs2*.05)+' L'+(cxm+fs2*.42)+' '+(cym+fs2*.78)},svg);}" +
  "else{var cxo=(minX+maxX)/2-W*.2,cyo=minY+Math.min(W,H)*.02,cs=Math.min(W,H)*.07;el('path',{class:'wm-crown','aria-hidden':'true',d:'M'+(cxo-cs)+' '+(cyo+cs*.42)+' L'+(cxo-cs*.72)+' '+(cyo-cs*.55)+' L'+cxo+' '+(cyo+cs*.05)+' L'+(cxo+cs*.72)+' '+(cyo-cs*.55)+' L'+(cxo+cs)+' '+(cyo+cs*.42)+' L'+(cxo+cs*.82)+' '+(cyo+cs*.78)+' L'+(cxo-cs*.82)+' '+(cyo+cs*.78)+' Z'},svg);}" +
  "});" +
  "document.querySelectorAll('.eco__comet').forEach(function(p){p.classList.add('mafia-coin-trail');});" +
  "var ms=document.querySelector('.mafia-scene');if(ms&&!ms.dataset.msOn){ms.dataset.msOn='1';var mcv=ms.querySelector('.ms-embers'),mctx=mcv.getContext('2d'),mred=matchMedia('(prefers-reduced-motion: reduce)').matches,MW=0,MH=0,mparts=[],mrun=true,MDPR=Math.min(devicePixelRatio||1,1.5),mtx=0,mty=0,mcx=0,mcy=0,mlayers=[].slice.call(ms.querySelectorAll('[data-depth]'));" +
  "function mspawn(any){return{x:Math.random()*MW,y:any?Math.random()*MH:MH+8,r:.9+Math.random()*2.4,s:.28+Math.random()*.75,sw:Math.random()*6.28,a:.35+Math.random()*.6};}" +
  "function mresize(){MW=ms.clientWidth;MH=ms.clientHeight;mcv.width=MW*MDPR;mcv.height=MH*MDPR;mctx.setTransform(MDPR,0,0,MDPR,0,0);var n=mred?0:Math.min(80,Math.round(MW*MH/7000));mparts=[];for(var i=0;i<n;i++)mparts.push(mspawn(true));}" +
  "if(!mred){ms.parentNode.addEventListener('pointermove',function(e){var r=ms.getBoundingClientRect();mtx=((e.clientX-r.left)/r.width-.5);mty=((e.clientY-r.top)/r.height-.5);},{passive:true});}" +
  "function mtick(){if(mrun&&!document.hidden){mcx+=(mtx-mcx)*.04;mcy+=(mty-mcy)*.04;mlayers.forEach(function(l){var d=+l.getAttribute('data-depth');l.style.transform='translate3d('+(-mcx*d)+'px,'+(-mcy*d*.6)+'px,0)';});mctx.clearRect(0,0,MW,MH);for(var i=0;i<mparts.length;i++){var q=mparts[i];q.y-=q.s;q.sw+=.012;q.x+=Math.sin(q.sw)*.35;if(q.y<-10)mparts[i]=mspawn(false);var fd=Math.min(1,Math.max(0,q.y/(MH*.3)));mctx.beginPath();mctx.arc(q.x,q.y,q.r,0,6.283);mctx.fillStyle='rgba(255,138,38,'+(q.a*fd)+')';mctx.shadowColor='#f17f21';mctx.shadowBlur=10;mctx.fill();}}requestAnimationFrame(mtick);}" +
  "new IntersectionObserver(function(en){mrun=en[0].isIntersecting}).observe(ms);addEventListener('resize',mresize);mresize();mtick();}" +
  "}catch(e){}})();</script>";

// Spiral background 2026-12-23 (Abdo: "تعرف تعملهولي في خلفيه بدل
// ال موجود؟ وتضيف عليه هويتنا؟"): replaces background 1+2 in the
// same fixed canvas position/method on every page. Adapted from the
// pasted SpiralAnimation component: 6-turn spiral trail + projected
// 3D star field + camera travel, 15s slow loop. Trio identity: black
// mystery, white stars + orange embers, orange spiral trail glow.
// Mouse/scroll orange illumination kept subtle; content readability
// first (dimmed alphas). Mobile star count capped, DPR capped, pause
// hidden, reduced-motion static frame, height-only Safari resize
// never restarts/regenerates the seeded field.
const TRIO_BG_CSS =
  "<style data-trio-bg-spiral>.trio-bg{position:fixed;inset:0;z-index:-1;width:100%;height:100%;pointer-events:none}</style>";
const TRIO_BG_JS = `<script data-trio-bg-spiral>(function(){try{
if(document.querySelector('.trio-bg'))return;
var cv=document.createElement('canvas');cv.className='trio-bg';cv.setAttribute('aria-hidden','true');
document.body.appendChild(cv);
var ctx=cv.getContext('2d'),O='241,127,33';
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
var DUR=15,CHANGE=.32,CAMZ=-400,TRAVEL=3400,STARTY=28,ZOOM=100,TRAIL=80;
var W=0,H=0,scale=1,stars=[];
var mx=-9999,my=-9999,gx=-9999,gy=-9999,glow=0,scrollGlow=0,lastY=scrollY,prog=0,running=false,raf=0,lastW=innerWidth,startT=performance.now(),pausedAt=0;
function clamp(v,a,b){return Math.min(Math.max(v,a),b);}
function map(v,a,b,c,d){return c+(d-c)*((v-a)/(b-a));}
function lerp(a,b,t){return a*(1-t)+b*t;}
function ease(p,g){return p<.5?.5*Math.pow(2*p,g):1-.5*Math.pow(2*(1-p),g);}
function elastic(x){var c4=2*Math.PI/4.5;if(x<=0)return 0;if(x>=1)return 1;return Math.pow(2,-8*x)*Math.sin((x*8-.75)*c4)+1;}
function spiralPath(p){p=clamp(1.2*p,0,1);p=ease(p,1.8);var th=2*Math.PI*6*Math.sqrt(p),r=170*Math.sqrt(p);return{x:r*Math.cos(th),y:r*Math.sin(th)+STARTY};}
function build(){
  var seed=1234;function r(){seed=(seed*9301+49297)%233280;return seed/233280;}
  var n=W<640?1500:(W<1100?2400:3400);
  stars=[];
  for(var i=0;i<n;i++){
    var ang=r()*6.283,dist=30*r()+15;
    var sl=(1-Math.pow(1-r(),3))/1.3;
    var z=lerp(.5*CAMZ+r()*(TRAVEL+CAMZ-.5*CAMZ),TRAVEL/2,.3*sl);
    stars.push({ang:ang,dist:dist,dx:dist*Math.cos(ang),dy:dist*Math.sin(ang),sl:sl,z:z,
      w:Math.pow(r(),2),dir:r()>.5?1:-1,exp:1.2+r()*.8,fs:.7+r()*.6,ember:r()<.22});
  }
}
function size(){
  var dpr=Math.min(devicePixelRatio||1,W<640?1.5:2);
  W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  scale=clamp(Math.min(W,H)/500,.85,1.5);
  build();
  if(reduced)paint(.42);
}
function project(x,y,z,sf,time){
  var t2=clamp(map(time,CHANGE,1,0,1),0,1);
  var camZ=CAMZ+ease(Math.pow(t2,1.2),1.8)*TRAVEL;
  if(z<=camZ)return;
  var depth=z-camZ,px=ZOOM*x/depth,py=ZOOM*y/depth,sw=400*sf/depth;
  ctx.beginPath();ctx.arc(px,py,clamp(sw/2,.3,3.2),0,6.283);ctx.fill();
}
function drawStar(s,p,time){
  var pos=spiralPath(s.sl),q=p-s.sl;
  if(q<=0)return;
  var d=clamp(4*q,0,1),e;
  if(d<.3)e=lerp(d,d*d,d/.3);
  else if(d<.7)e=lerp(d*d,elastic(d),(d-.3)/.4);
  else e=elastic(d);
  var sx,sy;
  if(d<.3){sx=lerp(pos.x,pos.x+s.dx*.3,e/.3);sy=lerp(pos.y,pos.y+s.dy*.3,e/.3);}
  else if(d<.7){var m=(d-.3)/.4,curve=Math.sin(m*Math.PI)*s.dir*1.5;
    sx=lerp(pos.x+s.dx*.3,pos.x+s.dx*.7,m)+(-s.dy*.4*curve)*m;
    sy=lerp(pos.y+s.dy*.3,pos.y+s.dy*.7,m)+(s.dx*.4*curve)*m;}
  else{var f=(d-.7)/.3,td=s.dist*s.exp*1.5,ta=s.ang+1.2*s.dir*f*Math.PI;
    sx=lerp(pos.x+s.dx*.7,pos.x+td*Math.cos(ta),f);
    sy=lerp(pos.y+s.dy*.7,pos.y+td*Math.sin(ta),f);}
  var sm=d<.6?1+d*.2:lerp(1.2,s.fs,(d-.6)/.4);
  ctx.fillStyle=s.ember?'rgba(255,138,38,.9)':'rgba(245,242,238,.85)';
  project((s.z-CAMZ)*sx/ZOOM,(s.z-CAMZ)*sy/ZOOM,s.z,11*s.w*sm,time);
}
function paint(time){
  ctx.clearRect(0,0,W,H);
  var g=ctx.createRadialGradient(W/2,H*.47,0,W/2,H*.47,Math.max(W,H)*.62);
  g.addColorStop(0,'rgba('+O+','+(.1+scrollGlow*.06)+')');
  g.addColorStop(.45,'rgba('+O+',.035)');g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  var t1=clamp(map(time,0,CHANGE+.25,0,1),0,1);
  var t2=clamp(map(time,CHANGE,1,0,1),0,1);
  ctx.save();ctx.translate(W/2,H*.47);ctx.scale(scale,scale);
  ctx.rotate(-Math.PI*ease(t2,2.7));
  for(var a=0;a<240;a++){
    var ap=(a/240)*t1,apos=spiralPath(ap),af=a/240;
    ctx.fillStyle='rgba('+O+','+(.12+.45*af)+')';
    ctx.beginPath();ctx.arc(apos.x,apos.y,1.1+2.1*af,0,6.283);ctx.fill();
  }
  for(var i=0;i<TRAIL;i++){
    var f=map(i,0,TRAIL,1.1,.1);
    var sw=(1.3*(1-t1)+3*Math.sin(Math.PI*t1))*f;
    var pos=spiralPath(t1-.00015*i);
    ctx.fillStyle='rgba('+O+',.13)';
    ctx.beginPath();ctx.arc(pos.x,pos.y,sw*2.6,0,6.283);ctx.fill();
    ctx.fillStyle=i<10?'rgba(255,138,38,.9)':'rgba(255,138,38,.85)';
    ctx.beginPath();ctx.arc(pos.x,pos.y,Math.max(sw/2,.4),0,6.283);ctx.fill();
  }
  for(var j=0;j<stars.length;j++)drawStar(stars[j],t1,time);
  if(time>CHANGE){ctx.fillStyle='rgba(255,138,38,.9)';project(0,CAMZ*STARTY/ZOOM,TRAVEL,2.5,time);}
  ctx.restore();
  if(glow>.01&&gx>-9000){
    var mg=ctx.createRadialGradient(gx,gy,0,gx,gy,230);
    mg.addColorStop(0,'rgba('+O+','+(.13*glow)+')');mg.addColorStop(.5,'rgba('+O+','+(.05*glow)+')');mg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=mg;ctx.beginPath();ctx.arc(gx,gy,230,0,6.283);ctx.fill();}
  if(scrollGlow>.01){
    var sg=ctx.createRadialGradient(W/2,H,0,W/2,H,Math.max(W,H)*.75);
    sg.addColorStop(0,'rgba('+O+','+(.11*scrollGlow)+')');sg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=sg;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='rgba('+O+','+(.5*scrollGlow)+')';ctx.fillRect(0,0,W*prog,2);}
}
function loop(t){
  if(!running)return;
  gx+=(mx-gx)*.08;gy+=(my-gy)*.08;
  glow+=((mx>-9000?1:0)-glow)*.06;
  scrollGlow*=.94;if(scrollGlow<.004)scrollGlow=0;
  paint((((t-startT)/1000)%DUR)/DUR);
  raf=requestAnimationFrame(loop);
}
function start(){if(!running&&!reduced&&!document.hidden){running=true;if(!startT)startT=performance.now();if(pausedAt){startT+=performance.now()-pausedAt;pausedAt=0;}raf=requestAnimationFrame(loop);}}
function stop(){if(running){running=false;cancelAnimationFrame(raf);pausedAt=performance.now();}}
size();
addEventListener('resize',function(){if(innerWidth===lastW)return;lastW=innerWidth;size();},{passive:true});
if(!reduced){
  addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;if(gx<-9000){gx=mx;gy=my;}start();},{passive:true});
  addEventListener('pointerleave',function(){mx=-9999;my=-9999;},{passive:true});
  addEventListener('touchmove',function(e){var t=e.touches&&e.touches[0];if(t){mx=t.clientX;my=t.clientY;if(gx<-9000){gx=mx;gy=my;}}},{passive:true});
  addEventListener('scroll',function(){
    var y=scrollY,v=Math.abs(y-lastY);lastY=y;
    scrollGlow=Math.min(1,scrollGlow+v/260);
    var max=document.documentElement.scrollHeight-innerHeight;
    prog=max>0?Math.min(1,Math.max(0,y/max)):0;
    start();
  },{passive:true});
  document.addEventListener('visibilitychange',function(){document.hidden?stop():start();});
  start();
}
}catch(e){}})();</script>`;

const SPACE_LABELS: Array<[string, string]> = [
  ["خدماتنا كنجوم كوكبة الجبار", "خدماتنا على خريطة نفوذ العصابة"],
  ["Our services as the stars of Orion", "Our services on the gang influence map"],
  ["كوكبة الجبار", "خريطة نفوذ العصابة"],
  ["كوكبة القيثارة", "شبكة العصابة"],
  ["Orion constellation", "Gang influence map"],
  ["Lyra constellation", "Gang network"],
  ["أفق الحدث", "حدود النفوذ"],
  ["قرص التراكم", "مسارات الإمداد"],
  ["ثقب أسود", "قلب العملية"],
  ["Event horizon", "Territory boundary"],
  ["Accretion disk", "Supply routes"],
  ["Black hole", "Heart of the operation"],
  ["A black hole", "Heart of the operation"],
  ["black hole", "heart of the operation"],
  ["event horizon", "territory boundary"],
  ["accretion disk", "supply routes"],
  ["نجم الجدي، نجم الشمال", "قلب العملية"],
  ["النسر الواقع", "قلب العملية"],
  ["Vega", "Heart of the operation"],
  ["نجم الجدي", "مركز النفوذ"],
  ["نجم الشمال", "مركز النفوذ"],
  ["Polaris, the North Star", "Center of influence"],
  ["North Star", "Center of influence"],
  ["الجدي", "المركز"],
  ["Polaris", "The center"],
  ["كوكبة", "خريطة نفوذ"],
  ["constellation", "influence map"],
  ["Constellation", "Influence map"],
];


// Owner update (2026-12-22): outlined display text (huge staggered
// solid/outline typography, Arabic and English, site-wide) keeps its
// exact original font, size, layout and stroke width; only the white
// outline frame/stroke becomes logo orange #f17f21. Solid text and
// every other color are untouched: only text-stroke declarations change.
export function swapOutlineStrokeText(text: string): string {
  // Actual outline mechanisms in the migrated CSS (verified on the
  // published home page 2026-12-22): hero outline lines (.hl--out /
  // .hl:nth-child(4)) use a multi-directional white text-shadow, not
  // text-stroke; other outlined text uses -webkit-text-stroke with
  // light rgba colors such as rgba(226,238,232,.82). Recolor every
  // text-stroke color and every white directional text-shadow outline
  // to logo orange, preserving widths, offsets and alpha exactly.
  let out = text
    .replace(
      /(-webkit-text-stroke(?:-color)?\s*:\s*[^;}]*?)(?:#[0-9a-f]{3,8}\b|white\b|rgba?\([^)]*\)|var\(--[a-zA-Z0-9-]+\)|currentColor\b)/gi,
      "$1#f17f21",
    )
    .replace(
      /(?<![-\w])text-stroke(?:-color)?(\s*:\s*[^;}]*?)(?:#[0-9a-f]{3,8}\b|white\b|rgba?\([^)]*\)|var\(--[a-zA-Z0-9-]+\)|currentColor\b)/gi,
      "text-stroke$1#f17f21",
    )
    .replace(/text-shadow\s*:[^;}]+/gi, (decl) =>
      // Only multi-directional outline shadows (several offset copies);
      // single glow shadows stay untouched.
      (decl.match(/rgba?\(\s*255\s*,\s*255\s*,\s*255/g) ?? []).length >= 4
        ? decl.replace(
            /rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*([0-9.]+)\s*\)/gi,
            "rgba(241,127,33,$1)",
          )
        : decl,
    );
  // Belt and braces: force the known outlined-text selectors orange
  // even if a later rule re-declares them. Solid lines have no stroke
  // width / outline shadow, so they are visually unchanged.
  if (out.includes("</head>") && !out.includes("data-trio-outline-orange"))
    out = out.replace(
      "</head>",
      "<style data-trio-outline-orange>.pl>span,.proc__roll,.marq__i--o{-webkit-text-stroke-color:#f17f21!important}.hero__display .hl:nth-child(4)>span{text-shadow:-2px 0 0 rgba(241,127,33,.92),2px 0 0 rgba(241,127,33,.92),0 -2px 0 rgba(241,127,33,.92),0 2px 0 rgba(241,127,33,.92),-1.4px -1.4px 0 rgba(241,127,33,.92),1.4px -1.4px 0 rgba(241,127,33,.92),-1.4px 1.4px 0 rgba(241,127,33,.92),1.4px 1.4px 0 rgba(241,127,33,.92)!important}</style></head>",
    );
  return out;
}

export function swapMafiaAnimationText(text: string): string {
  let out = text;
  // Scene node/caption labels: every star/constellation name becomes an
  // understandable mafia-planning label for that page's context, in the
  // page language (portfolio/contact/blog/faq hero maps + captions).
  const isAr = /<html[^>]*lang="ar"/.test(out);
  const STAR_LABELS: Array<[string, string, string]> = [
    // [original, Arabic replacement, English replacement]
    ["Alcyone", "قلب العملية", "Heart of the operation"],
    ["Maia", "التوسع", "Expansion"],
    ["The Pleiades", "سجل العمليات", "Operations record"],
    ["الثريا", "سجل العمليات", "Operations record"],
    ["Kochab", "خط التواصل", "Contact line"],
    ["كوكب", "خط التواصل", "Contact line"],
    ["Cassiopeia", "غرفة التخطيط", "Planning room"],
    ["ذات الكرسي", "غرفة التخطيط", "Planning room"],
    ["Caph", "الفكرة", "The idea"],
    ["الكف", "الفكرة", "The idea"],
    ["Schedar", "التحليل", "Analysis"],
    ["الصدر", "التحليل", "Analysis"],
    ["The Big Dipper", "خريطة الأسئلة", "Questions map"],
    ["الدب الأكبر", "خريطة الأسئلة", "Questions map"],
    ["Dubhe", "السؤال", "The question"],
    ["الدب", "السؤال", "The question"],
    ["Mizar", "الإجابة", "The answer"],
    ["المئزر", "الإجابة", "The answer"],
    ["Alkaid", "القرار", "The decision"],
    ["القائد", "القرار", "The decision"],
    ["Electra", "التنفيذ", "Execution"],
    ["Merope", "السوق", "The market"],
    ["Taygeta", "نقطة البداية", "Starting point"],
    ["Celaeno", "السيطرة", "Control"],
    ["Asterope", "النفوذ", "Influence"],
    ["Pleione", "حدود النفوذ", "Territory boundary"],
    ["Betelgeuse", "الهوية", "Identity"],
    ["Bellatrix", "المواقع", "Websites"],
    ["Alnilam", "الأنظمة", "Systems"],
    ["Alnitak", "المتاجر", "Stores"],
    ["Mintaka", "تطبيقات الويب", "Web apps"],
    ["Saiph", "الإعلانات", "Ads"],
    ["Rigel", "النمو", "Growth"],
    ["Sulafat", "التوسع", "Expansion"],
    ["Sheliak", "السوق", "The market"],
  ];
  for (const [from, ar, en] of STAR_LABELS) {
    const to = isAr ? ar : en;
    // Arabic short names (كوكب/الدب/الكف/الصدر) must match whole label
    // text only, never inside longer words like كوكبة.
    out = /[\u0600-\u06FF]/.test(from)
      ? out.split(`>${from}<`).join(`>${to}<`)
      : out.split(from).join(to);
  }
  // Bare captions left after phrase replacements.
  out = out
    .replaceAll('orion__cap">Orion<', 'orion__cap">Gang influence map<')
    .replaceAll('orion__cap">Lyra<', 'orion__cap">Gang network<');
  for (const [from, to] of SPACE_LABELS) out = out.split(from).join(to);
  // Rating star path -> smoke ring/coin mark (same size/placement).
  out = out.replaceAll(
    'd="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9Z"',
    'd="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4 3.5 5L12 17l-3.5-5Z"',
  );
  if (out.includes("</head>") && !out.includes("data-trio-mafia-animation"))
    out = out.replace("</head>", `${MAFIA_CSS}</head>`);
  // About hero: ONE clean luxury mafia scene (pure SVG/CSS/canvas, no
  // image asset that can go missing): cigar-smoke layers, rising
  // embers, influence/war-map territory + travelling-glow routes +
  // pulsing pins, coin rings and a chess-king/crown shadow. It
  // replaces the canvas AND its no-JS fallback together, so two
  // scenes can never stack. Black/orange #f17f21/#d96a35 only.
  const msLabels = isAr
    ? ["قلب العملية", "التوسع", "السوق"]
    : ["Heart of the operation", "Expansion", "The market"];
  // Owner correction (2026-12-23): chess-king/person orbital shape
  // removed. Gang wax seal with trio mark + cigar smoke curls only.
  const sealSvg =
    '<svg class="ms-seal" viewBox="0 0 220 240" aria-hidden="true">' +
    '<defs><radialGradient id="msSealGrad" cx="38%" cy="32%" r="80%">' +
    '<stop offset="0%" stop-color="#ff8a26"/><stop offset="45%" stop-color="#f17f21"/>' +
    '<stop offset="100%" stop-color="#d96a35"/></radialGradient></defs>' +
    '<path class="ms-seal-smoke" d="M84 78 C72 58 92 48 82 28 C76 16 86 8 84 2"/>' +
    '<path class="ms-seal-smoke ms-seal-smoke--2" d="M118 74 C108 54 128 44 118 24 C112 12 122 6 120 0"/>' +
    '<path class="ms-seal-smoke ms-seal-smoke--3" d="M148 82 C140 64 156 54 148 38"/>' +
    '<path class="ms-seal-wax" fill="#f17f21" d="M110 84c26-4 52 8 62 30 8 18 2 34 8 50 5 14-4 28-18 34-16 7-30 16-52 15-24-1-40-10-56-18C38 187 30 170 34 152c3-16-4-32 6-48 11-17 42-16 70-20Z"/>' +
    '<circle class="ms-seal-ring" cx="110" cy="150" r="46"/>' +
    '<circle class="ms-seal-ring ms-seal-ring--in" cx="110" cy="150" r="38"/>' +
    '<path class="ms-seal-mark" d="M78 122l32-18 32 18M78 146l32-18 32 18M78 170l32-18 32 18"/>' +
    '<circle class="ms-seal-dot" cx="84" cy="198" r="4.5"/>' +
    '<circle class="ms-seal-dot" cx="110" cy="204" r="4.5"/>' +
    '<circle class="ms-seal-dot" cx="136" cy="198" r="4.5"/></svg>';
  out = out.replace(
    /<canvas class="bhole__c"[^>]*><\/canvas><svg class="(?:gangseal|bhole)__fb"[\s\S]*?<\/svg>(?:\s*<p class="(?:orion|tmap)__cap">[\s\S]*?<\/p>)?/,
    '<div class="mafia-scene" aria-hidden="true">' +
      '<div class="ms-vault" data-depth="6"></div>' +
      '<div class="ms-sealwrap" data-depth="14">' + sealSvg + "</div>" +
      '<div class="ms-smoke ms-smoke--1" data-depth="22"></div><div class="ms-smoke ms-smoke--2" data-depth="30"></div><div class="ms-smoke ms-smoke--3" data-depth="18"></div>' +
      '<canvas class="ms-embers"></canvas>' +
      `<div class="ms-pin ms-pin--heart" style="left:50%;top:88%"><span>${msLabels[0]}</span></div>` +
      `<div class="ms-pin" style="left:82%;top:24%"><span>${msLabels[1]}</span></div>` +
      `<div class="ms-pin" style="left:18%;top:76%"><span>${msLabels[2]}</span></div>` +
      "</div>",
  );
  if (out.includes('class="mafia-scene"')) {
    out = out
      .replace(/\sdata-bhole(\sdata-l[12]="[^"]*")*/g, "")
      .replace(/<text class="(?:hsky|hmap)__n"[^>]*>[\s\S]*?<\/text>/g, "");
  }
  if (out.includes("</body>") && !out.includes("<script data-trio-mafia-animation>"))
    out = out.replace("</body>", `${MAFIA_JS}</body>`);
  if (out.includes("</head>") && !out.includes("data-trio-bg-spiral"))
    out = out.replace("</head>", `${TRIO_BG_CSS}</head>`);
  if (out.includes("</body>") && !out.includes("<script data-trio-bg-spiral>"))
    out = out.replace("</body>", `${TRIO_BG_JS}</body>`);
  // Background restored to original calm behaviour (owner 2026-12-23
  // "رجعها زي القديم"): original nebula/stars/dust/parallax kept as-is;
  // only green accent colours become orange (GREEN_TO_ORANGE). The one
  // added guard: ignore height-only resize (Safari toolbar showing/
  // hiding while scrolling) so the seeded background never regenerates
  // or jumps mid-scroll on mobile. Width/orientation changes still resize.
  out = out.replace(
    "var rt; W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 150); }, { passive: true });",
    "var rt, lastW = innerWidth; W.addEventListener('resize', function () { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rt); rt = setTimeout(size, 150); }, { passive: true });",
  );
  // About hero: black-hole/accretion geometry removed entirely and
  // replaced with the luxury mafia war map (same canvas/presentation).
  if (out.includes("(function bhole()")) {
    // Mafia scene is driven by the injected mafia script; the old
    // black-hole/war-map canvas code must not draw a second scene.
    out = out.replace(/\(function bhole\(\) \{[\s\S]*?\}\)\(\);/, "/* trio mafia scene: see injected script */");
  }
  // About globe -> influence map: orange nodes/arcs, same motion.
  out = out
    .replaceAll("rgba(236,232,220,", "rgba(255,138,38,")
    .replaceAll("rgba(200,204,210,0.38)", "rgba(241,127,33,0.42)")
    .replace("ctx.lineWidth = 1;\n      ctx.stroke();", "ctx.lineWidth = 1; ctx.setLineDash([1, 5]); ctx.lineCap = 'round'; ctx.stroke(); ctx.setLineDash([]);");
  // Rename star-named scene classes/ids to planning-map names in every
  // served HTML/CSS/JS file, so no constellation naming remains anywhere
  // (selectors stay consistent because all text passes through here).
  out = out
    .replaceAll("hsky--pleiades", "hmap--operations")
    .replaceAll("hsky--cassiopeia", "hmap--planning")
    .replaceAll("hsky--dipper", "hmap--questions")
    .replaceAll("hsky--umi", "hmap--contact")
    .replaceAll("hsGpleiades", "hsGoperations")
    .replaceAll("hsGcassiopeia", "hsGplanning")
    .replaceAll("hsGdipper", "hsGquestions")
    .replaceAll("hsGumi", "hsGcontact")
    .replaceAll("hsky__neb", "hmap__smoke")
    .replaceAll("hsky__n", "hmap__n")
    .replaceAll("hsky", "hmap")
    .replaceAll("orion__", "tmap__")
    .replaceAll("orion", "tmap")
    .replaceAll("Orion", "Influence map")
    .replaceAll("ly__", "net__")
    .replaceAll("data-orion", "data-tmap");
  // Version-bump animation JS so cached space shapes never return.
  out = out
    .replace(/\/assets\/js\/fx\.js(\?v=[^"#\s]*)?/g, "/assets/js/fx.js?v=trio-bg-spiral-20261223")
    .replace(/\/assets\/js\/intro\.js(\?v=[^"#\s]*)?/g, "/assets/js/intro.js?v=trio-mafia-scene-20261222");
  return out;
}

// About mafia scene (2026-12-22, owner correction): ONE clean luxury
// mafia animated scene only — cigar smoke, embers, influence/war map,
// coin rings, chess-king/crown shadow, rich slow motion, pointer
// parallax. NOT the black hole, NOT a war-table image. The fixed sky
// canvas, habits figure, team globe, leaking Lyr labels and the
// line-split heading reveal are removed/neutralised on About only.
// Scene is pure SVG/CSS/canvas (always visible, no image to miss),
// full-bleed with radially blended edges, transparent background.
const ABOUT_CLEAN_CSS =
  "<style data-trio-about-clean>" +
  // Original layout preserved exactly: .bhole/.orion keep their
  // original position/size (absolute at hero side on desktop,
  // centred under the lead on mobile). The mafia drawing sits in
  // the original canvas box (5/4) with a fully transparent
  // background, blended into the hero — no panel, no moved layout.
  ".mafia-scene{position:relative;width:100%;aspect-ratio:5/4;overflow:visible;pointer-events:none;background:transparent}" +
  ".ms-vault{position:absolute;left:50%;top:54%;width:78%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;background:radial-gradient(circle,rgba(241,127,33,.28),rgba(241,127,33,.08) 46%,transparent 70%);filter:blur(6px)}" +
  ".ms-sealwrap{position:absolute;left:50%;top:50%;translate:-50% -50%;height:88%;animation:ms-stamp .9s cubic-bezier(.2,.9,.25,1) both}" +
  "@keyframes ms-stamp{0%{scale:1.35;opacity:0}60%{scale:.96;opacity:1}100%{scale:1;opacity:1}}" +
  ".ms-seal{height:100%;width:auto;display:block;overflow:visible;filter:drop-shadow(0 18px 34px rgba(0,0,0,.55)) drop-shadow(0 0 26px rgba(241,127,33,.35))}" +
  ".ms-seal-wax{stroke:rgba(255,138,38,.55);stroke-width:1.4}" +
  ".ms-seal-ring{fill:none;stroke:rgba(60,24,4,.55);stroke-width:2.2}" +
  ".ms-seal-ring--in{stroke:rgba(255,138,38,.65);stroke-width:1.2;stroke-dasharray:2 5}" +
  ".ms-seal-mark{fill:none;stroke:#ffffff;stroke-width:7;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 2px 3px rgba(90,40,0,.45))}" +
  ".ms-seal-dot{fill:#ffffff}" +
  ".ms-seal-smoke{fill:none;stroke:rgba(255,138,38,.95);stroke-width:3.6;stroke-linecap:round;stroke-dasharray:120;stroke-dashoffset:120;animation:ms-draw 2.6s ease .5s forwards}" +
  ".ms-seal-smoke--2{stroke:rgba(255,138,38,.95);animation-delay:.85s}.ms-seal-smoke--3{stroke:rgba(255,138,38,.55);animation-delay:1.15s}" +
  "@keyframes ms-draw{to{stroke-dashoffset:0}}" +
  ".ms-smoke{position:absolute;border-radius:50%;background:radial-gradient(ellipse,rgba(255,138,38,.18),rgba(241,127,33,.05) 55%,transparent 72%);filter:blur(24px);mix-blend-mode:screen;animation:ms-drift 10s ease-in-out infinite alternate}" +
  ".ms-smoke--1{width:64%;height:44%;top:2%;right:4%}.ms-smoke--2{width:54%;height:38%;bottom:0;right:28%;animation-delay:2.6s;opacity:.8}.ms-smoke--3{width:44%;height:34%;top:32%;left:2%;animation-delay:4.8s;opacity:.65}" +
  "@keyframes ms-drift{0%{margin:0 0;scale:1;rotate:0deg}50%{margin:-26px -38px;scale:1.14;rotate:2deg;opacity:.85}100%{margin:-46px 24px;scale:1.24;rotate:-2deg;opacity:.6}}" +
  ".ms-embers{position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:screen}" +
  ".ms-pin{position:absolute;transform:translate(-50%,-50%);text-align:center;z-index:3}" +
  ".ms-pin span{display:inline-block;padding:4px 11px;border-radius:999px;background:rgba(8,6,5,.55);border:1px solid rgba(241,127,33,.45);text-shadow:0 1px 8px rgba(0,0,0,.9);font-size:12.5px;font-weight:800;color:#f6e9dc;white-space:nowrap}" +
  "@media(max-width:640px){.mafia-scene{aspect-ratio:5/4}.ms-sealwrap{height:80%}.ms-pin span{font-size:11.5px;padding:3px 9px}}" +
  "@media(prefers-reduced-motion:reduce){.ms-smoke,.ms-sealwrap,.ms-seal-smoke{animation:none!important;stroke-dashoffset:0}}" +
  "</style>";

export function swapAboutCleanText(text: string, pathname: string): string {
  if (!/^\/(?:ar\/)?about\/?$/.test(pathname)) return text;
  // Mafia scene only; original fonts/layout/background preserved.
  // Remove leaking star labels next to habit rows.
  let out = text.replace(/<span class="habit__g"[^>]*>[^<]*<\/span>/g, "").replace(/[αβγδεζ]\s*Lyr/g, "");
  if (out.includes("</head>") && !out.includes("data-trio-about-clean"))
    out = out.replace("</head>", `${ABOUT_CLEAN_CSS}</head>`);
  return out;
}


// Live-original font system matched in full (Abdo, 2026-12-25:
// «طابق خطوط الأصلي الحالي بالكامل»). The live original replaced
// Cairo/Inter/Unbounded/Mono with custom DarkText (Arabic/Latin
// 400/600/700, weight bands 300-499/500-650/651-900) and an expanded
// Dark display file after the Dec-22 capture; the preview still served
// the captured Cairo system. Font files are self-hosted in R2 under
// dark-media-exact/fonts-live-20261225/ (new prefix, v4 untouched) and
// served at the live original's own /assets/fonts/ paths. Hero motto
// size stays Abdo's chosen 44/104 desktop, not the live 48/113.
const LIVE_FONT_CSS =
  "@font-face{font-family:DarkText;font-style:normal;font-weight:300 499;font-display:swap;src:url(/assets/fonts/dark-text-la-400.woff2?v=live-font-20261225) format(\"woff2\");unicode-range:U+0000-05FF,U+0700-074F,U+1E00-200B,U+2012-204E,U+2050-2E40}" +
  "@font-face{font-family:DarkText;font-style:normal;font-weight:300 499;font-display:swap;src:url(/assets/fonts/dark-text-ar-400.woff2?v=live-font-20261225) format(\"woff2\");unicode-range:U+0600-06FF,U+200C-200F,U+2010-2011,U+204F,U+FB50-FDFF,U+FE70-FEFC}" +
  "@font-face{font-family:DarkText;font-style:normal;font-weight:500 650;font-display:swap;src:url(/assets/fonts/dark-text-la-600.woff2?v=live-font-20261225) format(\"woff2\");unicode-range:U+0000-05FF,U+0700-074F,U+1E00-200B,U+2012-204E,U+2050-2E40}" +
  "@font-face{font-family:DarkText;font-style:normal;font-weight:500 650;font-display:swap;src:url(/assets/fonts/dark-text-ar-600.woff2?v=live-font-20261225) format(\"woff2\");unicode-range:U+0600-06FF,U+200C-200F,U+2010-2011,U+204F,U+FB50-FDFF,U+FE70-FEFC}" +
  "@font-face{font-family:DarkText;font-style:normal;font-weight:651 900;font-display:swap;src:url(/assets/fonts/dark-text-la-700.woff2?v=live-font-20261225) format(\"woff2\");unicode-range:U+0000-05FF,U+0700-074F,U+1E00-200B,U+2012-204E,U+2050-2E40}" +
  "@font-face{font-family:DarkText;font-style:normal;font-weight:651 900;font-display:swap;src:url(/assets/fonts/dark-text-ar-700.woff2?v=live-font-20261225) format(\"woff2\");unicode-range:U+0600-06FF,U+200C-200F,U+2010-2011,U+204F,U+FB50-FDFF,U+FE70-FEFC}" +
  "@font-face{font-family:Dark;font-style:normal;font-display:block;src:url(/assets/fonts/dark-ar.woff2?v=live-font-20261225) format(\"woff2\")}" +
  ":root{--sans:DarkText,system-ui,-apple-system,\"Segoe UI\",Roboto,Arial,sans-serif;--mono:DarkText,system-ui,sans-serif;--sub:DarkText,system-ui,sans-serif;--disp:Dark,DarkText,system-ui,sans-serif}" +
  // Live type scale (--t1..--t4, --lh) and the title rules using it,
  // copied from the live original 2026-12-25.
  ":root{--t1:clamp(24px,2.6vw,34px);--t2:clamp(20px,2vw,26px);--t3:clamp(18px,1.5vw,20px);--t4:16px;--lh:1.7}" +
  "html[lang=ar]{--lh:1.85}" +
  "html[lang=en]{--t1:clamp(26px,2.7vw,36px);--t2:clamp(24px,2.2vw,30px);--t3:clamp(22px,1.8vw,24px)}" +
  "html[lang] main :is(.work-card--lg .work-card__t,.disc__t,.svc-row__t,.proc.is-pin .step__t){font-size:var(--t1)}" +
  "html[lang] main :is(.work-card:not(.work-card--lg) .work-card__t,.incl__t,.eo-home__h h3,.stack__h,.prose h3){font-size:var(--t2)}" +
  "html[lang] main :is(.svc-index--compact .svc-row__t,.svc-card__t,.post-card__t,.deliver__item h3,.why__item h3,.habit h3,.pain__b h3,.sys__t,.proc:not(.is-pin) .step__t){font-size:var(--t3)}" +
  "html[lang] main .own__h{font-size:var(--t4)}" +
  "html[lang] main .sh--eco .sh__t{font-size:clamp(30px,5vw,68px)}" +
  "html[lang] main .offer-card__t{font-size:clamp(24px,3vw,36px);margin-bottom:16px}" +
  "html[lang] main :is(.deliver__item h3,.why__item h3,.habit h3,.pain__b h3,.eo-home__h h3,.own__h){margin-bottom:8px}" +
  "html[lang] main :is(.post-card__t){margin-bottom:-4px}" +
  "html[lang] main :is(.incl__t,.step__t){margin-bottom:16px}" +
  "html[lang] main .stack__h{margin-bottom:-4px}" +
  "html[lang] main .contact-side .h3{margin-bottom:-2px}" +
  "html[lang] main .svc-index:not(.svc-index--compact) .svc-row__t{margin-bottom:2px}" +
  "html[lang] main .prose>:is(h2,h3)+*{margin-top:16px}" +
  "html[lang] main :is(.prose,.prose .lead,.habit p,.step p,.article__dek,.sh__s,.hero__sub,.phero__l,.offer__x,.author__x,.testi__card blockquote,.facts__row p){line-height:var(--lh)}" +
  "html[lang] main .hero__sub{max-width:34em;font-size:clamp(18px,1.7vw,22px);color:var(--tx)}";

// Audit fixes 2026-12-23 (Abdo pasted list): background layering,
// desktop hero height, guarantee reveal opacity, WhatsApp/footer
// overlap, dark blog art, WhatsApp brand text, Arabic works title,
// bidi isolation, Western numerals on Arabic pages, hamza, readable
// small English labels, mobile-menu resize close. Preview only.
const AUDIT_CSS =
  "<style data-trio-audit-fixes>" +
  LIVE_FONT_CSS +
  ".sky{z-index:-2!important}" +
  // No black cover over the night-city background: the pages' legacy
  // .hero::after fades the hero's bottom 160px to solid var(--bg),
  // cutting the city horizon glow into a black band above the marquee
  // (Abdo, 2026-12-25: veil removal still not visible). Remove that layer
  // at serve time; the R2 page files themselves stay untouched.
  ".hero::after{display:none}" +
  "main,.sec,.ftr{position:relative;z-index:0}" +
  ".wrap{position:relative;z-index:1}" +
  // Melted-into-background fix (Abdo, 2026-12-25, city glow kept):
  // guarantees (.why__item) and service rows (.svc-row) are transparent
  // hairline grids in the original; the Dec-23 opaque rule turned them
  // into black slabs, so they leave the rule and go back to transparent.
  // Solid cards return to the original var(--card) instead of .92 black.
  ".testi__card,.work-card,.post-card a,.eo__i,.contact-quick a,.contact-list a,.contact-list .nolink{background-color:var(--card)!important}" +
  // Footer text sat over the bright city horizon (footer was transparent);
  // a soft scrim keeps the city faintly visible while text reads, and the
  // grid drops the empty fifth track left by the removed branches column.
  ".ftr{background:linear-gradient(180deg,rgba(5,6,5,0),rgba(5,6,5,.5) 36%,rgba(5,6,5,.88))}" +
  "@media(min-width:1100px){.ftr__top{grid-template-columns:1.4fr .9fr .8fr 1.4fr}}" +
  ".browser,.browser img,.post-card__art,.lead-post__art,figure img{position:relative;z-index:1}" +
  ".browser img{background:#111}" +
  ".why__item[data-reveal]{transition-delay:min(calc(var(--d,0)*80ms),240ms)}" +
  // No footer padding overrides: edges align with header/sections and the
  // bottom space returns to the original 28px desktop / 84px+safe-area
  // mobile (Abdo, 2026-12-25: «احذفها وخليه زي الأصلي بالضبط»).
  ".post-card__art,.lead-post__art{background:radial-gradient(90% 120% at 80% 0,rgba(241,127,33,.16),transparent 60%),#0d0b09!important}" +
  ".post-card__art .pa,.lead-post__art .pa{filter:none}" +
  "bdi{unicode-bidi:isolate}" +
  ".term__p{direction:ltr;unicode-bidi:isolate;display:inline-block}" +
  "@media(min-width:1024px){.menu{display:none!important}}" +
  ".menu__foot{padding-bottom:calc(40px + env(safe-area-inset-bottom))}" +
  ".menu{padding-bottom:env(safe-area-inset-bottom)}" +
  // Hero measurements = CURRENT live original, measured 2026-12-25
  // against dark-media-agency.net (Abdo: «متاكد نفس قياسات الاصلي؟
  // عشان فتحت لقيت لا»). English hero final live rules: small
  // clamp(22px,3vw,42px), big clamp(46px,7vw,98px) — already exact.
  // The live ARABIC page hero is the English slogan at its own
  // smaller final rules: odd clamp(18px,2.45vw,34px), even
  // clamp(37px,5.6vw,79px) (34/79 at 1440, 18/37 at 390). Our Arabic
  // two-phrase slogan therefore takes those exact sizes staggered
  // («انت تتخيل،» small solid, «واحنا نبدع» big outlined orange);
  // the earlier clamp(52px,7.75vw,112px) matched only block height
  // and read far bigger than the original. Block height is shorter
  // than the live 4-line title (145 vs 279 at 1440) because the
  // slogan is two phrases, not four fragments (Abdo rejected the
  // fragmented shape). Page titles: NO fit scaling — the earlier
  // fit classes shrank services/about/contact below the live
  // clamp(40px,7.4vw,108px); removed so every title renders at the
  // live original size (longer new copy may wrap, size stays live).
  ".hero__display{margin-bottom:clamp(20px,3vw,36px)}" +
  ".hero__h1{margin-bottom:clamp(24px,3.4vw,40px)}" +
  ".hero__trust{margin-top:28px}" +
  ".hero__display .hl:nth-child(odd)>span{font-size:clamp(22px,3vw,42px)!important}" +
  ".hero__display .hl:nth-child(even)>span{font-size:clamp(46px,7vw,98px)!important}" +
  "html[lang=ar] .hero__display{align-items:flex-end;text-align:right}" +
  "html[lang=ar] .hero__display.hero__display--ar-slogan{align-items:flex-start;text-align:right}.hero__display--ar-slogan .hl:nth-child(1)>span{background:linear-gradient(180deg,#fff 18%,#a9b2ad 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}.hero__display--ar-slogan .hl:nth-child(2)>span{background:none;color:#050605;-webkit-text-fill-color:#050605;text-shadow:-2px 0 0 rgba(241,127,33,.92),2px 0 0 rgba(241,127,33,.92),0 -2px 0 rgba(241,127,33,.92),0 2px 0 rgba(241,127,33,.92),-1.4px -1.4px 0 rgba(241,127,33,.92),1.4px -1.4px 0 rgba(241,127,33,.92),-1.4px 1.4px 0 rgba(241,127,33,.92),1.4px 1.4px 0 rgba(241,127,33,.92)}" +
  ".hero__display.hero__display--ar-slogan .hl:nth-child(1)>span{font-size:clamp(18px,2.45vw,34px)!important;line-height:1.3!important;white-space:nowrap}" +
  ".hero__display.hero__display--ar-slogan .hl:nth-child(2)>span{font-size:clamp(37px,5.6vw,79px)!important;line-height:1.25!important;white-space:nowrap}" +
  // Home works carousel on mobile (Abdo, 2026-12-25: «اعملها كاروسيل
  // أفقي على الموبايل»). Home grid only (#work; portfolio page uses
  // .work-grid--all outside #work and stays a vertical grid), mobile
  // only (desktop grid untouched), full card text kept, 82vw card with
  // a peek of the next card signalling the swipe. Mirrors the existing
  // .testi__track snap pattern. Rollback: delete this block.
  "@media(max-width:799px){" +
  "#work .work-grid{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain;margin-inline:calc(-1*var(--g));padding-inline:var(--g);scroll-padding-inline:var(--g);padding-bottom:4px}" +
  "#work .work-grid::-webkit-scrollbar{display:none}" +
  "#work .work-card{flex:0 0 min(82vw,340px);scroll-snap-align:start}" +
  "#work .work-card--lg .work-card__media{height:auto}" +
  "}" +
  // Home articles slider on mobile matched to the current live
  // original (Abdo, 2026-12-25: «طابق سلايدر المقالات مع
  // الأصلي»). Measured from live dark-media-agency.net HTML/CSS
  // on 2026-12-25: @media(max-width:799px) .is-home .post-grid
  // is a snap column-flow grid, card min(84%,420px), gap 14,
  // full-bleed margins, no arrows/dots/counter and no JS.
  // .is-home scopes it to home only; the blog page has no
  // .is-home and uses .post-grid--sky, so it stays a grid.
  // Desktop three columns untouched. Rollback: delete block.
  "@media(max-width:799px){" +
  ".is-home .post-grid{grid-auto-flow:column;grid-template-columns:none;grid-auto-columns:min(84%,420px);gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain;margin-inline:calc(-1*var(--g));padding-inline:var(--g);scroll-padding-inline:var(--g)}" +
  ".is-home .post-grid::-webkit-scrollbar{display:none}" +
  ".is-home .post-grid>*{scroll-snap-align:start;min-width:0}" +
  "}" +
  // Proof section matched to the current live original (Abdo,
  // 2026-12-25: «طابق القسمين مع الأصلي الحالي»). Numbers: two
  // columns on mobile, big number above its description (the DOM
  // already has dd first; column-reverse was flipping it). Proof
  // shots: titled cards in a horizontal snap slider at every
  // width, as the live original's .prail (grid-auto-columns
  // min(86%,440px), gap 16, arrows + dots). Desktop was a
  // three-column grid until 2026-12-25 because the live desktop
  // presentation had not been measured; Abdo flagged it
  // («السلايدر مش شبه الاساسي») and it now matches: two 440px
  // cards plus a cut third at desktop widths.
  // Steps timeline matched to the current live original (Abdo
  // photos, 2026-12-25: square orange icons rode over the step
  // titles). Cause: the original added these non-pin timeline
  // rules after the 22 Dec capture (44px number column, title and
  // text beside it), while our identity layer boxed .step__n
  // (crew-process border/background) with no column to sit in.
  // Port the original rules verbatim and un-box the number.
  ".is-home .proc:not(.is-pin) :is(.proc__num,.proc__rail){display:none}" +
  ".is-home .proc:not(.is-pin) .steps{gap:0}" +
  ".is-home .proc:not(.is-pin) .step{display:grid;grid-template-columns:44px minmax(0,1fr);padding:16px 0}" +
  ".is-home .proc:not(.is-pin) .step__n{grid-row:1/3;margin:0;font-size:20px;line-height:1.5;border:0;background:none}" +
  ".is-home .proc:not(.is-pin) .step__t{margin-bottom:4px}" +
  ".proc .crew-step-seal{display:none!important}" +
  // The SEO/ecommerce steps are .vflow, not .proc (Abdo phone
  // photo 2026-12-25: square icons still rode over the titles
  // after the .proc fix, which never touched this section).
  // Identity v4 injected a 58-70px square crew-step-seal with an
  // SVG map into .vflow__n; the live original has only the
  // 35px numbered circle there. Restore that circle exactly
  // (base .vflow CSS already matches live) and hide the seal
  // drawing, keeping the number. Rollback: delete these rules.
  ".vflow .vflow__n.crew-step-seal{position:absolute;display:grid!important;place-items:center;width:35px!important;height:35px!important;border-radius:50%!important;background:var(--bg)!important;border:1px solid var(--line2)!important;color:var(--mu)!important}" +
  ".vflow .vflow__n.crew-step-seal svg{display:none!important}" +
  ".vflow .vflow__n.crew-step-seal b{position:static;background:none;color:inherit;font:600 13px/1 var(--sub);padding:0}" +
  ".js .vflow .vflow__s.is-in .vflow__n.crew-step-seal{border-color:rgba(var(--gl),.55)!important;color:var(--tx)!important}" +
  ".vflow .vflow__s:last-child .vflow__n.crew-step-seal{background:var(--em)!important;border-color:var(--em)!important;color:#140b04!important}" +
  ".proof__n{flex-direction:column;justify-content:flex-start}" +
  "@media(max-width:639px){.proof__nums{grid-template-columns:repeat(2,1fr)}" +
  ".proof__n{padding:18px 16px;gap:8px}" +
  ".proof__n dd{font-size:26px}" +
  "html[lang=en] .proof__n dd{font-size:32px}" +
  ".proof__n dt{font-size:13px;line-height:1.55}}" +
  ".proof__shots{align-items:stretch}" +
  ".proof-shot{display:flex;flex-direction:column;gap:10px;padding:20px;border:1px solid var(--line);border-radius:var(--r2);background:rgba(9,8,7,.92)}" +
  ".proof-shot__eyebrow{margin:0;font-size:14px;font-weight:700;letter-spacing:.04em;color:#f17f21}" +
  ".proof-shot__t{margin:0;font-size:clamp(28px,2.4vw,34px);line-height:1.1;font-family:var(--disp);font-weight:400;letter-spacing:.005em;color:var(--tx)}" +
  "html[lang=ar] .proof-shot__t{font-family:Dark,var(--sans);font-weight:400;line-height:1.35}" +
  "html[lang=en] .proof-shot__t{font-size:clamp(34px,3vw,42px)}" +
  ".proof-shot figure{margin:0}" +
  ".proof-shot figcaption{margin-top:10px;color:var(--mu);font-size:14px;line-height:1.65}" +
  ".proof-shot__open{margin-top:auto;color:#f17f21;font-weight:700;font-size:14px;text-decoration:underline;text-underline-offset:4px}" +
  ".proof__shots{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain;padding-bottom:4px}" +
  ".proof__shots::-webkit-scrollbar{display:none}" +
  ".proof-shot{flex:0 0 min(86%,440px);scroll-snap-align:start;min-width:0}" +
  ".proof-shots__ctl{display:flex;align-items:center;gap:10px;margin-top:20px}" +
  ".proof-shots__btn{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;border:1px solid var(--line2);background:none;color:var(--tx);font-size:18px;cursor:pointer}" +
  ".proof-shots__dots{display:flex;gap:6px;align-items:center;margin-inline-start:auto}" +
  ".proof-shots__dots button{width:8px;height:8px;padding:0;border:0;border-radius:99px;background:rgba(255,255,255,.28);cursor:pointer;transition:width .35s,background .35s}" +
  ".proof-shots__dots button[aria-current=true]{width:26px;background:#f17f21}" +
  ".proof-shots__count{color:var(--mu);font-size:13.5px;direction:ltr}" +
  "@media(min-width:800px){.proof-shot figure a{display:block;aspect-ratio:5/2;overflow:hidden;border-radius:var(--r);background:#fff}" +
  ".proof-shot figure img{width:100%;height:100%;object-fit:cover;object-position:top}}" +
  "@media(max-width:799px){" +
  ".proof__shots{gap:14px;margin-inline:calc(-1*var(--g));padding-inline:var(--g);scroll-padding-inline:var(--g)}" +
  ".proof-shot{flex-basis:min(80vw,340px);padding:18px}" +
  "}" +
  // Case-study composition matched to the current live original:
  // browser frame ~92% of the wrap at ~1.45:1, screenshot fills the
  // width and is cropped vertically (top kept), phone mockup ~28%
  // of the frame over its bottom inline-end, extending slightly
  // below. Applies to all 38 case pages; images undistorted.
  // All card borders orange (Abdo, 2026-12-25: «كل حدود الكروت
  // برتقالية»). Identity v4 made only pain/own borders orange
  // rgba(217,106,53,.35); every other card kept the white --line
  // rgba(255,255,255,.08). One rule puts all card frames and the
  // hairline list dividers (why/deliver/habit/faq/sys/team/own/
  // svc-index rows) at the same orange; hover/open/active states go
  // stronger orange instead of white. Header/footer/nav, buttons,
  // form fields, tags/chips and icon circles are not cards and stay.
  ".card,.stats,.stat,.svc-card,.work-card,.step,.testi__card,.faq__item,.post-card a,.contact-quick a,.contact-list a,.contact-list .nolink,.deliver__item,.team__m,.sys,.offer,.pkg,.incl__col,.eo__i,.pain__b,.proof__n,.proof-shot,.offer-card,.own__col,.why,.why__item,.deliver,.faq,.systems,.team,.habits__list,.habit,.svc-index,.svc-index>li,.svc-index--compact>li,.own__cols,.own__col li,.eco__steps,.svc-card__f,.testi__card figcaption,.sys__w,.post-card__art{border-color:rgba(217,106,53,.35)}" +
  ".svc-card:hover,.work-card:hover,.post-card a:hover,.contact-quick a:hover,.contact-list a:hover,.sys:hover,.why__item:hover,.faq__item[open],.step.is-on,.testi__card.is-cur{border-color:rgba(241,127,33,.65)}" +
  // Interaction lighting unified orange, classified overrides (Abdo,
  // 2026-12-25: «وحد إضاءة التفاعل برتقالي مصنفة»). Root cause was
  // unconverted --em/--gl white variables; variables themselves stay
  // (body text --tx unchanged), only interaction states go logo
  // orange. Primary-button fill followed later the same day at
  // Abdo's choice (see Buttons below).
  // Service rows: wash, title, icon circle, arrow circle, tools.
  ".svc-row::before{background:linear-gradient(90deg,rgba(241,127,33,.09),transparent 70%)}" +
  "[dir=rtl] .svc-row::before{background:linear-gradient(270deg,rgba(241,127,33,.09),transparent 70%)}" +
  ".svc-row:hover .svc-row__t,.svc-row:focus-visible .svc-row__t,.svc-row.is-hot .svc-row__t{color:#ff8a26}" +
  ".svc-row:hover .svc-row__ic,.svc-row:focus-visible .svc-row__ic{border-color:rgba(241,127,33,.65);color:#ff8a26;box-shadow:0 0 0 6px rgba(241,127,33,.07),0 10px 26px -10px rgba(241,127,33,.5)}" +
  ".svc-row:hover .svc-row__go,.svc-row:focus-visible .svc-row__go{border-color:#f17f21;background:#f17f21;color:#140b04}" +
  ".svc-row:hover .tools--mini .tool__ic{color:#ffb877}" +
  ".svc-row:hover .tools--mini .tool:first-child .tool__ic{color:#ff8a26;filter:drop-shadow(0 0 6px rgba(241,127,33,.7))}" +
  // Buttons: primary fill logo orange (Abdo, 2026-12-25: «الشعار
  // في الهيرو وأزرار برتقالية» — the deferred white-fill decision),
  // dark text on it (contrast 7.2:1 on #f17f21), brighter orange
  // hover/focus, deeper orange active, light sheen; ghost hover
  // border/text orange as before.
  ".btn--primary{background:#f17f21;color:#140b04;border-color:#f17f21}" +
  ".btn--primary:hover{background:#ff8a26;color:#140b04;box-shadow:0 16px 36px -14px rgba(241,127,33,.55)}" +
  ".btn--primary:focus-visible{background:#ff8a26;color:#140b04}" +
  ".btn--primary:active{background:#d96a35;color:#140b04}" +
  ".btn--primary::after{background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%)}" +
  ".btn--ghost:hover{border-color:rgba(241,127,33,.65);color:#ff8a26}" +
  // Header/nav/menu/language/social/footer link states.
  ".nav a:hover{background:rgba(241,127,33,.09)}" +
  ".nav a[aria-current]{color:#ff8a26;background:rgba(241,127,33,.09);box-shadow:inset 0 -2px 0 #f17f21}" +
  ".menu__nav a:hover,.menu__nav a[aria-current]{color:#ff8a26}" +
  ".lang:hover{color:#ff8a26;border-color:rgba(241,127,33,.65)}" +
  ".social a:hover{color:#ff8a26;border-color:rgba(241,127,33,.65);background:rgba(241,127,33,.08)}" +
  ".ftr__col a:hover,.ftr__legal a:hover,.crumbs a:hover,.toc a:hover,.faq-group h2 a:hover{color:#ff8a26}" +
  ".disc__links a:hover{border-color:rgba(241,127,33,.65);color:#ff8a26;background:rgba(241,127,33,.08)}" +
  // Form field focus (error state untouched).
  ".field input:focus,.field select:focus,.field textarea:focus{border-color:#f17f21;box-shadow:0 0 0 4px rgba(241,127,33,.16)}" +
  ":focus-visible{outline-color:#f17f21}" +
  "::selection{background:#f17f21;color:#140b04}" +
  // FAQ open icon, carousel dots/arrows, client marquee.
  ".faq__item[open] .faq__ic{color:#ff8a26}" +
  ".testi__dots button[aria-current=true]::before{background:#f17f21}" +
  ".proof-shots__btn:hover,.proof-shots__btn:active{border-color:rgba(241,127,33,.65);color:#ff8a26}" +
  ".marq__i:hover{color:#ff8a26}" +
  ".topics button:hover{color:#ff8a26;border-color:rgba(241,127,33,.5)}" +
  // Custom cursor states.
  ".cur.is-link{border-color:rgba(241,127,33,.7);background:rgba(241,127,33,.08)}" +
  ".cur.is-view{background:#f17f21;border-color:#f17f21;color:#140b04}" +
  // Lit/active scenes: eco, steps, timeline, manifesto, vsig.
  ".eco__spoke.is-hot{stroke:rgba(241,127,33,.65)}" +
  ".eco__edge.is-on{stroke:#f17f21;filter:drop-shadow(0 0 6px rgba(241,127,33,.8))}" +
  ".eco__edge.is-done{stroke:rgba(241,127,33,.45)}" +
  ".eco__node:hover rect,.eco__node.is-on rect{stroke:#f17f21}" +
  ".eco__node.is-on rect{filter:drop-shadow(0 0 10px rgba(241,127,33,.5))}" +
  ".eco__node.is-on .eco__code,.eco__node:hover .eco__code{fill:#ff8a26}" +
  ".eco__steps li.is-on{border-color:rgba(241,127,33,.6);background:linear-gradient(90deg,rgba(241,127,33,.1),transparent 70%),var(--card)}" +
  "[dir=rtl] .eco__steps li.is-on{background:linear-gradient(270deg,rgba(241,127,33,.1),transparent 70%),var(--card)}" +
  ".eco__steps li.is-on span{color:#ff8a26}" +
  ".eco__steps li.is-done::before{background:rgba(241,127,33,.5)}" +
  ".step.is-on{background:linear-gradient(180deg,rgba(241,127,33,.07),transparent 60%),var(--card)}" +
  ".step.is-on .step__n{color:#ff8a26;text-shadow:0 0 18px rgba(241,127,33,.6)}" +
  ".timeline li.is-in::before,.timeline.is-js li.is-lit::before{background:#f17f21;filter:drop-shadow(0 0 9px rgba(241,127,33,.9))}" +
  ".manifesto span.em.is-lit{color:#ff8a26;text-shadow:0 0 30px rgba(241,127,33,.45)}" +
  ".vsig.is-js .vsig__rows li.is-on .vsig__dot,.vsig.is-js .vsig__rows li.is-done .vsig__dot{background:#f17f21;border-color:#f17f21}" +
  // Inner-page CTA panel: border, spark and glow orange.
  ".cta-band__in{border-color:rgba(217,106,53,.35)}" +
  ".cta-band__in::after{background:#f17f21;filter:drop-shadow(0 0 18px rgba(241,127,33,.65))}" +
  // Ownership columns identity (Abdo, 2026-12-25: «صبغة هوية
  // وعلامات برتقالية», then corrected: «طبقها على العمودين زي
  // بعض»). Identity v4 tinted .own__col--own with a 9% orange
  // gradient (original columns are fully transparent); over the
  // bright night-city horizon it read as a brown slab, so the tint
  // is softened to 5.5% and applied to BOTH columns alike, with
  // both titles and both marks (own checks via border, rent
  // dashes via background) in the same logo orange.
  ".own__col{background:linear-gradient(135deg,rgba(241,127,33,.055),transparent 75%)}" +
  ".own__col .own__h{color:#ff8a26}" +
  ".own__col li::before{border-color:#f17f21}" +
  ".own__col--rent li::before{background:#f17f21}" +
  ".case-shots{padding-bottom:34px}" +
  ".case-shots .browser{width:92%;margin-inline:auto}" +
  ".case-shots .browser--xl img{aspect-ratio:3/2;object-fit:cover;object-position:top}" +
  ".case-shots .phone{width:min(26%,300px);inset-inline-end:6%;bottom:0;z-index:2}" +
  "@media(max-width:639px){.case-shots .browser{width:94%}" +
  ".case-shots .browser--xl img{aspect-ratio:1.7}" +
  ".case-shots .phone{width:24%;inset-inline-end:5%}}" +
  // Cigar canvas edge dissolve (Abdo, 2026-12-25: «ذوب حواف
  // السيجار بقناع»). The cigar is the About hero's only canvas
  // drawing; fx.js paints its orange halo across the full
  // 400x320 rectangle and its own edge fade is too weak, so ~3%
  // tint still stands at the rectangle's edge and cuts off
  // suddenly — a visible square behind the cigar over the city
  // horizon, unlike the transparent SVG drawings. An elliptical
  // mask fades the canvas to zero before the rectangle's edge;
  // sizes/layout untouched, fx.js and R2 v4 untouched.
  // Rollback: delete this rule.
  ".cigar__c{-webkit-mask-image:radial-gradient(ellipse closest-side,#000 60%,transparent 98%);mask-image:radial-gradient(ellipse closest-side,#000 60%,transparent 98%)}" +
  // Fourth stat "٧٫٦×" stays on one line like the other numbers.
  ".stats .stat dd{white-space:nowrap}" +
  // Founders in the About council core (Abdo, 2026-12-25: the two
  // names crammed in one line looked «بيئة»): two balanced founder
  // cards, one per founder, black/orange like the rest of the site.
  ".tglobe .tglobe__core{width:min(88cqw,470px);padding:0;background:none}" +
  ".founders{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
  ".founder{border:1px solid rgba(217,106,53,.45);border-radius:16px;background:linear-gradient(160deg,rgba(26,17,10,.95),rgba(9,7,5,.95));padding:18px 10px 15px;text-align:center;box-shadow:0 18px 42px rgba(0,0,0,.5)}" +
  ".founder__av{width:46px;height:46px;margin:0 auto 11px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:20px;color:#140b04;background:linear-gradient(135deg,#ff8a26,#d96a35);border:1px solid rgba(255,138,38,.7);box-shadow:0 0 0 5px rgba(241,127,33,.12)}" +
  ".founder__n{display:block;font-weight:800;font-size:clamp(16px,4.4cqw,22px);line-height:1.4;color:var(--tx)}" +
  ".founder__r{display:block;margin-top:6px;font-size:12px;line-height:1.6;color:#ff8a26}" +
  ".founder__r::before{content:'';display:block;width:26px;height:2px;margin:0 auto 8px;background:#f17f21;border-radius:2px}" +
  // About "our weapons/tools" icons in identity orange (Abdo,
  // 2026-12-25: «الايقونات لسه بيضه حافظ عليها زي ما هي في كل حاجه
  // اللون بس ال يتغير بلونا»). The icons are SVG sprite symbols
  // (.stack .tool__ic, fill:currentColor) coloured near-white
  // #d6d3cd, white on hover, dark before reveal, with a white
  // toolon flash. Colour only: same shapes, sizes, chip
  // backgrounds and order; rest, pre-reveal, hover and the
  // reveal keyframes all turn logo orange. Rollback: delete.
  ".stack .tool__ic{color:#f17f21}" +
  ".js .stack:not(.is-in) .tool__ic{color:#f17f21}" +
  ".stack .tool:hover .tool__ic{color:#ff8a26;filter:drop-shadow(0 0 8px rgba(241,127,33,.7))}" +
  "@keyframes toolon{0%{color:#f17f21;filter:none}45%{color:#ff8a26;filter:drop-shadow(0 0 7px rgba(241,127,33,.55))}100%{color:#f17f21;filter:none}}" +
  // Drawing labels readable on mobile; same structure/animation.
  // Drawing writing = cigar writing exactly (Abdo): key 600 12px
  // sans orange, value 500 12.5px sans muted. SVG units scaled so
  // displayed size matches the cigar tags at mobile width.
  ".sym__n,.hsky__n{font:600 15px var(--sans)!important;fill:#f17f21;letter-spacing:0}" +
  "html[lang=en] .sym__n,html[lang=en] .hsky__n{font:600 14px var(--sans)!important}" +
  ".orion__cap{font:500 12.5px/1.6 var(--sans);color:var(--mu)}" +
  ".sym__shape{stroke-width:1.9}" +
  ".orion__cap{max-width:34em;margin-inline:auto;text-align:center}" +
  ".fam__s text{font:600 15px var(--sans)!important;fill:#f17f21}" +
  // Services drawing restored to the original (Abdo: the rebuild
  // was worse, the first was best): shape polished only, the old
  // entrance/hover animation untouched, one scene only.
  ".fam__svg{filter:drop-shadow(0 10px 34px rgba(241,127,33,.22))}" +
  ".fam__card{fill:#150d07;stroke:rgba(241,127,33,.55);stroke-width:1.1}" +
  ".fam__ring{stroke-width:1.6}" +
  ".fam__l{stroke:rgba(var(--orgl),.65);stroke-width:1.3}" +
  ".fam__glow{opacity:.6}" +
  "@media(max-width:820px){.fam__svg{max-width:min(100%,430px)}}" +
  "@media(max-width:820px){.orion.hsky{width:min(100%,360px);margin-inline:auto}.habits__sky{width:min(100%,300px);margin-inline:auto}.tglobe{margin-bottom:-24px}}" +
  "</style>";
const AUDIT_JS =
  "<script data-trio-audit-fixes>(function(){try{" +
  // Close mobile menu when viewport crosses to desktop.
  "var mq=matchMedia('(min-width:1024px)');" +
  "function closeMenu(){var m=document.querySelector('[data-menu]');if(m&&!m.hidden){m.hidden=true;var b=document.querySelector('[data-menu-open]');if(b)b.setAttribute('aria-expanded','false');document.documentElement.style.overflow='';document.body.style.overflow='';}}" +
  "if(mq.addEventListener)mq.addEventListener('change',function(e){if(e.matches)closeMenu();});" +
  "addEventListener('resize',function(){if(innerWidth>=1024)closeMenu();},{passive:true});" +
  // Reveal fallback: guarantee columns (and any reveal) never stay
  // stuck at low opacity once inside the viewport.
  "function reveal(){document.querySelectorAll('[data-reveal]:not(.is-in)').forEach(function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight*.92&&r.bottom>0)el.classList.add('is-in');});}" +
  "addEventListener('scroll',reveal,{passive:true});addEventListener('resize',reveal,{passive:true});" +
  "setTimeout(reveal,600);setTimeout(reveal,1600);reveal();" +
  // Proof-shots slider controls at every width: arrows + dots +
  // n/6 counter, mirroring the live original's .prail nav.
  "var track=document.querySelector('.proof__shots');" +
  "if(track&&track.children.length>1&&!document.querySelector('.proof-shots__ctl')){" +
  "var ar=document.documentElement.lang==='ar';" +
  "var ctl=document.createElement('div');ctl.className='proof-shots__ctl';" +
  "var prev=document.createElement('button');prev.type='button';prev.className='proof-shots__btn';prev.textContent=ar?'›':'‹';prev.setAttribute('aria-label',ar?'السابق':'Previous');" +
  "var next=document.createElement('button');next.type='button';next.className='proof-shots__btn';next.textContent=ar?'‹':'›';next.setAttribute('aria-label',ar?'التالي':'Next');" +
  "var count=document.createElement('span');count.className='proof-shots__count';" +
  "var dots=document.createElement('div');dots.className='proof-shots__dots';" +
  "var total=track.children.length;" +
  "function step(){var c=track.children[0];var g=parseFloat(getComputedStyle(track).columnGap)||16;return c?c.getBoundingClientRect().width+g:track.clientWidth;}" +
  "function idx(){return Math.min(total,Math.max(1,Math.round(Math.abs(track.scrollLeft)/step())+1));}" +
  "function paint(){var i=idx();count.textContent=i+' / '+total;[].forEach.call(dots.children,function(b,j){b.setAttribute('aria-current',j===i-1?'true':'false');});}" +
  "var dir=ar?-1:1;" +
  "for(var k=0;k<total;k++){(function(n){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',(n+1)+' / '+total);b.addEventListener('click',function(){track.scrollTo({left:dir*n*step(),behavior:'smooth'});});dots.appendChild(b);})(k);}" +
  "next.addEventListener('click',function(){track.scrollBy({left:dir*step(),behavior:'smooth'});});" +
  "prev.addEventListener('click',function(){track.scrollBy({left:-dir*step(),behavior:'smooth'});});" +
  "track.addEventListener('scroll',function(){requestAnimationFrame(paint);},{passive:true});" +
  "ctl.appendChild(prev);ctl.appendChild(next);ctl.appendChild(count);ctl.appendChild(dots);" +
  "track.parentNode.insertBefore(ctl,track.nextSibling);paint();}" +
  "}catch(e){}})();</script>";

// Proof section content matched to the current live original
// (2026-12-25): short intro, titled proof-shot cards with eyebrow,
// headline, screenshot, description and an open-full-image link.
// Titles/descriptions are the live original's own text (fetched
// 2026-12-25; descriptions match the existing figcaptions). Image
// URLs are preserved from the page itself; Arabic-Indic numerals
// stay literal (the Dec-23 Western-numeral conversion was removed
// 2026-12-25 to match the live original).
const PROOF_SHOTS_AR: Array<[string, string, string]> = [
  [
    "سحر كوزمتكس · شوبيفاي",
    "٢٬٨٥٣ طلبًا",
    "شوبيفاي، من ١ إلى ١٦ نوفمبر ٢٠٢٦: ٢٬٨٥٣ طلبًا ومبيعات ١٫٦١ مليون جنيه، بزيادة ١٤٦٪ في الطلبات و١٣٧٪ في المبيعات عن الـ١٦ يومًا السابقة.",
  ],
  [
    "سحر كوزمتكس · تيك توك",
    "١٬٢٧٨ عملية شراء",
    "تيك توك، من ١ إلى ٨ نوفمبر ٢٠٢٦: ١٬٢٧٨ عملية شراء من الموقع بقيمة ٦٦٤٬٧٤٧ جنيه من إنفاق ٥٢٬٧٣٨ جنيه، بعائد ١٢٫٦ ضعف.",
  ],
  [
    "سحر كوزمتكس · تيك توك",
    "٣٣٥ عملية شراء",
    "تيك توك، يوم واحد، ٥ نوفمبر ٢٠٢٦: ٣٣٥ عملية شراء من الموقع بقيمة ١٧٢٬٧٣٢ جنيه من إنفاق ١٢٬٠٣٧ جنيه، بعائد ١٤٫٣٥ ضعف.",
  ],
  [
    "سحر كوزمتكس · ميتا",
    "٧٣٦ عملية شراء",
    "ميتا، من ١٦ أكتوبر إلى ٩ نوفمبر ٢٠٢٦: ٧٣٦ عملية شراء من الموقع بقيمة ٤٤٨٬١٨١ جنيه من إنفاق ٥٢٬٦٩٧ جنيه، بعائد ٨٫٥ ضعف.",
  ],
  [
    "سحر كوزمتكس · تيك توك",
    "عائد ٢٤٫٦٧ ضعف",
    "تيك توك، يوم واحد، ٢٦ أكتوبر ٢٠٢٦: مشتريات من الموقع بقيمة ٤٠٬٤٠٦ جنيه من إنفاق ١٬٦٣٨ جنيه، بعائد ٢٤٫٦٧ ضعف وتكلفة ٢٢٫٧٥ جنيه للشراء.",
  ],
  [
    "Jewellerycom · ميتا",
    "أعلى عائد ١١٫٢٩ ضعف",
    "ميتا، مارس وأبريل ٢٠٢٦: ٢٦ عملية شراء من الموقع بقيمة ٦٣٬١٩١ جنيه من إنفاق ٦٬٠٢٦ جنيه في حملة واحدة، بعائد ١٠٫٤٩ ضعف، و٥٥ عملية شراء بقيمة ٤٨٬٦٧٦ جنيه في حملة أخرى، وأعلى عائد ١١٫٢٩ ضعف.",
  ],
];
const PROOF_SHOTS_EN: Array<[string, string, string]> = [
  [
    "Sehr Cosmetics · Shopify",
    "2,853 orders",
    "Shopify, 1 to 16 November 2026: 2,853 orders and EGP 1.61 million in sales, 146% more orders and 137% more sales than the 16 days before.",
  ],
  [
    "Sehr Cosmetics · TikTok",
    "1,278 purchases",
    "TikTok Ads, 1 to 8 November 2026: 1,278 website purchases worth EGP 664,747 from EGP 52,738 spent, a 12.6 return.",
  ],
  [
    "Sehr Cosmetics · TikTok",
    "335 purchases",
    "TikTok Ads, one day, 5 November 2026: 335 website purchases worth EGP 172,732 from EGP 12,037 spent, a 14.35 return.",
  ],
  [
    "Sehr Cosmetics · Meta",
    "736 purchases",
    "Meta Ads, 16 October to 9 November 2026: 736 website purchases worth EGP 448,181 from EGP 52,697 spent, an 8.5 return.",
  ],
  [
    "Sehr Cosmetics · TikTok",
    "24.67x return",
    "TikTok Ads, one day, 26 October 2026: EGP 40,406 in website purchases from EGP 1,638 spent, a 24.67 return at EGP 22.75 per purchase.",
  ],
  [
    "Jewellerycom · Meta",
    "11.29x best return",
    "Meta Ads, March and April 2026: 26 website purchases worth EGP 63,191 from EGP 6,026 spent on one campaign, a 10.49 return, 55 purchases worth EGP 48,676 on another, and a best return of 11.29.",
  ],
];

export function swapProofMatchText(text: string, isAr: boolean): string {
  if (!text.includes('class="proof__shots"') || text.includes("proof-shot__eyebrow"))
    return text;
  let out = text;
  out = isAr
    ? out.replace(
        "وافق عميلان على نشر نتائجهما. الأول سحر كوزمتكس، بأرقام ميتا وتيك توك والمتجر في أكتوبر ونوفمبر ٢٠٢٦. والثاني Jewellerycom، بأرقام ميتا في مارس وأبريل ٢٠٢٦. ولا ننشر أرقام أي عميل إلا بإذنه.",
        "نتائج سحر كوزمتكس و Jewellerycom في ٢٠٢٦، منشورة بموافقتهما.",
      )
    : out.replace(
        "Two clients agreed to publish their results. Sehr Cosmetics shared its Meta, TikTok and store numbers for October and November 2026, and Jewellerycom its Meta numbers for March and April 2026. We publish a client’s numbers only with that client’s permission.",
        "Sehr Cosmetics and Jewellerycom in 2026, published with their permission.",
      );
  const shots = isAr ? PROOF_SHOTS_AR : PROOF_SHOTS_EN;
  const openLabel = isAr ? "افتح الصورة كاملة" : "Open the full screenshot";
  out = out.replace(
    /<ul class="proof__shots">([\s\S]*?)<\/ul>/,
    (whole, inner: string) => {
      const items = [...inner.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)];
      if (items.length !== shots.length) return whole;
      const cards = items.map((item, i) => {
        const href = item[1].match(/<a href="([^"]+)"/)?.[1] ?? "";
        const img = item[1].match(/<img [^>]*>/)?.[0] ?? "";
        if (!href || !img) return item[0];
        const [eyebrow, title, desc] = shots[i];
        return (
          `<li class="proof-shot" data-reveal style="--d:${i % 2}">` +
          `<p class="proof-shot__eyebrow">${eyebrow}</p>` +
          `<h3 class="proof-shot__t">${title}</h3>` +
          `<figure><a href="${href}" target="_blank" rel="noopener">${img}</a>` +
          `<figcaption>${desc}</figcaption></figure>` +
          `<a class="proof-shot__open" href="${href}" target="_blank" rel="noopener">${openLabel}</a></li>`
        );
      });
      return `<ul class="proof__shots">${cards.join("")}</ul>`;
    },
  );
  return out;
}

// Home closing CTA band removed to match the current live original
// (Abdo, 2026-12-25: «احذفها من الرئيسية زي الأصلي الحالي»). The live
// original dropped .cta-band from the home page after the Dec-22
// capture (home goes blog -> contact section directly) while keeping
// it on inner pages, so only the Arabic/English home pages lose it.
export function swapHomeCtaText(text: string, pathname: string): string {
  if (!/^\/(?:ar\/?)?$/.test(pathname)) return text;
  return text.replace(/<section class="cta-band">[\s\S]*?<\/section>\s*/, "");
}


// Services removal + marketing-first reorder (Abdo, 2026-12-25:
// «اعتمد ترتيب الماركيتنج ده ونفذ» — a marketing company, marketing
// work first). Removed: web apps & systems, ERP/CRM systems, mobile
// apps. Filming & editing becomes editing only. Approved order:
// ads/marketing, content/social, editing, brand identity, SEO/AI,
// growth strategy, websites, online stores, automation. Past-work
// articles, case studies and testimonials stay as a record; only
// their links/CTAs to removed services are dropped or retargeted.
// Editing price stays as already listed (EGP 900/reel); filming
// prices are removed.
const SERVICE_ORDER = [
  "digital-marketing",
  "social-media-content",
  "filming-video-editing",
  "brand-identity",
  "seo",
  "business-development",
  "web-development-services",
  "ecommerce",
  "business-automation",
];
const REMOVED_SERVICES = new Set([
  "web-app-development-services",
  "erp-crm-business-systems",
  "app-development",
]);
function serviceSlug(href: string): string {
  const m = href.match(/\/(?:services\/)?([a-z-]+)\/?(?:[?#].*)?$/);
  return m ? m[1] : "";
}
// Balanced element spans for a tag whose opening tag matches `open`.
function elementSpans(
  html: string,
  open: RegExp,
  tag: string,
): Array<[number, number]> {
  const spans: Array<[number, number]> = [];
  const tagRe = new RegExp(`<${tag}(?:\\s[^>]*)?>|</${tag}>`, "g");
  let m: RegExpExecArray | null;
  const openRe = new RegExp(open.source, "g");
  while ((m = openRe.exec(html))) {
    let depth = 0;
    tagRe.lastIndex = m.index;
    let t: RegExpExecArray | null;
    let end = -1;
    while ((t = tagRe.exec(html))) {
      if (t[0].startsWith("</")) {
        depth--;
        if (depth === 0) { end = tagRe.lastIndex; break; }
      } else if (!t[0].endsWith("/>")) depth++;
    }
    if (end > 0) {
      spans.push([m.index, end]);
      openRe.lastIndex = end;
    }
  }
  return spans;
}
function directLiSpans(inner: string): Array<[number, number]> {
  const spans: Array<[number, number]> = [];
  const re = /<li(?:\s[^>]*)?>|<\/li>/g;
  let depth = 0;
  let start = -1;
  let m: RegExpExecArray | null;
  while ((m = re.exec(inner))) {
    if (m[0].startsWith("</")) {
      depth--;
      if (depth === 0 && start >= 0) spans.push([start, re.lastIndex]);
    } else {
      if (depth === 0) start = m.index;
      depth++;
    }
  }
  return spans;
}
function renameEditingRow(li: string): string {
  return li
    .replaceAll("التصوير والمونتاج", "المونتاج")
    .replaceAll("Filming &amp; editing", "Video editing")
    .replaceAll("Filming & editing", "Video editing")
    .replace(
      "نصوّر في مكانك بالآيفون أو بكاميرا احترافية. ثم نمنتج الفيديو بكتابة متحركة ومؤثرات صوتية، وبالمقاس المناسب لكل منصة: طولي للريلز والستوري، وعرضي ليوتيوب والشاشات.",
      "ترسل لنا الفيديوهات ونمنتجها بكتابة متحركة ومؤثرات صوتية، وبالمقاس المناسب لكل منصة: طولي للريلز والستوري، وعرضي ليوتيوب والشاشات.",
    )
    .replace(
      "We film at your place with an iPhone or a professional camera. Then we edit with moving text and sound effects, in the right size for each platform: vertical for reels and stories, wide for YouTube and screens.",
      "Send us your videos and we edit them with moving text and sound effects, in the right size for each platform: vertical for reels and stories, wide for YouTube and screens.",
    )
    .replaceAll("١٬٢٠٠ جنيه", "٩٠٠ جنيه")
    .replaceAll("EGP 1,200", "EGP 900")
    .replaceAll("٢٩ دولار", "١٩ دولار")
    .replaceAll("$29", "$19");
}
// Reorder/drop/rename the direct <li> service items of a list.
function reorderServiceLis(listHtml: string): string {
  const openEnd = listHtml.indexOf(">") + 1;
  const closeStart = listHtml.lastIndexOf("</ul>");
  if (openEnd <= 0 || closeStart < 0) return listHtml;
  const inner = listHtml.slice(openEnd, closeStart);
  const spans = directLiSpans(inner);
  if (spans.length < 2) return listHtml;
  type Item = { slug: string; html: string; idx: number };
  const items: Item[] = [];
  let known = 0;
  spans.forEach(([s, e], idx) => {
    const li = inner.slice(s, e);
    const href = li.match(/href="([^"]+)"/)?.[1] ?? "";
    const slug = serviceSlug(href);
    if (SERVICE_ORDER.includes(slug) || REMOVED_SERVICES.has(slug)) known++;
    items.push({ slug, html: li, idx });
  });
  if (known < 2) return listHtml;
  const kept = items
    .filter((it) => !REMOVED_SERVICES.has(it.slug))
    .sort((a, b) => {
      const ai = SERVICE_ORDER.indexOf(a.slug);
      const bi = SERVICE_ORDER.indexOf(b.slug);
      const av = ai < 0 ? 99 : ai;
      const bv = bi < 0 ? 99 : bi;
      return av - bv || a.idx - b.idx;
    })
    .map((it, i) => {
      let li = it.slug === "filming-video-editing" ? renameEditingRow(it.html) : it.html;
      li = li.replace(/style="--d:\d+"/, `style="--d:${i + 1}"`);
      return li;
    });
  return listHtml.slice(0, openEnd) + kept.join("") + listHtml.slice(closeStart);
}
function reorderServiceLists(html: string, open: RegExp): string {
  const spans = elementSpans(html, open, "ul");
  let out = html;
  for (let i = spans.length - 1; i >= 0; i--) {
    const [s, e] = spans[i];
    out = out.slice(0, s) + reorderServiceLis(out.slice(s, e)) + out.slice(e);
  }
  return out;
}
// Drop balanced elements whose opening tag matches and whose inner
// HTML contains `needle` (faq groups, calculator labels/chips).
function dropElements(html: string, open: RegExp, tag: string, needle: RegExp): string {
  const spans = elementSpans(html, open, tag);
  let out = html;
  for (let i = spans.length - 1; i >= 0; i--) {
    const [s, e] = spans[i];
    if (needle.test(out.slice(s, e))) out = out.slice(0, s) + out.slice(e);
  }
  return out;
}
const SERVICE_TEXT_SWAPS: Array<[string, string]> = [
  // Titles / meta / structured-data descriptions (marketing first).
  ["شركة تصميم مواقع وتطبيقات في مصر | تريو فايب", "شركة تسويق رقمي ومحتوى وإعلانات في مصر | تريو فايب"],
  ["Web Development &amp; Apps Company in Egypt | Trio Vibe", "Digital Marketing, Content &amp; Ads Company in Egypt | Trio Vibe"],
  ["Web Development & Apps Company in Egypt | Trio Vibe", "Digital Marketing, Content & Ads Company in Egypt | Trio Vibe"],
  ["مواقع تبدأ من ١٥٬٠٠٠ جنيه، وتطبيقات موبايل، وأنظمة ERP و CRM، وإعلانات تجلب العملاء.", "إعلانات ومحتوى ومونتاج وهوية بصرية تجلب العملاء، ومواقع ومتاجر تبدأ من ١٥٬٠٠٠ جنيه."],
  ["Websites from $279, mobile apps, ERP and CRM systems, and ads that bring customers.", "Ads, content, video editing and brand identity that bring customers, plus websites and stores from $279."],
  ["خدمات تريو فايب: مواقع وتطبيقات وهوية بصرية وتسويق رقمي", "خدمات تريو فايب: إعلانات ومحتوى ومونتاج وهوية بصرية وتسويق رقمي"],
  ["Services: Web, Apps, Branding &amp; Marketing | Trio Vibe", "Services: Ads, Content, Editing, Branding &amp; Marketing | Trio Vibe"],
  ["Services: Web, Apps, Branding & Marketing | Trio Vibe", "Services: Ads, Content, Editing, Branding & Marketing | Trio Vibe"],
  ["حاسبة تكلفة تصميم موقع أو متجر أو تطبيق | تريو فايب", "حاسبة تكلفة تصميم موقع أو متجر | تريو فايب"],
  ["اختر نوع مشروعك وما يحتاجه، واعرف السعر المبدئي ومدة التنفيذ فورًا: مواقع ومتاجر وأنظمة ERP وتطبيقات، وبدون تسجيل.", "اختر نوع مشروعك وما يحتاجه، واعرف السعر المبدئي ومدة التنفيذ فورًا: مواقع ومتاجر، وبدون تسجيل."],
  // Hero / intro lines.
  ["وكالة تطوير مواقع وتطبيقات وهوية بصرية وتسويق رقمي في القاهرة", "وكالة تسويق رقمي ومحتوى وإعلانات وهوية بصرية في القاهرة"],
  ["فريق واحد يصمم هويتك ويبني موقعك أو نظامك بكود خاص ويدير الإعلانات التي تجلب له العملاء.", "فريق واحد يدير إعلاناتك ومحتواك، ويصمم هويتك ويبني موقعك بكود خاص، فتجلب الإعلانات العملاء إلى مكان جاهز لاستقبالهم."],
  ["نصمّم ونبني المواقع والمتاجر الإلكترونية وتطبيقات الويب والموبايل وأنظمة الشركات والهويات البصرية. وندير أيضًا الإعلانات على ميتا وجوجل وتيك توك، ومحتوى", "ندير الإعلانات على ميتا وجوجل وتيك توك، ومحتوى"],
  ["We design and build websites, online stores, web and mobile apps, business systems and brand identities. We also run ads on Meta, Google and TikTok, manage social", "We run ads on Meta, Google and TikTok, manage social"],
  // Footer / about identity line.
  ["في الهوية البصرية والمواقع والأنظمة المبنية بكود خاص والتسويق الرقمي.", "في التسويق الرقمي والمحتوى والمونتاج والهوية البصرية والمواقع والمتاجر الإلكترونية."],
  ["on brand identity, custom-coded websites and business systems, and digital marketing.", "on digital marketing, content, video editing, brand identity, websites and online stores."],
  // Discount banner list.
  ["المواقع والمتاجر وتطبيقات الويب والأنظمة وتطبيقات الموبايل والهوية البصرية واستراتيجية النمو والإعلانات و SEO.", "الإعلانات والمحتوى والمونتاج والهوية البصرية واستراتيجية النمو والمواقع والمتاجر و SEO."],
  // FAQ / guarantee / pricing mentions.
  ["وتطبيقات الويب المخصصة من ٤٥٬٠٠٠ جنيه.", ""],
  ["and custom web apps from $829.", ""],
  ["أما نظام ERP الكامل أو المنصة الكبيرة فيبدأ العمل فيهما بمرحلة تحليل مدفوعة.", "أما المشاريع الكبيرة فيبدأ العمل فيها بمرحلة تحليل مدفوعة."],
  ["A full ERP or a large platform starts with a paid discovery phase.", "Large projects start with a paid discovery phase."],
  // Services-page specialty groups.
  ["مواقع وتطبيقات تصمد بعد الإطلاق.", "مواقع ومتاجر تصمد بعد الإطلاق."],
  ["Websites and apps that hold up after launch.", "Websites and stores that hold up after launch."],
  ["صفحات هبوط ومواقع شركات ومتاجر وتطبيقات ويب وموبايل. يكتب كودها مطوّرونا ونختبرها على هواتف حقيقية، ثم نسلّمها لك بكل الصلاحيات.", "صفحات هبوط ومواقع شركات ومتاجر إلكترونية. يكتب كودها مطوّرونا ونختبرها على هواتف حقيقية، ثم نسلّمها لك بكل الصلاحيات."],
  ["Landing pages, company sites, stores, web apps and mobile apps. Written by our own developers, tested on real phones and handed over with every key.", "Landing pages, company sites and online stores. Written by our own developers, tested on real phones and handed over with every key."],
  ["نظام واحد بدلًا من خمسة ملفات.", "أدواتك تعمل معًا بدلًا من خمسة ملفات."],
  ["ERP و CRM والمخزون والموارد البشرية والمحتوى في نظام واحد متصل بموقعك ومتجرك وإعلاناتك.", "نربط أدواتك الحالية بموقعك ومتجرك وإعلاناتك، فيصل الطلب والعميل المحتمل إلى الشخص المسؤول دون نقل يدوي."],
  ["خزنة الأنظمة — العملاء والحسابات والمخزون والمحتوى في منظومة واحدة", "أتمتة الأعمال — الطلبات والعملاء والمتابعة دون نقل يدوي"],
  // Order-flow steps (CRM/ERP steps become automation steps).
  ["نظام CRM يحفظ العميل ويسجّل الحملة التي جاءت به.", "العميل المحتمل يُحفظ تلقائيًا مع الحملة التي جاءت به."],
  ["نظام ERP يصدر الفاتورة ويسجّل الإيراد.", "الفاتورة تصدر وتُسجَّل تلقائيًا في أدواتك."],
  ["بيع مسجّل في CRM", "بيع مسجّل تلقائيًا"],
  ["مواقع وتطبيقات", "مواقع ومتاجر"],
  ["Websites and apps", "Websites and stores"],
  ["نظام واحد", "أتمتة تربط أدواتك"],
  ["مسجّل في CRM", "مسجّل تلقائيًا"],
  ["recorded in CRM", "recorded automatically"],
  ['<a href="/ar/services/">أنظمة ERP و CRM', '<a href="/ar/services/business-automation/">أتمتة الأعمال'],
  ['<a href="/services/">ERP, CRM &amp; business systems', '<a href="/services/business-automation/">Automation'],
  ["web development, mobile apps, branding, SEO and digital marketing", "digital marketing, content, video editing, branding, SEO and websites"],
  ["تطوير مواقع وتطبيقات وهوية بصرية وسيو وتسويق رقمي", "تسويق رقمي ومحتوى ومونتاج وهوية بصرية وسيو ومواقع"],
  ["One system instead of five spreadsheets.", "Your tools working together instead of five spreadsheets."],
  ["ERP, CRM, inventory, HR and content in one system, wired to your website, store and ads.", "We wire your current tools to your website, store and ads, so orders and leads reach the right person with no manual copying."],
  ["The systems vault — customers, accounts, stock and content in one system", "Business automation — orders, customers and follow-up with no manual copying"],
  ["Logged in the CRM", "Logged automatically"],
  ["The CRM saves the customer and tags the campaign that brought them.", "The lead is saved automatically with the campaign that brought them."],
  ["The ERP issues the invoice and books the revenue.", "The invoice is issued and booked automatically in your tools."],
  ["Stock drops in the inventory system and the warehouse gets a pick list.", "Stock drops automatically and the warehouse gets a pick list."],
  ["المخزون ينقص تلقائيًا، والمستودع يستلم قائمة تجهيز.", "المخزون ينقص تلقائيًا، والمستودع يستلم قائمة تجهيز."],
  ["الاثنان متاحان. ترسل لنا الفيديوهات ونحن نمنتجها، أو نصوّر عندك بالآيفون أو بكاميرا احترافية. والتصوير بسعر لكل ريل، والزيارة تبدأ من ٤ ريلز.", "ترسل لنا الفيديوهات ونحن نمنتجها بسعر لكل ريل، وتسلّم جاهزة للنشر."],
  ["Both are available. You send us the footage and we edit it, or we film at your place with an iPhone or a professional camera. Filming is priced per reel, and a visit starts at 4 reels.", "You send us the footage and we edit it, priced per reel, delivered ready to post."],
  ["Filming and editing for a real estate developer", "Video editing for a real estate developer"],
  ["Both work. You send us your own footage and we edit it, or we film at your place with an iPhone or a professional camera. Filming is priced per reel, and a visit starts at 4 reels.", "You send us your own footage and we edit it, priced per reel, delivered ready to post."],
  // Editing rename in remaining marketing copy.
  ["التصوير والمونتاج", "المونتاج"],
  ["تصوير ومونتاج", "مونتاج"],
  ["Filming &amp; editing", "Video editing"],
  ["Filming & editing", "Video editing"],
  ["Filming and video editing", "Video editing"],
];
export function swapServicesText(text: string, pathname: string): string {
  let out = text;
  const isAr = pathname.startsWith("/ar");
  // Sitemap: drop removed service URLs.
  if (pathname === "/sitemap.xml") {
    return out.replace(/<url>[\s\S]*?<\/url>/g, (block) =>
      [...REMOVED_SERVICES].some((s) => block.includes(`/${s}/`)) ? "" : block,
    );
  }
  // Service lists everywhere: home/services/other-services rows,
  // footer column, specialty link lists.
  out = reorderServiceLists(out, /<ul class="svc-index[^"]*">/);
  out = reorderServiceLists(out, /<ul class="disc__links">/);
  const footerAt = out.search(/<footer[\s>]/);
  if (footerAt >= 0) {
    out =
      out.slice(0, footerAt) +
      reorderServiceLists(out.slice(footerAt), /<ul>/);
  }
  // FAQ groups for removed services; remaining groups marketing-first.
  {
    const spans = elementSpans(out, /<div class="faq-group">/, "div");
    if (spans.length > 2) {
      const groups = spans.map(([s, e], idx) => {
        const html = out.slice(s, e);
        const href = html.match(/<h2[^>]*><a href="([^"]+)"/)?.[1] ?? "";
        return { slug: serviceSlug(href), html, idx, s, e };
      });
      const kept = groups
        .filter((g) => !REMOVED_SERVICES.has(g.slug))
        .sort((a, b) => {
          const av = a.slug === "" ? -1 : SERVICE_ORDER.indexOf(a.slug);
          const bv = b.slug === "" ? -1 : SERVICE_ORDER.indexOf(b.slug);
          return (av < 0 ? 99 : av) - (bv < 0 ? 99 : bv) || a.idx - b.idx;
        });
      const first = spans[0][0];
      const last = spans[spans.length - 1][1];
      const between = out.slice(first, last);
      // Only rebuild when groups are contiguous siblings.
      if (!between.replace(/<div class="faq-group">[\s\S]*?(?=<div class="faq-group">|$)/g, "").trim())
        out = out.slice(0, first) + kept.map((g) => g.html).join("") + out.slice(last);
      else
        for (let i = spans.length - 1; i >= 0; i--)
          if (REMOVED_SERVICES.has(groups[i].slug))
            out = out.slice(0, spans[i][0]) + out.slice(spans[i][1]);
    }
  }
  // Contact-form service options: drop removed, marketing-first.
  out = out.replace(/<select[^>]*>[\s\S]*?<\/select>/g, (sel) => {
    if (!sel.includes('value="digital_marketing"')) return sel;
    const optOrder = [
      "digital_marketing", "social_content", "filming", "brand_identity",
      "seo", "business_development", "web_development", "ecommerce",
      "workflow_automation", "other",
    ];
    const opts = [...sel.matchAll(/<option[^>]*value="([^"]*)"[^>]*>[\s\S]*?<\/option>/g)];
    const kept = opts
      .filter((o) => !["web_app", "business_systems", "app_development"].includes(o[1]))
      .sort((a, b) => optOrder.indexOf(a[1]) - optOrder.indexOf(b[1]));
    const open = sel.slice(0, sel.indexOf(">") + 1);
    return (
      open +
      kept
        .map((o) =>
          o[0]
            .replace("التصوير والمونتاج", "المونتاج")
            .replace("Filming and video editing", "Video editing"),
        )
        .join("") +
      "</select>"
    );
  });
  // Cost calculator: removed project-type cards, mobile add-on chip,
  // and their inline pricing-config branches.
  out = dropElements(out, /<label class="opt">/, "label",
    /name="type" value="(?:webapp|system|app)"/);
  out = dropElements(out, /<label class="chip"[^>]*>/, "label",
    /data-ask-opt="mobile"/);
  out = dropElements(out, /<fieldset class="qs" data-q="(?:scope|users|now|screens|who)"[^>]*>/, "fieldset", /./);
  for (const key of ["webapp", "system", "app"]) {
    const at = out.indexOf(`"${key}":{`);
    if (at >= 0) {
      let depth = 0;
      let i = at + key.length + 3;
      for (; i < out.length; i++) {
        if (out[i] === "{") depth++;
        else if (out[i] === "}") { depth--; if (depth === 0) { i++; break; } }
      }
      out = out.slice(0, at) + out.slice(out[i] === "," ? i + 1 : i);
    }
  }
  out = out.replaceAll('"mobile",', "").replaceAll(',"mobile"', "");
  // Structured-data offers: drop removed, marketing-first, rename.
  out = out.replace(
    /(?:\{"@type":"Offer","itemOffered":\{"@type":"Service","name":"[^"]*","url":"[^"]*"\}\},?)+/g,
    (seq) => {
      const offers = [...seq.matchAll(/\{"@type":"Offer","itemOffered":\{"@type":"Service","name":"([^"]*)","url":"([^"]*)"\}\}/g)];
      if (offers.length < 2) return seq;
      const kept = offers
        .filter((o) => !REMOVED_SERVICES.has(serviceSlug(o[2])))
        .sort(
          (a, b) =>
            SERVICE_ORDER.indexOf(serviceSlug(a[2])) -
            SERVICE_ORDER.indexOf(serviceSlug(b[2])),
        )
        .map((o) =>
          o[0]
            .replace("التصوير والمونتاج", "المونتاج")
            .replace("Filming & editing", "Video editing"),
        );
      return kept.join(",");
    },
  );

  // Services-page drawing chips for removed services become the
  // remaining editing/automation services; the systems chip drops.
  out = dropElements(out, /<a class="fam__s"[^>]*>/, "a",
    /data-svc="business-systems"/);
  out = out
    .replaceAll('data-svc="app-development"', 'data-svc="filming"')
    .replaceAll('aria-label="التطبيقات"', 'aria-label="المونتاج"')
    .replaceAll('>التطبيقات</text>', '>المونتاج</text>')
    .replaceAll('aria-label="Mobile apps"', 'aria-label="Editing"')
    .replaceAll('>Mobile apps</text>', '>Editing</text>')
    .replaceAll('data-svc="web-apps"', 'data-svc="business-automation"')
    .replaceAll('aria-label="تطبيقات الويب"', 'aria-label="الأتمتة"')
    .replaceAll('>تطبيقات الويب</text>', '>الأتمتة</text>')
    .replaceAll('aria-label="Web apps"', 'aria-label="Automation"')
    .replaceAll('>Web apps</text>', '>Automation</text>');
  // Structured-data ItemList of services: drop removed, marketing
  // first, renumber positions.
  out = out.replace(
    /(?:\{"@type":"ListItem","position":\d+,"url":"[^"]*","name":"[^"]*"\},?)+/g,
    (seq) => {
      const items = [...seq.matchAll(/\{"@type":"ListItem","position":\d+,"url":"([^"]*)","name":"([^"]*)"\}/g)];
      if (items.length < 2) return seq;
      const kept = items
        .filter((o) => !REMOVED_SERVICES.has(serviceSlug(o[1])))
        .sort((a, b) => SERVICE_ORDER.indexOf(serviceSlug(a[1])) - SERVICE_ORDER.indexOf(serviceSlug(b[1])));
      return kept
        .map((o, i) =>
          `{"@type":"ListItem","position":${i + 1},"url":"${o[1]}","name":"${o[2].replace("التصوير والمونتاج", "المونتاج").replace("Filming & editing", "Video editing")}"}`,
        )
        .join(",");
    },
  );
  // Any remaining link to a removed service page (articles, work,
  // CTAs) retargets to the services index; the pages themselves 301.
  for (const slug of REMOVED_SERVICES) {
    out = out
      .replaceAll(`href="/ar/services/${slug}/"`, 'href="/ar/services/"')
      .replaceAll(`href="/services/${slug}/"`, 'href="/services/"')
      .replaceAll(`href="/ar/${slug}/"`, 'href="/ar/services/"')
      .replaceAll(`href="/${slug}/"`, 'href="/services/"');
  }
  for (const [from, to] of SERVICE_TEXT_SWAPS) out = out.replaceAll(from, to);
  // Editing service page: editing-only rewrite, EGP 900/reel kept.
  if (/\/services\/filming-video-editing\/?$/.test(pathname)) {
    const swaps: Array<[string, string]> = isAr
      ? [
          ["تصوير ومونتاج فيديو وريلز في مصر | تريو فايب", "مونتاج فيديو وريلز في مصر | تريو فايب"],
          ["تصوير ريلز وفيديوهات بالآيفون أو بكاميرا احترافية، ومونتاج بكتابة متحركة ومؤثرات صوتية، بالمقاس الطولي والعرضي. يبدأ من ١٬٢٠٠ جنيه للريل.", "مونتاج ريلز وفيديوهات بكتابة متحركة ومؤثرات صوتية، بالمقاس الطولي والعرضي. يبدأ من ٩٠٠ جنيه للريل."],
          ["تصوير ومونتاج فيديو في مصر", "مونتاج فيديو في مصر"],
          ["ريلز وفيديوهات نصوّرها ونمنتجها للمكان الذي ستُعرض فيه.", "ريلز وفيديوهات نمنتجها للمكان الذي ستُعرض فيه."],
          ["نصوّر في مكانك بالآيفون أو بكاميرا احترافية. ثم نمنتج الفيديو بكتابة متحركة ومؤثرات صوتية، وبالمقاس المناسب لكل منصة: طولي للريلز والستوري، وعرضي ليوتيوب والشاشات.", "ترسل لنا الفيديوهات ونمنتجها بكتابة متحركة ومؤثرات صوتية، وبالمقاس المناسب لكل منصة: طولي للريلز والستوري، وعرضي ليوتيوب والشاشات."],
          ["يبدأ من ١٬٢٠٠ جنيه", "يبدأ من ٩٠٠ جنيه"],
          ["٢٩ دولار للريل تصوير بالآيفون. زيارة التصوير تبدأ من ٤ ريلز، ومونتاج الريل ٩٠٠ جنيه ١٩ دولار عند التصوير بدون شهر محتوى.", "١٩ دولار للريل. ترسل لنا الفيديوهات ونسلّمها جاهزة للنشر أو للتشغيل كإعلان."],
          ["نتفق على ما يقوله كل فيديو قبل يوم التصوير، ثم نصوّرك أو نصوّر فريقك أو منتجك في مكانك. وفي المونتاج تظهر كل معلومة على الشاشة لحظة قولها.", "نتفق على ما يقوله كل فيديو قبل بدء المونتاج، وفي المونتاج تظهر كل معلومة على الشاشة لحظة قولها."],
          ["فيديوهات من تصويرنا ومونتاجنا لهامات العقارية.", "فيديوهات من مونتاجنا لهامات العقارية."],
          ["التصوير في مكانك بالآيفون أو بكاميرا احترافية، في مكتبك أو محلك أو مشروعك، من ٤ ريلز في الزيارة.", "ترسل لنا الفيديوهات الخام من هاتفك أو كاميرتك، ونبدأ المونتاج عليها مباشرة."],
          ["مع شهر المحتوى يكون مونتاج ريلز الشهر ضمن الشهر، ويُضاف التصوير بسعر الريل.", "مع شهر المحتوى يكون مونتاج ريلز الشهر ضمن الشهر."],
          ["نتفق قبل يوم التصوير على ما يقوله كل فيديو ومن يظهر فيه وأين سيُعرض.", "نتفق قبل بدء المونتاج على ما يقوله كل فيديو وأين سيُعرض."],
          ["زيارة التصوير نصوّر في مكانك بالآيفون أو بكاميرا احترافية، ٤ ريلز أو أكثر في الزيارة الواحدة.", "استلام الفيديوهات ترسل لنا الفيديوهات الخام، ونراجعها ونؤكد ما ينقص قبل بدء المونتاج."],
          ["نتفق على الفيديوهات زيارة التصوير المونتاج مراجعتك التسليم", "نتفق على الفيديوهات استلام الفيديوهات المونتاج مراجعتك التسليم"],
          ["هل أحتاج شهر محتوى لأحجز التصوير؟", "هل أحتاج شهر محتوى لأحجز المونتاج؟"],
          ["لا. يمكن حجز التصوير وحده بدءًا من ٤ ريلز في الزيارة، والمونتاج بسعر لكل ريل. ومع شهر المحتوى يكون مونتاج ريلز الشهر ضمن الشهر، ولا يُضاف إلا التصوير.", "لا. يمكن حجز المونتاج وحده بسعر لكل ريل. ومع شهر المحتوى يكون مونتاج ريلز الشهر ضمن الشهر."],
          ["هل تصوّرون خارج القاهرة؟", "كيف أرسل الفيديوهات؟"],
          ["نعم. في الزيارة خارج القاهرة الكبرى تُضاف تكلفة الانتقال الفعلية، وتُكتب في عرضك.", "ترسل لنا الفيديوهات الخام برابط تحميل، ونسلّمك النسخة النهائية بجودتها الكاملة."],
          ['"price":"1200"', '"price":"900"'],
        ]
      : [
          ["Video Filming &amp; Editing in Egypt | Trio Vibe", "Video Editing in Egypt | Trio Vibe"],
          ["Video filming and editing in Egypt", "Video editing in Egypt"],
          ["Reels and videos, filmed and edited for the place they run.", "Reels and videos, edited for the place they run."],
          ["We film at your place with an iPhone or a professional camera. Then we edit with moving text and sound effects, in the right size for each platform: vertical for reels and stories, wide for YouTube and screens.", "Send us your videos and we edit them with moving text and sound effects, in the right size for each platform: vertical for reels and stories, wide for YouTube and screens."],
          ["From EGP 1,200 $29 per reel iPhone filming. A filming visit starts at 4 reels, and editing is EGP 900 $19 per reel when filming without a content month.", "From EGP 900 $19 per reel. Send us your videos and we deliver them ready to post or to run as an ad."],
          ["We agree on what each video says before filming day, then film you, your team or your product at your place. In the edit, each fact appears on screen as it is said.", "We agree on what each video says before editing starts. In the edit, each fact appears on screen as it is said."],
          ["Videos we filmed and edited for Hamat Properties.", "Videos we edited for Hamat Properties."],
          ["Filming at your place With an iPhone or a professional camera, at your office, shop or project, from 4 reels per visit.", "Send us your footage From your phone or camera, and we start editing straight away."],
          ["On a content month, editing the month’s reels is part of the month, and filming is added at the price per reel.", "On a content month, editing the month’s reels is part of the month."],
          ["What each video says, who appears in it and where it will run, agreed before filming day.", "What each video says and where it will run, agreed before editing starts."],
          ["Filming visit We film at your place with an iPhone or a professional camera, 4 reels or more in one visit.", "Receiving your footage You send us the raw videos; we review them and confirm anything missing before editing."],
          ["Agree on the videos Filming visit Editing Your review Delivery", "Agree on the videos Receiving your footage Editing Your review Delivery"],
          ["Do I need a content month to book filming?", "Do I need a content month to book editing?"],
          ["No. Filming can be booked on its own from 4 reels per visit, with editing priced per reel. On a content month, editing the month’s reels is part of the month and only the filming is added.", "No. Editing can be booked on its own, priced per reel. On a content month, editing the month’s reels is part of the month."],
          ["Do you film outside Cairo?", "How do I send the videos?"],
          ["Yes. For a visit outside Greater Cairo, the travel is added at its actual cost and written in your proposal.", "Send us the raw videos with a download link, and we deliver the final cut in full quality."],
          ['"price":"1200"', '"price":"900"'],
        ];
    for (const [from, to] of swaps) out = out.replaceAll(from, to);
    // Filming price rows removed; editing row stays at EGP 900.
    out = dropElements(out, /<li>/, "li",
      /تصوير بالآيفون للريل|تصوير بكاميرا احترافية للريل|iPhone filming, per reel|Pro camera filming, per reel/);
    out = out
      .replaceAll("مونتاج الريل عند التصوير بدون شهر محتوى", "مونتاج الريل")
      .replaceAll("Editing per reel, when filming without a content month", "Editing per reel")
      .replaceAll(
        "زيارة التصوير تبدأ من ٤ ريلز، والانتقال خارج القاهرة الكبرى بتكلفته الفعلية. سعر ثابت في عرض مكتوب، يُدفع على مراحل. والدومين والاستضافة والحسابات والكود باسمك.",
        "سعر ثابت في عرض مكتوب، يُدفع على مراحل. والحسابات والملفات النهائية باسمك.",
      )
      .replaceAll(
        "A filming visit starts at 4 reels. Travel outside Greater Cairo is charged at cost. Fixed price in a written proposal, paid in milestones. Domain, hosting, accounts and code stay in your name.",
        "Fixed price in a written proposal, paid in milestones. Accounts and final files stay in your name.",
      );
    out = out
      .replaceAll("١٬٢٠٠ جنيه", "٩٠٠ جنيه")
      .replaceAll("EGP 1,200", "EGP 900")
      .replaceAll("٢٩ دولار", "١٩ دولار")
      .replaceAll("$29", "$19")
      .replaceAll("تصوير بالآيفون. زيارة التصوير تبدأ من ٤ ريلز، ومونتاج الريل", "ترسل لنا الفيديوهات ونسلّمها جاهزة للنشر. مونتاج الريل")
      .replaceAll("عند التصوير بدون شهر محتوى", "")
      .replaceAll("التصوير في مكانك", "إرسال الفيديوهات")
      .replaceAll("بالآيفون أو بكاميرا احترافية، في مكتبك أو محلك أو مشروعك، من ٤ ريلز في الزيارة.", "ترسل لنا الفيديوهات الخام من هاتفك أو كاميرتك، ونبدأ المونتاج عليها مباشرة.")
      .replaceAll("زيارة التصوير", "استلام الفيديوهات")
      .replaceAll("نصوّر في مكانك بالآيفون أو بكاميرا احترافية، ٤ ريلز أو أكثر في الزيارة الواحدة.", "ترسل لنا الفيديوهات الخام، ونراجعها ونؤكد ما ينقص قبل بدء المونتاج.")
      .replaceAll("iPhone filming.", "Send us your videos.")
      .replaceAll("A filming visit starts at 4 reels, and editing is", "Editing is")
      .replaceAll("when filming without a content month", "")
      .replaceAll("Filming at your place", "Send us your footage")
      .replaceAll("With an iPhone or a professional camera, at your office, shop or project, from 4 reels per visit.", "From your phone or camera, and we start editing straight away.")
      .replaceAll("Filming visit", "Receiving your footage")
      .replaceAll("We film at your place with an iPhone or a professional camera, 4 reels or more in one visit.", "You send us the raw videos; we review them and confirm anything missing before editing.");
  }
  return out;
}


// Removed-service remnants cleanup (2026-12-25): past work is reframed
// under the nine current services; testimonials praising removed
// services are removed whole (quotes are never rewritten).
export function swapRemovedRemnantsText(text: string, pathname: string): string {
  let out = text;
  // Testimonial cards praising ERP / web apps / mobile apps.
  out = dropElements(out, /<figure class="testi__card">/, "figure",
    /أعادوا بناء منصتنا لتتكامل مع نظام ERP|أسرع وأفضل فريق لبناء تطبيق ويب|اسرع تيم ينفذ ويب ابلكيشن|افضل شركة تعمل موقع الكتروني أو تطبيق|They rebuilt our web platform to integrate with our ERP|fastest and best team to build a complete web application|fastest team to deliver a web application|best company to build a website or an app/);
  const swaps: Array<[string, string]> = [
    // Hero rotating line: current services only.
    ['["مواقع إلكترونية","تطبيقات موبايل","أنظمة ERP","أنظمة CRM","متاجر إلكترونية","هويات بصرية","حملات إعلانية"]',
     '["حملات إعلانية","محتوى سوشيال ميديا","مونتاج فيديو","هويات بصرية","مواقع إلكترونية","متاجر إلكترونية","أتمتة أعمال"]'],
    ['["websites","mobile_apps","erp_systems","crm","online_stores","brands","campaigns"]',
     '["campaigns","social_content","video_editing","brands","websites","online_stores","automation"]'],
    ['[&quot;مواقع إلكترونية&quot;,&quot;تطبيقات موبايل&quot;,&quot;أنظمة ERP&quot;,&quot;أنظمة CRM&quot;,&quot;متاجر إلكترونية&quot;,&quot;هويات بصرية&quot;,&quot;حملات إعلانية&quot;]',
     '[&quot;حملات إعلانية&quot;,&quot;محتوى سوشيال ميديا&quot;,&quot;مونتاج فيديو&quot;,&quot;هويات بصرية&quot;,&quot;مواقع إلكترونية&quot;,&quot;متاجر إلكترونية&quot;,&quot;أتمتة أعمال&quot;]'],
    ['[&quot;websites&quot;,&quot;mobile_apps&quot;,&quot;erp_systems&quot;,&quot;crm&quot;,&quot;online_stores&quot;,&quot;brands&quot;,&quot;campaigns&quot;]',
     '[&quot;campaigns&quot;,&quot;social_content&quot;,&quot;video_editing&quot;,&quot;brands&quot;,&quot;websites&quot;,&quot;online_stores&quot;,&quot;automation&quot;]'],
    // ASO implies mobile apps; conversion optimisation is current.
    ['<span class="eo__acr" dir="ltr">ASO</span><span class="eo__n">تحسين متاجر التطبيقات</span>',
     '<span class="eo__acr" dir="ltr">CRO</span><span class="eo__n">تحسين معدل التحويل</span>'],
    ['<span class="eo__acr" dir="ltr">ASO</span><span class="eo__n">App store optimisation</span>',
     '<span class="eo__acr" dir="ltr">CRO</span><span class="eo__n">Conversion rate optimisation</span>'],
    // Broken blog-card remnants on home/blog cards.
    ['<span class="post-card__tag">التطبيقات</span>', '<span class="post-card__tag">استراتيجية النمو</span>'],
    ['<span class="post-card__tag">Apps</span>', '<span class="post-card__tag">Growth strategy</span>'],
    ['لديك فكرة تطبيق وتبحث عن شركة في مصر تنفذها. الخطوات من الفكرة إلى الإطلاق، وما تجهزه قبل أول مكالمة، والتكلفة، والمدة.',
     'خطة نمو تسعين يومًا تربط الإعلانات والمحتوى والموقع في اتجاه واحد، بأهداف ومراحل قياس واضحة.'],
    ['You have an idea for an app and need a company in Egypt to build it. The steps from idea to launch, what to prepare before the first call, what it costs and set timelines.',
     'A 90-day growth plan that ties ads, content and your website into one direction, with clear goals and measurement points.'],
    // Case-study category tags reframed to current services.
    ['تطبيقات الويب والأنظمة', 'المواقع والأتمتة'],
    ['Web apps & systems', 'Websites & automation'],
    ['منصة وهوية · دليل برامج', 'موقع وهوية · دليل برامج'],
    ['Platform and identity · Software directory', 'Website and identity · Software directory'],
    ['ربط أنظمة · أتمتة', 'أتمتة وربط متاجر'],
    ['Integration · Automation', 'Automation & store sync'],
    ['نظام أعمال · تطبيق موبايل', 'موقع وإعلانات · أتمتة متابعة'],
    ['Business system · Mobile app', 'Website and ads · Follow-up automation'],
    ['منصة ويب · تعليم', 'موقع وأتمتة · تعليم'],
    ['Web platform · Education', 'Website & automation · Education'],
    // United Engineering system/app card -> website, ads, follow-up.
    ['نظام الهندسية المتحدة للصيانة وتطبيق الفنيين',
     'موقع الهندسية المتحدة وإعلاناتها ومتابعة زيارات الصيانة'],
    ['أتمتة تربط أدواتك لمركز الهندسية المتحدة للصيانة، بنيناه في أسبوعين مع موقعه وإعلانات جوجل. يُسند الاستقبال الزيارات، ويعمل الفنيون من تطبيق أندرويد فيه بنود الفحص وقطع الغيار وعروض الأسعار والصور وتوقيع العميل. وترى الإدارة المخزون والفواتير والتقارير.',
     'موقع بكود خاص وحملات مكالمات على إعلانات جوجل لمركز الهندسية المتحدة للصيانة، مع متابعة منظمة لطلبات الصيانة والزيارات حتى إغلاقها.'],
    ['United Engineering maintenance system and technician app',
     'United Engineering website, ads and maintenance-visit follow-up'],
    ['One system for United Engineering’s maintenance center, built in two weeks together with its website and Google Ads. Reception assigns the visits, and technicians work from an Android app with checklists, spare parts, quotes, photos and the customer’s signature. Management sees stock, invoices and reports.',
     'A custom-coded website and Google Ads call campaigns for United Engineering’s maintenance center, with organised follow-up of maintenance requests and visits through to completion.'],
    // 2Talk CRM wording -> website and student follow-up automation.
    ['Online School Platform with Zoom and Student CRM | 2Talk',
     'Online School Website with Zoom and Student Follow-up | 2Talk'],
    ['A learning platform for 2Talk Academy, an English school for children: live classes with Zoom links, homework, exams, a parent dashboard and a student CRM.',
     'A learning website for 2Talk Academy, an English school for children: live classes with Zoom links, homework, exams, a parent dashboard and organised student follow-up.'],
    ['One platform for an English school for children, with live classes on automatic Zoom links, homework, exams and rewards, plus a parent dashboard and a student CRM.',
     'One website for an English school for children, with live classes on automatic Zoom links, homework, exams and rewards, plus a parent dashboard and organised student follow-up.'],
    ['Student CRM · Zoom integration · Parent dashboard · Arabic and English',
     'Student follow-up · Zoom integration · Parent dashboard · Arabic and English'],
    ['A student CRM with each child’s age, school stage, level, subscription and remaining classes',
     'Organised student records with each child’s age, school stage, level, subscription and remaining classes'],
    ['منصة أكاديمية 2Talk التعليمية', 'موقع أكاديمية 2Talk التعليمي'],
    ['منصة واحدة لأكاديمية تعلّم الأطفال الإنجليزية، فيها حصص مباشرة بروابط Zoom تلقائية وواجبات واختبارات ومكافآت، ولوحة لولي الأمر ونظام لإدارة الطلاب.',
     'موقع واحد لأكاديمية تعلّم الأطفال الإنجليزية، فيه حصص مباشرة بروابط Zoom تلقائية وواجبات واختبارات ومكافآت، ولوحة لولي الأمر ومتابعة منظمة للطلاب.'],
    // Hamat: editing only, everywhere.
    ['إنتاج فيديو · عقارات', 'مونتاج · عقارات'],
    ['Video production · Real estate', 'Video editing · Real estate'],
    ['تصوير · مونتاج · كتابة متحركة · تصميم صوت · طولي وعرضي',
     'مونتاج · كتابة متحركة · تصميم صوت · طولي وعرضي'],
    ['صورنا الفريق في مقر الشركة، وأنتجنا سلسلة فيديوهات:',
     'منتجنا سلسلة فيديوهات من مواد العميل:'],
    ['Filming and editing for Hamat Properties in R8, New Administrative Capital: vertical reels and wide videos with moving type, sound design and the project facts on screen.',
     'Video editing for Hamat Properties in R8, New Administrative Capital: vertical reels and wide videos with moving type, sound design and the project facts on screen.'],
    ['Filming · Editing · Moving type · Sound design · 9:16 and 16:9',
     'Editing · Moving type · Sound design · 9:16 and 16:9'],
    ['We filmed the team at the company’s office and edited a series of videos:',
     'We edited a series of videos from the client’s footage:'],
    ['People fill the frame as they were filmed, never shrunk into a box',
     'People fill the frame, never shrunk into a box'],
    // Portfolio title/intro.
    ['Our Work: Websites, Apps & Campaigns | Trio Vibe Portfolio',
     'Our Work: Ads, Content, Websites & Stores | Trio Vibe Portfolio'],
    ['الحقيبة — مواقع ومتاجر وتطبيقات وحملات نفّذتها تريو فايب لعملاء في مصر والخليج.',
     'الحقيبة — إعلانات ومحتوى ومواقع ومتاجر نفّذتها تريو فايب لعملاء في مصر والخليج.'],
    // Websites page question/meta remnants.
    ['نطاقات أسعار حقيقية لصفحات الهبوط ومواقع الشركات والمتاجر الإلكترونية وتطبيقات الويب في مصر، وما الذي يرفع السعر أو يخفضه.',
     'نطاقات أسعار حقيقية لصفحات الهبوط ومواقع الشركات والمتاجر الإلكترونية في مصر، وما الذي يرفع السعر أو يخفضه.'],
    ['Real price ranges for landing pages, company websites, online stores and web apps in Egypt, and what moves the number up or down.',
     'Real price ranges for landing pages, company websites and online stores in Egypt, and what moves the number up or down.'],
    ['A landing page takes 3 to 7 working days and a company website 7 to 12. A pro website takes 14 to 21 working days, and the first version of a web app or mobile app 15 to 25, depending on scope.',
     'A landing page takes 3 to 7 working days and a company website 7 to 12. A pro website takes 14 to 21 working days, depending on scope.'],
    ['صفحة الهبوط تستغرق من ٣ إلى ٧ أيام عمل، وموقع الشركة من ٧ إلى ١٢. أما الموقع الاحترافي فمن ١٤ إلى ٢١ يوم عمل، والنسخة الأولى من تطبيق الويب أو الموبايل من ١٥ إلى ٢٥، حسب النطاق.',
     'صفحة الهبوط تستغرق من ٣ إلى ٧ أيام عمل، وموقع الشركة من ٧ إلى ١٢. أما الموقع الاحترافي فمن ١٤ إلى ٢١ يوم عمل، حسب النطاق.'],
    // Contact caption.
    ['The telephone — talk to Trio Vibe about a website, app, brand or ads, or book a free 30-minute consultation in Cairo.',
     'The telephone — talk to Trio Vibe about ads, content, editing, brand, a website or a store, or book a free 30-minute consultation.'],
    // FAQ intro/caption.
    ['إجابات عن الأسعار والمدد والدفع والملكية وطريقة عمل تريو فايب في المواقع والتطبيقات والهوية والإعلانات.',
     'إجابات عن الأسعار والمدد والدفع والملكية وطريقة عمل تريو فايب في الإعلانات والمحتوى والمونتاج والهوية والمواقع والمتاجر.'],
    ['Answers about prices, timelines, payments, ownership and how Trio Vibe works on websites, apps, branding and ads.',
     'Answers about prices, timelines, payments, ownership and how Trio Vibe works on ads, content, editing, branding, websites and stores.'],
    ['العدسة — إجابات واضحة عن الأسعار والمدد والدفع والملكية للمواقع والتطبيقات والهوية والإعلانات.',
     'العدسة — إجابات واضحة عن الأسعار والمدد والدفع والملكية للإعلانات والمحتوى والمونتاج والهوية والمواقع والمتاجر.'],
    ['The magnifying glass — clear answers on prices, timelines, payments and ownership for websites, apps, branding and ads.',
     'The magnifying glass — clear answers on prices, timelines, payments and ownership for ads, content, editing, branding, websites and stores.'],
    // Automation FAQ reframed around connecting current tools.
    ['هل يمكنكم ربط نظام ERP بمتجري الإلكتروني؟',
     'هل يمكنكم ربط متجري الإلكتروني بأدوات المخزون الحالية؟'],
    ['نعم. بنينا ربطًا بين Phoenix ERP و Shopify: تتزامن الطلبات والمنتجات والمخزون لحظيًا. ونستطيع ربط معظم الأنظمة التي توفر واجهة API أو وصولًا لقاعدة البيانات.',
     'نعم. ربطنا متجر Shopify بأداة مخزون العميل الحالية فتزامنت الطلبات والمنتجات والمخزون لحظيًا. ونستطيع ربط معظم الأدوات التي توفر واجهة API أو إمكانية تصدير.'],
    ['Can you connect my ERP to my online store?',
     'Can you connect my online store to my current stock tools?'],
    ['Yes. We built a sync between Phoenix ERP and Shopify: orders, products and stock stay in sync in real time. We can connect most systems that offer an API or database access.',
     'Yes. We connected a Shopify store to the client’s current stock tool so orders, products and stock stay in sync in real time. We can connect most tools that offer an API or an export.'],
    ['هل يمكنكم ربط البرامج التي نستخدمها حاليًا؟',
     'هل يمكنكم ربط الأدوات التي نستخدمها حاليًا؟'],
    ['غالبًا نعم. ربطنا أنظمة ERP بمتاجر Shopify، ونعمل مع WooCommerce وبوابات الدفع وشركات الشحن و Google Sheets وواجهة WhatsApp Business. إذا كان للبرنامج واجهة API أو إمكانية تصدير، نستطيع غالبًا ربطه بباقي الأنظمة.',
     'غالبًا نعم. ربطنا متاجر Shopify بأدوات المخزون الحالية، ونعمل مع WooCommerce وبوابات الدفع وشركات الشحن و Google Sheets وواجهة WhatsApp Business. إذا كان للأداة واجهة API أو إمكانية تصدير، نستطيع غالبًا ربطها بباقي أدواتك.'],
    ['Usually yes. We have connected ERPs to Shopify stores, and we work with WooCommerce, payment gateways, shipping companies, Google Sheets and the WhatsApp Business API. If a tool has an API or an export, we can usually make it talk to the rest.',
     'Usually yes. We have connected Shopify stores to clients’ current stock tools, and we work with WooCommerce, payment gateways, shipping companies, Google Sheets and the WhatsApp Business API. If a tool has an API or an export, we can usually make it talk to the rest.'],
    ['Orders go from the store to your ERP or stock sheet, and the available quantities go back to the store.',
     'Orders go from the store to your stock tool or sheet, and the available quantities go back to the store.'],
    ['تنتقل الطلبات من المتجر إلى نظام ERP أو جدول المخزون، وتعود الكميات المتاحة إلى المتجر.',
     'تنتقل الطلبات من المتجر إلى أداة المخزون أو جدوله، وتعود الكميات المتاحة إلى المتجر.'],
    ['هل تصوّرون الريلز أم نرسل لكم الفيديوهات؟', 'كيف نرسل لكم الفيديوهات للمونتاج؟'],
    ['Do you film the reels, or do we send the footage?', 'How do we send you footage for editing?'],
    ['Either works. You can send your own footage and we edit it, or we film at your place with an iPhone or a professional camera. Filming is priced per reel, and a visit starts at 4 reels.',
     'Send us your own footage with a download link and we edit it, priced per reel, delivered ready to post.'],

    // Drawing labels: same SVG, positions and animation; words now
    // say what the section does for the client, in gang voice.
    ['>السماعة</text>', '>رد خلال ساعات</text>'],
    ['>القرص</text>', '>عرض خلال ١٢ ساعة</text>'],
    ['>The handset</text>', '>Reply in hours</text>'],
    ['>The dial</text>', '>Proposal in 12 hours</text>'],
    ['>العدسة</text>', '>الأسعار والمدد</text>'],
    ['>المقبض</text>', '>الدفع والملكية</text>'],
    ['>The lens</text>', '>Prices & timelines</text>'],
    ['>The handle</text>', '>Payment & ownership</text>'],
    ['>الإبزيم</text>', '>حملات ونتائج</text>'],
    ['>The clasp</text>', '>Campaigns & results</text>'],
    ['>طيّة التاج</text>', '>قاعدة ١</text>'],
    ['>الطيّة</text>', '>قاعدة ٢</text>'],
    ['>الشريط</text>', '>قاعدة ٣</text>'],
    ['>الحافة</text>', '>قاعدة ٤</text>'],
    ['>Crown pinch</text>', '>Rule 1</text>'],
    ['>The fold</text>', '>Rule 2</text>'],
    ['>The band</text>', '>Rule 3</text>'],
    ['>The brim</text>', '>Rule 4</text>'],
    ['>السن</text>', '>التكلفة</text>'],
    ['>المشبك</text>', '>المدة</text>'],
    ['>الطوق</text>', '>الاختيار الصح</text>'],
    ['>The nib</text>', '>Cost</text>'],
    ['>The clip</text>', '>Timeline</text>'],
    // Services operation board: current operations, not removed systems.
    ['>CRM</text>', '>Customers</text>'],
    ['>ERP</text>', '>Orders</text>'],
    ['>WMS</text>', '>Stock</text>'],
    ['>IMS</text>', '>Follow-up</text>'],
    ['>SCM</text>', '>Delivery</text>'],
    ['>HCM</text>', '>Team</text>'],
    ['>HRM</text>', '>People</text>'],
    ['>CMS</text>', '>Content</text>'],
    ['>PIM</text>', '>Products</text>'],
    ['>ERP</text>', '>أتمتة</text>'],
    ['يوم التصوير', 'يوم المونتاج'],
    ['Shoot day', 'Editing day'],

    ['التليفون — كلمنا عن إعلاناتك أو محتواك أو هويتك أو موقعك أو متجرك، أو احجز استشارة مجانية ٣٠ دقيقة في القاهرة.',
     'كلّمنا عن اللي عايز تبيعه، وإحنا نرسم العملية.'],
    ['The telephone — talk to Trio Vibe about a website, app, brand or ads, or book a free 30-minute consultation in Cairo.',
     'Tell us what you want to sell. We draw the operation.'],
    ['العدسة — إجابات واضحة عن الأسعار والمدد والدفع والملكية للمواقع والتطبيقات والهوية والإعلانات.',
     'إجابات واضحة قبل ما توقّع.'],
    ['The magnifying glass — clear answers on prices, timelines, payments and ownership for websites, apps, branding and ads.',
     'Clear answers before you sign.'],
    ['الحقيبة — مواقع ومتاجر وتطبيقات وحملات نفّذتها تريو فايب لعملاء في مصر والخليج.',
     'شغل منشور، افتحه وشوفه بنفسك.'],
    ['The briefcase — websites, stores, apps and campaigns built by Trio Vibe for clients in Egypt and the Gulf.',
     'Published work. Open it and see for yourself.'],
    ['القلم — أدلة عملية عن تكلفة المواقع والإعلانات والظهور في جوجل والنمو للشركات في مصر والخليج.',
     'أدلة تساعدك تقرر قبل ما تصرف.'],
    ['The pen — practical guides on website costs, ads, SEO and growth for businesses in Egypt and the Gulf.',
     'Guides that help you decide before you spend.'],
    ['سيجار الكابو — حرفية لا تنطفئ من تريو فايب، وكالة إبداعية في القاهرة منذ ٢٠١٧.',
     'حرفة ما بتنطفيش من ٢٠١٧.'],
    ["The Don’s cigar — slow-burning craft from Trio Vibe, a creative agency in Cairo since 2017.",
     'Craft that has not gone out since 2017.'],
    ['قبعة الكابو — أربع قواعد نلتزم بها كوكالة إبداعية في القاهرة.',
     'أربع قواعد ما بنكسرهاش.'],
    ["The fedora — the Don's hat: six habits we keep as a creative agency in Cairo.",
     'Four rules we do not break.'],
    ['العائلة — تطوير مواقع ومتاجر وهوية بصرية وسيو وتسويق رقمي وإعلانات تحت سقف واحد في القاهرة.',
     'تسع خدمات. عصابة واحدة.'],
    ['The family — digital marketing, content, video editing, branding, SEO and websites under one roof in Cairo.',
     'Nine services. One crew.'],
    ['>الجمرة</', '>من ٢٠١٧</'],
    ['>المدار</', '>شغلنا</'],
    // Same figure, viewBox, classes and entrance animation; the
    // drawing group only fills its existing box on mobile/desktop.
    ['<g transform="translate(60 50)">', '<g transform="translate(-24 -28) scale(1.28)">'],

    ['التليفون — تواصل مع تريو فايب في القاهرة لموقع أو تطبيق أو هوية أو إعلانات',
     'تواصل مع تريو فايب: رد خلال ساعات وعرض مكتوب خلال ١٢ ساعة'],
    ['The telephone — contact Trio Vibe in Cairo for a website, app, brand or ads',
     'Contact Trio Vibe: a reply in hours and a written proposal within 12 hours'],
    ['الحقيبة — أعمال مختارة من تريو فايب: مواقع ومتاجر وتطبيقات وحملات',
     'أعمال منشورة من تريو فايب: مواقع ومتاجر وحملات ونتائج'],
    ['The briefcase — Trio Vibe portfolio: websites, stores, apps and campaigns',
     'Published Trio Vibe work: websites, stores, campaigns and results'],
    ["The fedora: six stars drawing the Don's hat — six habits Trio Vibe keeps as a creative agency in Cairo",
     "The fedora: four rules Trio Vibe does not break"],
    ['كوكبة قبعة الكابو: ست نجوم ترسم القبعة — أربع قواعد تلتزم بها تريو فايب كوكالة إبداعية في القاهرة',
     'قبعة الكابو: أربع قواعد لا تكسرها تريو فايب'],

    ['العدسة — إجابات واضحة عن الأسعار والمدد والدفع والملكية للإعلانات والمحتوى والمونتاج والهوية والمواقع والمتاجر.',
     'إجابات واضحة قبل ما توقّع.'],
    ['الحقيبة — إعلانات ومحتوى ومواقع ومتاجر نفّذتها تريو فايب لعملاء في مصر والخليج.',
     'شغل منشور، افتحه وشوفه بنفسك.'],
    ['The telephone — talk to Trio Vibe about ads, content, editing, brand, a website or a store, or book a free 30-minute consultation.',
     'Tell us what you want to sell. We draw the operation.'],
    ['The magnifying glass — clear answers on prices, timelines, payments and ownership for ads, content, editing, branding, websites and stores.',
     'Clear answers before you sign.'],
    ['قبعة الكابو — أربع قواعد نلتزم بها كوكالة إبداعية في القاهرة.',
     'أربع قواعد ما بنكسرهاش.'],
    // Privacy: no branch/street address (no ready office).
    ['تريو فايب للإبداع الرقمي، شارع عباس العقاد، مدينة نصر، القاهرة، مصر.',
     'تريو فايب للإبداع الرقمي، القاهرة، مصر.'],
    ['Trio Vibe, Abbas <span class="nw">El-Akkad</span> Street, Nasr City, Cairo, Egypt.',
     'Trio Vibe, Cairo, Egypt.'],
  ];
  for (const [from, to] of swaps) out = out.replaceAll(from, to);
  if (pathname.includes('/blog')) {
    out = out.replaceAll('>Rule 3</text>', '>The right choice</text>');
  }
  // Removed-service FAQ items: visible <details> and FAQPage JSON.
  const removedFaq = [
    'هل نبدأ بنظام ERP أم CRM؟', 'Flutter أم React Native؟',
    'هل ستنشرون التطبيق على المتاجر؟', 'هل أحتاج موقعًا إلى جانب التطبيق؟',
    'Should we start with an ERP or a CRM?', 'Flutter or React Native?',
    'Will you publish the app on the stores?', 'Do I need a website as well as an app?',
  ];
  for (const q of removedFaq) {
    out = dropElements(out, /<details class="faq__item">/, 'details',
      new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    const esc = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(
      new RegExp('\\{"@type":"Question","name":"' + esc + '","acceptedAnswer":\\{"@type":"Answer","text":"(?:\\\\.|[^"])*"\\}\\},?', 'g'),
      '',
    );
  }
  // Tidy any trailing comma left in FAQPage mainEntity arrays.
  out = out.replace(/,\]/g, ']');
  void pathname;
  return out;
}

// Copy rewrite (2026-12-25): Abdo's condition «انا عايزه نفسه بس بكلام
// متغير» — same shape, sections, order, colours, identity and links;
// only words and meta change. Gang voice in professional Egyptian
// Arabic (plan: workspace/trio-vibe-copy-seo-plan/plan.md), English in
// its own gang voice. Prices, proof numbers and the unsettled claims
// (2017, +150 projects, ratings) stay exactly as they were. Exact
// string pairs only; no CSS, no layout, no section moves.
const COPY_PAIRS: Array<[string, string]> = [
  // ---- Home AR: hero + problem ----
  ["وكالة تسويق رقمي ومحتوى وإعلانات وهوية بصرية في القاهرة",
   "شركة ماركيتنج في القاهرة: إعلانات ومحتوى ومونتاج وهوية"],
  ["فريق واحد يدير إعلاناتك ومحتواك، ويصمم هويتك ويبني موقعك بكود خاص، فتجلب الإعلانات العملاء إلى مكان جاهز لاستقبالهم. بدأنا في القاهرة، ويعمل فريقنا اليوم من جميع أنحاء العالم.",
   "إحنا Trio Vibe، عصابة ماركيتنج بتشتغل في الضلمة ونتايجها بتتشاف في النور. فريق واحد يدير إعلاناتك ومحتواك ومونتاجك وهويتك، ويبني موقعك أو متجرك، عشان العميل يوصل لمكان جاهز يشتري منه. بدأنا في القاهرة وبنشتغل مع عملاء في مصر والخليج."],
  ["ثم يظهر على الموقع بشكل مختلف، وفي الإعلانات بشكل ثالث.",
   "وبعدين يظهر على الموقع بشكل، وفي الإعلانات بشكل تاني خالص."],
  ["يفتح ببطء على الموبايل، ولا شيء يسجّل من أين جاء الزوار.",
   "الموقع بيفتح ببطء على الموبايل، ومفيش حاجة بتسجل العميل جه منين."],
  ["الوصول والنقرات ترتفع والمبيعات ثابتة، وكل جهة تلوم الأخرى.",
   "الوصول والنقرات بيزيدوا والمبيعات ثابتة، وكل جهة بترمي اللوم على التانية."],
  ["كل شهر بهذا الشكل يكلّفك ميزانية إعلانية وجزءًا من موسم البيع.",
   "كل شهر على الحال ده بيكلفك ميزانية إعلانات وجزء من موسم البيع."],
  // ---- Services intro + nine rows (also service-page intros) ----
  ["ابدأ معنا بخدمة واحدة، أو سلّمنا المشروع كله.",
   "تسع عمليات. عصابة واحدة."],
  ["لكل خدمة من خدماتنا سعر بداية وما يشمله ومدة بأيام العمل وأدوات نستخدمها. وكل ذلك أمامك قبل أول لقاء.",
   "ابدأ بخدمة واحدة أو سلّمنا المشروع كله. لكل خدمة سعر بداية ومدة وأدوات مكتوبة قدامك قبل أول لقاء."],
  ["نخطط الحملات ونصمم الإعلانات ونضبط التتبّع ونحسّن الأداء كل أسبوع. وتعرض التقارير تكلفة العميل المحتمل وتكلفة البيع والعائد على الإنفاق الإعلاني.",
   "الضربة: بنخطط الحملات ونصمم الإعلانات ونظبط التتبع ونحسن الأداء كل أسبوع. التقرير بيقولك تكلفة العميل وتكلفة البيع والعائد على الإنفاق، مش بس الوصول والنقرات."],
  ["خطة شهرية فيها التصميمات والريلز والكابشن والجدولة والردود على منصتين. ويصنعها الفريق نفسه الذي يدير إعلاناتك، فيخدم كل منشور حملاتك.",
   "الحضور: خطة شهرية فيها التصميمات والريلز والكابشن والجدولة والردود على منصتين، من نفس الفريق اللي بيدير إعلاناتك، فكل منشور بيخدم حملاتك."],
  ["ترسل لنا الفيديوهات ونمنتجها بكتابة متحركة ومؤثرات صوتية، وبالمقاس المناسب لكل منصة: طولي للريلز والستوري، وعرضي ليوتيوب والشاشات.",
   "السلاح: ابعت الفيديوهات وإحنا نمونتجها بكتابة متحركة ومؤثرات صوتية، طولي للريلز والستوري وعرضي ليوتيوب والشاشات."],
  ["الشعار والألوان والخطوط ونبرة الكلام، ودليل استخدام يسير عليه فريقك وأي مصمم يعمل معك مستقبلًا.",
   "البدلة: الشعار والألوان والخطوط ونبرة الكلام، ودليل استخدام يمشي عليه فريقك وأي مصمم يشتغل معاك بعدنا."],
  ["SEO والظهور المحلي و AEO و GEO في خدمة شهرية واحدة. نصلح المشاكل التقنية، ونكتب محتوى يجيب عن أسئلة حقيقية، وننشر بيانات واضحة عن نشاطك تقرؤها جوجل وبينج ومساعدات الذكاء الاصطناعي وتستشهد بها.",
   "الشبكة: SEO والظهور المحلي و AEO و GEO في خدمة شهرية واحدة. بنصلح المشاكل التقنية ونكتب محتوى بيجاوب أسئلة حقيقية، فالعميل يلاقيك وهو بيدور."],
  ["التموضع والعروض والتسعير ومسارات البيع وخطة التسويق. ويضعها فريق يصمّم ويبرمج ويدير الحملات أيضًا.",
   "خطة الزعيم: التموضع والعروض والتسعير ومسارات البيع وخطة التسويق، من فريق بينفذ الحملات والمحتوى والموقع بنفسه."],
  ["مواقع شركات وصفحات هبوط وإعادة تصميم، نصممها من الصفر لعلامتك ونبنيها لتفتح بسرعة على الموبايل. ونختبر كل موقع على أداة PageSpeed من جوجل قبل التسليم.",
   "المقر: مواقع شركات وصفحات هبوط وإعادة تصميم، سريعة على الموبايل ومتقاسة على PageSpeed قبل التسليم."],
  ["متاجر بكود خاص، أو على Shopify و WooCommerce حين تناسب. كل متجر يقبل وسائل الدفع المحلية والدفع عند الاستلام والطلب عبر واتساب، ويربط تتبّعه كل عملية بيع بالإعلان الذي جاء بها.",
   "الخزنة: متجر بيقبل الدفع المحلي والدفع عند الاستلام والطلب على واتساب، وكل عملية بيع مربوطة بالإعلان اللي جابها."],
  ["نربط موقعك وواتساب والمتجر والجداول والحسابات، فتنتقل البيانات بينها وحدها. الطلب يحدّث المخزون، والعميل المحتمل يصل إلى الشخص المسؤول، وإذا تأخر الرد يصلك تنبيه.",
   "رجالة بتشتغل وانت نايم: بنربط موقعك وواتساب والمتجر والجداول، فالطلب يحدث المخزون والعميل المحتمل يوصل للمسؤول، ولو الرد اتأخر يوصلك تنبيه."],
  // ---- SEO section / work / ownership ----
  ["خدمة محركات البحث والذكاء الاصطناعي عندنا تغطي تسعة أهداف، من ترتيب جوجل والخرائط إلى أن يستشهد بك",
   "الشبكة بتاعتنا بتغطي تسع طرق بحث، من ترتيب جوجل والخرائط لحد ما يستشهد بك"],
  ["مواقع ومتاجر وأنظمة ربط تعمل الآن، وتفاصيل ما بنيناه في كل منها.",
   "ملفات عمليات شغالة دلوقتي: متاجر وحملات ومونتاج وربط أنظمة، وتفاصيل اللي اتعمل في كل واحدة."],
  ["إذا كان منتجك ما زال في مرحلة التجربة، فالمنصة الجاهزة مثل Shopify أو WooCommerce تختصر وقت البداية، ونحن نبني على الاثنين. وحين تبيع الشركة وتنمو ننصح بالكود الخاص. فالنظام يتبع طريقة البيع والتسعير والتشغيل لديك. والكود والبيانات مسجلة باسمك، ولا ترتفع التكلفة مع كل عملية بيع أو مستخدم جديد. ونشرح لك الفرق قبل أن تختار. وبهذه الطريقة بنينا نظام تريو فايب نفسه وأنظمة كثير من عملائنا.",
   "لو لسه بتجرب، المنصة الجاهزة زي Shopify أو WooCommerce بتختصر وقت البداية وإحنا بنبني على الاتنين. ولما الشركة تكبر، الكود الخاص بيخلي المتجر ماشي على طريقة بيعك. في الحالتين الحسابات والبيانات باسمك، وبنشرحلك الفرق قبل ما تختار."],
  // ---- Guarantees (removed-service residue cleaned) ----
  ["صفحة الهبوط من ٣ إلى ٧ أيام عمل، وموقع الشركة من ٧ إلى ١٢، والمتجر من ١٢ إلى ٢٠، والإصدار الأول من التطبيق أو النظام من ١٥ إلى ٢٥ يوم عمل. والاختبار والتتبّع جزء من كل مدة.",
   "صفحة الهبوط من ٣ إلى ٧ أيام عمل، وموقع الشركة من ٧ إلى ١٢، والمتجر من ١٢ إلى ٢٠، والهوية البصرية من ٧ إلى ١٢. والاختبار والتتبع جزء من كل مدة."],
  ["نسلّم كل موقع ومتجر وحملة مع التحليلات وتقرير من صفحة واحدة: الزيارات والعملاء المحتملون وتكلفة العميل والمبيعات. وبيانات الدخول معك، فتراجع كل رقم بنفسك.",
   "كل موقع ومتجر وحملة بتتسلم مع التحليلات وتقرير من صفحة واحدة: الزيارات والعملاء المحتملين وتكلفة العميل والمبيعات. وبيانات الدخول معاك، فراجع كل رقم بنفسك."],
  ["عرض مكتوب خلال ١٢ ساعة من الاستشارة، مقسّم على مراحل. السعر ثابت للنطاق المتفق عليه، وأي عمل إضافي نسعّره قبل أن يبدأ.",
   "عرض مكتوب خلال ١٢ ساعة من الاستشارة، متقسم على مراحل. السعر ثابت للنطاق المتفق عليه، وأي شغل إضافي بيتسعر قبل ما يبدأ."],
  ["النطاق والاستضافة وحسابات الإعلانات تُفتح باسمك من أول يوم. والكود والتصميمات تصبح ملكك بعد سداد قيمة المشروع، مع صلاحية كاملة على كل حساب وملف.",
   "الدومين والاستضافة وحسابات الإعلانات بتتفتح باسمك من أول يوم. والكود والتصميمات بتبقى ملكك بعد سداد قيمة المشروع، بصلاحية كاملة على كل حساب وملف."],
  // ---- Steps ----
  ["ثلاثون دقيقة نفهم فيها أهدافك وجمهورك وميزانيتك وموعدك النهائي. وفي نهايتها نعرف معًا هل فريقنا مناسب للمشروع.",
   "٣٠ دقيقة نفهم فيها هدفك وجمهورك وميزانيتك وميعادك النهائي، وفي آخرها نعرف مع بعض إحنا مناسبين للمشروع ولا لا."],
  ["نطاق عمل مكتوب فيه المخرجات والمراحل والسعر الثابت، ويحدد ما يشمله العمل وما لا يشمله.",
   "نطاق شغل مكتوب فيه المخرجات والمراحل والسعر الثابت، وبيحدد الشغل شامل إيه ومش شامل إيه."],
  ["كل أسبوع ترى أين وصلنا على Figma أو على رابط تجريبي خاص، فتراجع العمل أثناء بنائه.",
   "كل أسبوع بتشوف وصلنا لفين على Figma أو على رابط تجريبي خاص، فتراجع الشغل وهو بيتبني."],
  ["نختبر على هواتف ومتصفحات حقيقية ونراجع السرعة والتتبّع. وننفّذ ملاحظاتك قبل أن يُنشر أي شيء.",
   "بنختبر على موبايلات ومتصفحات حقيقية ونراجع السرعة والتتبع، وبننفذ ملاحظاتك قبل ما أي حاجة تتنشر."],
  ["نطلق المشروع معك ونتابع الأرقام في الأسابيع الأولى. ويستمر الدعم طوال الفترة المتفق عليها في العرض.",
   "بنطلق المشروع معاك ونتابع الأرقام في الأسابيع الأولى، والدعم بيكمل طول الفترة المتفق عليها في العرض."],
  // ---- FAQ ----
  ["تريو فايب وكالة إبداعية تأسست في القاهرة بمصر عام ٢٠١٧، ويعمل فريقها اليوم من جميع أنحاء العالم. ندير الإعلانات على ميتا وجوجل وتيك توك، ومحتوى السوشيال ميديا، والظهور في محركات البحث والذكاء الاصطناعي. ويعمل الفريق نفسه على الهوية والتنفيذ والحملات، فلا يضيع شيء بين مرحلة وأخرى.",
   "تريو فايب شركة ماركيتنج اتأسست في القاهرة عام ٢٠١٧، وفريقها بيشتغل النهارده من جميع أنحاء العالم. بندير الإعلانات على ميتا وجوجل وتيك توك، والمحتوى والسوشيال ميديا، والمونتاج، والهوية البصرية، والظهور في محركات البحث والذكاء الاصطناعي، واستراتيجية النمو، وبعدها المواقع والمتاجر والأتمتة. فريق واحد من أول العملية لآخرها، فمفيش حاجة بتضيع بين مرحلة والتانية."],
  ["صفحة الهبوط من ٣ إلى ٧ أيام عمل، وموقع الشركة من ٧ إلى ١٢، والمتجر من ١٢ إلى ٢٠، والهوية البصرية من ٧ إلى ١٢، والنسخة الأولى من تطبيق الويب أو الموبايل من ١٥ إلى ٢٥ يوم عمل. تحصل على الجدول الزمني مكتوبًا قبل أن نبدأ.",
   "صفحة الهبوط من ٣ إلى ٧ أيام عمل، وموقع الشركة من ٧ إلى ١٢، والمتجر من ١٢ إلى ٢٠، والهوية البصرية من ٧ إلى ١٢، وخدمات الإعلانات والمحتوى والسيو شهرية. الجدول الزمني بيوصلك مكتوب قبل ما نبدأ."],
  // ---- Home contact + footer + meta ----
  ["ما الذي تخطط له؟", "قولنا عايز تبيع إيه، وإحنا نرسم العملية."],
  ["شاركنا بعض التفاصيل واختر موعدًا لاستشارة مجانية مدتها ٣٠ دقيقة. تخرج منها بنطاق واضح وسعر تقريبي، ويصلك العرض المكتوب خلال ١٢ ساعة.",
   "استشارة مجانية ٣٠ دقيقة نفهم فيها هدفك وجمهورك وميزانيتك، وبعدها عرض مكتوب بسعر ثابت خلال ١٢ ساعة."],
  ["تأسست تريو فايب في القاهرة، ويعمل فريقها اليوم من جميع أنحاء العالم في التسويق الرقمي والمحتوى والمونتاج والهوية البصرية والمواقع والمتاجر الإلكترونية.",
   "تريو فايب شركة ماركيتنج من القاهرة، فريقها بيشتغل من جميع أنحاء العالم في الإعلانات والمحتوى والمونتاج والهوية والمواقع والمتاجر."],
  ["إعلانات ومحتوى ومونتاج وهوية بصرية تجلب العملاء، ومواقع ومتاجر تبدأ من ١٥٬٠٠٠ جنيه. أكثر من ١٥٠ مشروعًا منذ ٢٠١٧ وتقييم ٥٫٠ على جوجل. احجز استشارة مجانية.",
   "إعلانات ومحتوى ومونتاج وهوية بصرية بتجيب عملاء، ومواقع ومتاجر تبدأ من ١٥٬٠٠٠ جنيه. أكثر من ١٥٠ مشروعًا منذ ٢٠١٧ وتقييم ٥٫٠ على جوجل. احجز استشارة مجانية."],
  // ---- Services index AR ----
  ["خدمات تريو فايب: إعلانات ومحتوى ومونتاج وهوية بصرية وتسويق رقمي",
   "خدمات تريو فايب: إعلانات ومحتوى ومونتاج وهوية ومواقع ومتاجر"],
  ["ما نبنيه،", "تسع عمليات،"],
  ["وكم يكلّف،", "بأسعار مكتوبة،"],
  ["وكم يستغرق.", "ومدد واضحة."],
  // ---- Service pages AR: H1 second lines + meta ----
  ["علامة تجارية يتعرّف عليها الناس قبل أن يقرؤوا اسمك.",
   "بدلة البراند: شكل يتعرف من أول نظرة."],
  ["تصميم شعارات وهوية بصرية كاملة ودليل استخدام بالعربية أو الإنجليزية أو أي لغة، مبني على تموضع حقيقي. استوديو من القاهرة. الهوية من ١٨٬٠٠٠ جنيه والشعار من ٤٬٠٠٠ جنيه.",
   "شعار وألوان وخطوط ونبرة كلام ودليل استخدام يمشي عليه فريقك. الهوية من ١٨٬٠٠٠ جنيه والشعار من ٤٬٠٠٠ جنيه."],
  ["خطوات يكررها فريقك كل يوم، ينفّذها النظام بدلًا منه.",
   "رجالة بتشتغل وانت نايم."],
  ["نربط موقعك وواتساب والمتجر والجداول لتنتقل الطلبات والعملاء والتقارير وحدها، بكود خاص يعمل على استضافتك وبدون نقل يدوي.",
   "بنربط موقعك وواتساب والمتجر والجداول عشان الطلبات والعملاء المحتملين يمشوا لوحدهم، مع تنبيه لو الرد اتأخر."],
  ["خطة ٩٠ يومًا، بجانب كل مهمة فيها اسم وموعد.",
   "خطة الزعيم قبل ما نصرف جنيه إعلان."],
  ["التموضع والعروض والتسعير ومسارات البيع وخطة نمو لـ ٩٠ يومًا، من فريق في القاهرة يبني وينفّذ التسويق أيضًا. يبدأ من ١٢٬٠٠٠ جنيه.",
   "تموضع وعروض وتسعير ومسارات بيع وخطة تسويق من فريق بينفذ الحملات والمحتوى بنفسه. تبدأ من ١٢٬٠٠٠ جنيه."],
  ["إعلانات ميتا وجوجل وتيك توك، مع تقارير بتكلفة كل عميل.",
   "إعلانات بتجيب مبيعات، وتقرير بيقول كل جنيه راح فين."],
  ["وكالة تسويق رقمي في القاهرة: إعلانات ميتا وجوجل | تريو فايب",
   "إدارة إعلانات ميتا وجوجل وتيك توك في مصر | تريو فايب"],
  ["تسويق بالأداء في مصر والخليج: إعلانات ميتا وجوجل وتيك توك مع تتبّع صحيح وتحسين أسبوعي، وتقارير بتكلفة العميل والعائد. الإدارة من ٩٬٠٠٠ جنيه شهريًا.",
   "حملات إعلانية بتتبع كامل وتقارير بتكلفة البيع والعائد على الإنفاق. تبدأ من ٩٬٠٠٠ جنيه شهريًا. احجز استشارة مجانية."],
  ["متجر مبني على طريقة الشراء في مصر: الدفع عند الاستلام وفوري والمحافظ والطلب عبر واتساب.",
   "خزنة البراند: متجر بيبيع وبيحسب كل عملية."],
  ["متاجر إلكترونية مع Paymob وفوري والدفع عند الاستلام والطلب عبر واتساب وتتبّع جاهز للإعلانات. من القاهرة لمصر والخليج. تبدأ من ٣٥٬٠٠٠ جنيه.",
   "متجر بدفع محلي ودفع عند الاستلام وطلب على واتساب، وكل عملية بيع مربوطة بالإعلان اللي جابها. يبدأ من ٣٥٬٠٠٠ جنيه."],
  ["ريلز وفيديوهات نمنتجها للمكان الذي ستُعرض فيه.",
   "ابعت الفيديو، وخد ريل جاهز يشد العين."],
  ["مونتاج فيديو وريلز في مصر | تريو فايب",
   "مونتاج ريلز وفيديوهات سوشيال ميديا | تريو فايب"],
  ["مونتاج ريلز وفيديوهات بكتابة متحركة ومؤثرات صوتية، بالمقاس الطولي والعرضي. يبدأ من ٩٠٠ جنيه للريل.",
   "ابعت الفيديوهات وإحنا نمونتجها بكتابة متحركة ومؤثرات صوتية بمقاس كل منصة. الريل يبدأ من ٩٠٠ جنيه."],
  ["اظهر في نتائج جوجل وخرائطه وفي إجابات ChatGPT.",
   "العميل يلاقيك وهو بيدور، مش وانت بتدور عليه."],
  ["شركة SEO في مصر: محركات البحث والذكاء الاصطناعي",
   "SEO والظهور في جوجل والذكاء الاصطناعي | تريو فايب"],
  ["نشر طوال الشهر، وتصميمات إعلانية جديدة كل أسبوع.",
   "محتوى بيخلي البراند حاضر قبل ما العميل يشتري."],
  ["شركة إدارة سوشيال ميديا وصناعة محتوى في مصر",
   "إدارة سوشيال ميديا ومحتوى شهري في مصر | تريو فايب"],
  ["إدارة سوشيال ميديا وصناعة محتوى شهري: ٢٠ منشورًا و٢٠ ستوري و٨ تصميمات إعلانية جديدة على منصتين، من الفريق الذي يدير إعلاناتك. يبدأ من ١٦٬٠٠٠ جنيه شهريًا.",
   "خطة محتوى شهرية فيها التصميمات والريلز والكابشن والجدولة والردود على منصتين، من فريق بيدير إعلاناتك كمان. تبدأ من ١٦٬٠٠٠ جنيه شهريًا."],
  ["موقع يواصل البيع بعد انتهاء ساعات العمل.",
   "مقر البراند على الإنترنت، سريع وواضح."],
  ["مواقع وصفحات هبوط مخصصة بالعربية أو الإنجليزية أو أي لغة، مبنية للسرعة والظهور في جوجل وجلب العملاء. فريق من القاهرة وأكثر من ١٥٠ مشروعًا منذ ٢٠١٧. تبدأ من ١٥٬٠٠٠ جنيه.",
   "مواقع سريعة على الموبايل ومتقاسة على PageSpeed قبل التسليم. موقع الشركة يبدأ من ١٥٬٠٠٠ جنيه وصفحة الهبوط من ٩٬٠٠٠ جنيه."],
  // ---- About + contact AR ----
  ["عن تريو فايب: وكالة إبداعية في القاهرة منذ ٢٠١٧",
   "عن تريو فايب: شركة ماركيتنج في القاهرة منذ ٢٠١٧"],
  ["تأسست تريو فايب في القاهرة عام ٢٠١٧، واليوم فريقها من جميع أنحاء العالم. مواقع ومتاجر وهويات وحملات لعملاء من مصر والخليج إلى جميع أنحاء العالم.",
   "تريو فايب شركة ماركيتنج اتأسست في القاهرة عام ٢٠١٧، وفريقها بيشتغل النهارده من جميع أنحاء العالم لعملاء في مصر والخليج."],
  ["تسع سنوات", "تسع سنوات"],
  ["من الهويات", "من الإعلانات"],
  ["والكود والحملات.", "والمحتوى والحملات."],
  ["أطلقنا تريو فايب في القاهرة عام ٢٠١٧، وكان أول عميل معنا قبل الإطلاق بنحو شهرين. واليوم نحن مصممون ومبرمجون ومسوّقون من جميع أنحاء العالم. عملاؤنا من مصر والخليج إلى جميع أنحاء العالم.",
   "أطلقنا تريو فايب في القاهرة عام ٢٠١٧، وأول عميل كان معانا قبل الإطلاق بنحو شهرين. النهارده إحنا عصابة ماركيتنج: إعلانات ومحتوى ومونتاج وهوية، ومواقع ومتاجر بتستقبل العميل. عملاؤنا من مصر والخليج إلى جميع أنحاء العالم."],
  ["مواقع · تطبيقات · هويات · حملات", "إعلانات · محتوى · مونتاج · هوية"],
  ["ما الذي نبنيه؟", "عايز تبيع إيه؟"],
  ["أو ما الذي", "قولنا، وإحنا"],
  ["نصلحه؟", "نرسم العملية."],
  ["حدّثنا عن هوية جديدة أو موقع أو نظام أو حملة، أو عن نتيجة لم تصل إلى ما تريد. نرد خلال ساعات قليلة، ويصلك العرض المكتوب خلال ١٢ ساعة من الاستشارة.",
   "كلمنا عن حملة أو محتوى أو هوية أو موقع أو متجر، أو عن نتيجة مش واصلة للي انت عايزه. بنرد خلال ساعات قليلة، والعرض المكتوب بيوصلك خلال ١٢ ساعة من الاستشارة."],
  ["تحدّث مع تريو فايب عن موقعك أو تطبيقك أو هويتك أو إعلاناتك. واتساب أو هاتف أو بريد إلكتروني أو احجز استشارة مجانية مدتها ٣٠ دقيقة.",
   "كلمنا عن إعلاناتك أو محتواك أو هويتك أو موقعك أو متجرك. واتساب أو هاتف أو بريد إلكتروني، أو احجز استشارة مجانية ٣٠ دقيقة."],
  ["تحدّث مع تريو فايب عن موقعك أو تطبيقك أو هويتك أو إعلاناتك، أو احجز استشارة مجانية ٣٠ دقيقة في القاهرة.",
   "كلمنا عن إعلاناتك أو محتواك أو هويتك أو موقعك أو متجرك، أو احجز استشارة مجانية ٣٠ دقيقة في القاهرة."],
  // ---- Home EN ----
  ["Web development, apps, branding and digital marketing agency in Cairo",
   "Marketing company in Cairo: ads, content, editing and brand identity"],
  ["One team designs your brand, builds your website or system in custom code and runs the ads that bring it customers. We started in Cairo, and today our team works from around the world.",
   "We are Trio Vibe. A marketing crew that works in the dark, and whose numbers show up in the light. One team runs your ads, content, editing and identity, and builds your website or store, so customers land somewhere ready to sell."],
  ["On the website it looks different, and the ads show yet another version.",
   "Then it shows up one way on the website and another way in the ads."],
  ["It opens slowly on phones, and nothing records where the visitors came from.",
   "The site opens slowly on phones, and nothing records where customers came from."],
  ["Reach and clicks go up while sales stay flat, and each side blames the other.",
   "Reach and clicks go up, sales stay flat, and each side blames the other."],
  ["Each month like this costs you ad budget and part of your selling season.",
   "Every month like this costs you ad budget and part of your selling season."],
  ["Start with one service, or hand us the whole project.",
   "Nine operations. One crew."],
  ["Each of our services lists its starting price, what that price includes, the timeline in working days and the tools we use. You see all of it before our first meeting.",
   "Start with one service or hand us the whole project. Every service lists its starting price, timeline and tools before our first meeting."],
  ["We plan the campaigns, make the creatives, set up tracking and optimise every week. Reports show cost per lead, cost per sale and return on ad spend.",
   "The hit: we plan the campaigns, make the creatives, set up tracking and optimise every week. The report shows cost per customer, cost per sale and return on ad spend, not just reach and clicks."],
  ["A monthly plan with designs, reels, captions, scheduling and replies on two platforms. The team that runs your ads makes it, so every post supports the campaigns.",
   "The presence: a monthly plan with designs, reels, captions, scheduling and replies on two platforms, made by the same team that runs your ads, so every post supports the campaigns."],
  ["Send us your videos and we edit them with moving text and sound effects, in the right size for each platform: vertical for reels and stories, wide for YouTube and screens.",
   "The weapon: send us your videos and we edit them with moving text and sound effects, vertical for reels and stories, wide for YouTube and screens."],
  ["Logo, colours, typography, tone of voice and a guideline your whole team and every future designer can follow.",
   "The suit: logo, colours, typography and tone of voice, with a guideline your team and every future designer can follow."],
  ["SEO, local SEO, AEO and GEO in one monthly service. We fix the technical issues, write content that answers real questions and publish clear business details that Google, Bing and AI assistants can read and cite.",
   "The net: SEO, local SEO, AEO and GEO in one monthly service. We fix the technical issues and write content that answers real questions, so customers find you while they search."],
  ["Positioning, offers, pricing, sales funnels and a marketing plan. The people who write it also design, code and run campaigns.",
   "The boss's plan: positioning, offers, pricing, sales funnels and a marketing plan, from a team that runs the campaigns, content and website itself."],
  ["Company websites, landing pages and redesigns, designed from scratch for your brand and built to load fast on real phones. We test every launch on Google PageSpeed before handover.",
   "The headquarters: company websites, landing pages and redesigns, fast on phones and measured on PageSpeed before handover."],
  ["We connect your website, WhatsApp, store, sheets and accounts, so data moves between them on its own. An order updates the stock, a new lead reaches the right person, and a late reply raises an alert.",
   "The crew that works while you sleep: we connect your website, WhatsApp, store and sheets, so orders update stock, leads reach the right person, and a late reply raises an alert."],
  ["Websites, stores and integrations that are live today, and what we built for each one.",
   "Case files from operations running right now: stores, campaigns, editing and integrations, and what went into each one."],
  ["Landing pages in 3 to 7 working days, company websites in 7 to 12, stores in 12 to 20 and a first app or system in 15 to 25. Testing and tracking are part of every timeline.",
   "Landing pages in 3 to 7 working days, company websites in 7 to 12, stores in 12 to 20 and brand identity in 7 to 12. Testing and tracking are part of every timeline."],
  ["Trio Vibe is a creative agency founded in Cairo, Egypt, in 2017, and today our team works from around the world. We run ads on Meta, Google and TikTok, manage social media content and work on visibility in search engines and AI search. One team handles the brand, the build and the campaigns, so nothing gets lost between stages.",
   "Trio Vibe is a marketing company founded in Cairo, Egypt, in 2017, and today our team works from around the world. We run ads on Meta, Google and TikTok, manage content and social media, edit video, build brand identities and work on visibility in search engines and AI search, then websites, stores and automation. One crew from the first move to the last, so nothing gets lost between stages."],
  ["A landing page takes 3 to 7 working days, a company website 7 to 12, an online store 12 to 20, a brand identity 7 to 12, and the first version of a web app or mobile app 15 to 25. You get the timeline in writing before we start.",
   "A landing page takes 3 to 7 working days, a company website 7 to 12, an online store 12 to 20, a brand identity 7 to 12, and ads, content and SEO run monthly. You get the timeline in writing before we start."],
  ["What are you planning?", "Tell us what you want to sell. We will draw the operation."],
  // ---- Services index + service pages EN ----
  ["What we build,", "Nine moves,"],
  ["what it costs,", "written prices,"],
  ["how long it takes.", "set timelines."],
  ["A brand people recognise before they read your name.",
   "The suit: a brand recognised at first sight."],
  ["The steps your team repeats every day, done by the system.",
   "The crew that works while you sleep."],
  ["A <span class=\"nw\">90-day</span> plan with a name and a date next to every task.",
   "The boss's plan, before we spend a pound on ads."],
  ["Meta, Google and TikTok ads, reported by the cost of each customer.",
   "Ads that bring sales, and a report that shows where every pound went."],
  ["A store built for how Egypt buys: cash on delivery, Fawry, wallets and WhatsApp orders.",
   "The vault: a store that sells and accounts for every order."],
  ["Reels and videos, edited for the place they run.",
   "Send the video. Get back a reel that stops the thumb."],
  ["Get found on Google, in Maps and in ChatGPT’s answers.",
   "Customers find you while they search, not the other way round."],
  ["Posting all month, with new ad creatives every week.",
   "Content that keeps the brand present before the customer buys."],
  ["A website that keeps selling after office hours.",
   "The headquarters: fast, clear, open around the clock."],
  // ---- About + contact EN ----
  ["About Trio Vibe: Creative Agency in Cairo Since 2017",
   "About Trio Vibe: Marketing Company in Cairo Since 2017"],
  ["Founded in Cairo in 2017, with a team that now works from around the world. Websites, apps, brands and campaigns for clients in Egypt, the Gulf and around the world.",
   "Trio Vibe is a marketing company founded in Cairo in 2017, with a team that now works from around the world for clients in Egypt and the Gulf."],
  ["of brands, code", "of ads, content"],
  ["What needs building?", "What do you"],
  ["Or what", "want to sell?"],
  ["needs fixing?", "Tell us."],
  ["Tell us about a new brand, a website, a system or a campaign, or a result that is not where it should be. We reply within a few hours, and the written proposal follows within 12 hours of the consultation.",
   "Tell us about a campaign, content, a brand, a website or a store, or a result that is not where it should be. We reply within a few hours, and the written proposal follows within 12 hours of the consultation."],
  ["Talk to Trio Vibe about your website, app, brand or ads. WhatsApp, phone, email or book a free 30-minute consultation.",
   "Talk to Trio Vibe about your ads, content, brand, website or store. WhatsApp, phone, email or book a free 30-minute consultation."],
  ["Stores built in custom code, or on Shopify and WooCommerce where they fit. Each one takes local payments, cash on delivery and WhatsApp orders, and its tracking ties every sale to the ad that brought it.",
   "The vault: a store that takes local payments, cash on delivery and WhatsApp orders, with every sale tied to the ad that brought it."],
  ["Our search service covers nine goals, from Google rankings and Maps to being cited by",
   "Our net covers nine ways people search, from Google rankings and Maps to being cited by"],
];
export function swapCopyText(text: string): string {
  let out = text;
  for (const [from, to] of COPY_PAIRS) {
    if (from !== to) out = out.replaceAll(from, to);
  }
  // Fourth counter completed everywhere the stats row appears
  // (home + About, Abdo 2026-12-25: «ليه مكملتش دي في الباقي»),
  // with the x symbol not the word, like the other counters.
  out = out
    .replace(
      '<div class="stat" data-reveal style="--d:3"><dt>متوسط تقييمنا على جوجل</dt><dd>٥٫٠</dd></div></dl>',
      '<div class="stat" data-reveal style="--d:3"><dt>متوسط تقييمنا على جوجل</dt><dd>٥٫٠</dd></div><div class="stat" data-reveal style="--d:4"><dt>عائد الإنفاق على إعلانات ميتا</dt><dd>٧٫٦×</dd></div></dl>',
    )
    .replace(
      '<div class="stat" data-reveal style="--d:3"><dt>average Google rating</dt><dd>5.0</dd></div></dl>',
      '<div class="stat" data-reveal style="--d:3"><dt>average Google rating</dt><dd>5.0</dd></div><div class="stat" data-reveal style="--d:4"><dt>return on Meta ad spend</dt><dd>7.6×</dd></div></dl>',
    )
    // Counter values use the symbol, prose keeps the word.
    .replace(/<dd>([٠-٩٫]+) ضعف<\/dd>/g, "<dd>$1×</dd>")
    .replace(/<dd>([0-9.]+)x<\/dd>/g, "<dd>$1×</dd>");
  return out;
}


// About page (2026-12-25, Abdo: «نضف بقايا المحذوف وصوت العصابه
// وغير الاسم لعبدالرحمن عثمان ومؤمن طارق عربي وانجليزي»): gang
// voice throughout, removed-service remnants cleaned from timeline
// and tools, founders named in the existing team slots. Claims
// (2017, +150 projects, 5.0 rating) left verbatim — undecided.
const ABOUT_PAIRS: [string, string][] = [
  // ---- AR intro + slogan ----
  ["أطلقنا تريو فايب في القاهرة عام ٢٠١٧، وأول عميل كان معانا قبل الإطلاق بنحو شهرين. النهارده إحنا عصابة ماركيتنج: إعلانات ومحتوى ومونتاج وهوية، ومواقع ومتاجر بتستقبل العميل. عملاؤنا من مصر والخليج إلى جميع أنحاء العالم.",
   "<span dir=\"ltr\">you imagine we creat.</span> أطلقنا تريو فايب في القاهرة عام ٢٠١٧، وأول عميل كان معانا قبل الإطلاق بنحو شهرين. النهارده إحنا عصابة ماركيتنج: إعلانات ومحتوى ومونتاج وهوية، ومواقع ومتاجر بتستقبل العميل. إنت تتخيل، وإحنا ننفذ العملية كلها من أول ضربة لحد البيع. عملاؤنا من مصر والخليج إلى جميع أنحاء العالم."],
  ["لماذا بدأنا", "ليه بدأنا؟"],
  ["ست عادات نلتزم بها.", "ست عادات ما بنكسرهاش."],
  ["لكل قرار في التصميم سبب نستطيع أن نريك إياه، والسبب غالبًا بيع أو استفسار من عميل.",
   "كل قرار تصميم عندنا له سبب نقدر نوريهولك، والسبب غالبًا بيع أو عميل بيكلمك."],
  ["إن كانت الفكرة لن تنجح نقول لك، ونقترح ما سينجح، حتى لو صغرت فاتورتنا.",
   "لو الفكرة مش هتنجح هنقولك في وشك، ونقترح اللي هينجح، حتى لو فاتورتنا صغرت."],
  ["سرعة دون التنازل عن الاختبار", "سرعة من غير ما نهرب من الاختبار"],
  ["نحن سريعون لأن قائمة المراجعة مكتوبة. الاختبار والتتبّع والتوثيق تتم في كل مشروع وفي موعدها.",
   "إحنا سريعين عشان قائمة المراجعة مكتوبة ومحفوظة. الاختبار والتتبع والتوثيق بيتموا في كل عملية وفي معادهم."],
  ["تفاصيل صغيرة نراجعها", "تفاصيل صغيرة بنراجعها بنفسنا"],
  ["نراجع زمن التحميل والمسافات في الخط العربي والكلمة المكتوبة على كل زر. فالزائر لا يلاحظ هذه التفاصيل إلا حين تكون خاطئة.",
   "بنراجع سرعة التحميل والمسافات في الخط العربي والكلمة المكتوبة على كل زرار. الزائر ما بياخدش باله من التفاصيل دي غير لما تكون غلط."],
  ["العمل ملكك", "الشغل كله باسمك"],
  ["النطاق والاستضافة وحسابات الإعلانات باسمك من البداية، والكود والتصميمات والبيانات ملكك بعد سداد قيمة المشروع.",
   "النطاق والاستضافة وحسابات الإعلانات باسمك من أول يوم، والكود والتصميمات والبيانات ملكك بعد سداد قيمة المشروع."],
  ["نجرّب على أنفسنا أولًا", "بنجرّب على نفسنا الأول"],
  ["منصات الإعلانات والأدوات تتغير باستمرار، والأداة الجديدة نجرّبها في مشاريعنا قبل أن تقترب من مشروعك.",
   "منصات الإعلانات والأدوات بتتغير كل يوم، والأداة الجديدة بنجربها في شغلنا قبل ما تقرب من مشروعك."],
  // ---- AR timeline ----
  ["من لابتوب واحد إلى فريق حول العالم.", "من لابتوب واحد لعصابة حوالين العالم."],
  ["إطلاق تريو فايب في القاهرة، وأول عميل كان معنا قبلها بنحو شهرين.",
   "إطلاق تريو فايب في القاهرة، وأول عميل كان معانا قبلها بنحو شهرين."],
  ["من استوديو فردي إلى فريق أساسي، مع إضافة تصميم الواجهات والتسويق بالأداء.",
   "من شغل فردي لفريق أساسي، والإعلانات والمحتوى بقوا قلب العملية."],
  ["أول عملاء في الخليج، ونظام تصميم موحّد استُخدم في أكثر من ٢٠ مشروعًا.",
   "أول عملاء في الخليج، وهوية ومحتوى موحدين اتستخدموا في أكتر من ٢٠ مشروع."],
  ["أول عملاء في أوروبا وأمريكا الشمالية.", "أول عملاء في أوروبا وأمريكا الشمالية، والعملية كبرت."],
  ["أكثر من ١٥٠ مشروعًا أغلبها برمجيات وأنظمة CRM. وفريق من جميع أنحاء العالم وأنظمتنا الخاصة لربط ERP وإدارة العملاء.",
   "أكثر من ١٥٠ مشروعًا في الإعلانات والمحتوى والمونتاج والهوية والمواقع والمتاجر. عصابة ماركيتنج واحدة، وفريق من جميع أنحاء العالم."],
  // ---- AR team ----
  ["اسم واحد، وفريق من جميع أنحاء العالم.", "مجلس العائلة، وفريق حوالين العالم."],
  ["تأسسنا في القاهرة، واليوم فريقنا من جميع أنحاء العالم.",
   "تأسسنا في القاهرة، والنهارده العصابة بتشتغل من جميع أنحاء العالم."],
  ["محمد عبد الله", "عبدالرحمن عثمان ومؤمن طارق"],
  ["المؤسس وقائد التسويق والنمو", "المؤسسان وقائدا التسويق والنمو"],
  ["مطوّر برمجيات متكامل أول", "قيادة الإعلانات والنمو"],
  ["قائد أول لتصميم الواجهات وتجربة المستخدم", "قيادة المحتوى والهوية"],
  ["قائد أول للتسويق الرقمي", "قيادة المواقع والمتاجر"],
  ["أدواتنا", "أسلحتنا وأدواتنا"],
  // ---- AR CTA ----
  ["أخبرنا بما تحتاجه.", "قولنا عايز تبيع إيه."],
  ["النطاق والسعر خلال ١٢ ساعة.", "والعملية والسعر خلال ١٢ ساعة."],
  ["تكفي عادةً استشارة مجانية مدتها ٣٠ دقيقة لفهم المطلوب. بعدها يصلك العرض المكتوب بالنطاق والمدة والسعر خلال ١٢ ساعة. أما المشاريع الكبيرة فيبدأ العمل فيها بمرحلة تحليل مدفوعة.",
   "استشارة مجانية ٣٠ دقيقة تكفي نفهم العملية. بعدها يوصلك العرض المكتوب بالنطاق والمدة والسعر خلال ١٢ ساعة. والمشاريع الكبيرة بتبدأ بمرحلة تحليل مدفوعة."],
  // ---- EN intro + slogan + orbit ----
  ["We launched Trio Vibe in Cairo in 2017. Our first client had come to us about two months before the launch. Nine years later, we are designers, developers and marketers from around the world, with clients in Egypt, the Gulf and around the world.",
   "You imagine we creat. We launched Trio Vibe in Cairo in 2017, and our first client had come to us about two months before the launch. Nine years later we are a marketing crew: ads, content, editing and brand, with websites and stores ready to receive the customer. You imagine it, we run the whole operation. Clients in Egypt, the Gulf and around the world."],
  ["Websites · Apps · Brands · Campaigns", "Ads · Content · Editing · Brand"],
  ["Why we started", "Why the crew exists"],
  ["Six habits we keep.", "Six habits we never break."],
  ["Every design choice has a reason we can show you, and the reason is usually a sale or an enquiry.",
   "Every design call we make has a reason we can show you, and the reason is usually a sale or an enquiry."],
  ["If an idea won’t work, we tell you and suggest what will, even when it means a smaller invoice for us.",
   "If an idea will not work, we say it to your face and pitch what will, even when our invoice gets smaller."],
  ["Fast, with the checks done", "Fast, never skipping the checks"],
  ["We’re quick because the checklist is written down. Testing, tracking and documentation happen on every project, on time.",
   "We move fast because the checklist is written and memorised. Testing, tracking and documentation happen on every operation, on time."],
  ["Small details, checked", "Small details, checked by us"],
  ["We check load time, Arabic letter spacing and the wording on every button. Visitors only notice these details when they are wrong.",
   "Load time, Arabic letter spacing, the words on every button. Visitors only notice these details when they are wrong."],
  ["You own the work", "Everything in your name"],
  ["Domains, hosting and ad accounts are in your name from the start. Code, designs and data are yours once the project is paid.",
   "Domain, hosting and ad accounts in your name from day one. Code, designs and data are yours once the project is paid."],
  ["We test on ourselves first", "We test on ourselves first"],
  ["Ad platforms and tools change often. A new tool goes on our own projects before it goes anywhere near yours.",
   "Ad platforms and tools change daily. A new tool runs on our own work before it gets anywhere near yours."],
  // ---- EN timeline ----
  ["From one laptop to a team around the world.", "From one laptop to a crew around the world."],
  ["Trio Vibe launches in Cairo. The first client had come to us about two months earlier.",
   "Trio Vibe launches in Cairo. The first client had come to us about two months earlier."],
  ["From solo studio to a core team, adding UI/UX design and performance marketing.",
   "From solo work to a core crew, with ads and content at the heart of the operation."],
  ["First clients across the Gulf and a shared design system used on 20+ projects.",
   "First clients across the Gulf, one brand and content system across 20+ projects."],
  ["First clients in Europe and North America.", "First clients in Europe and North America. The operation grew."],
  ["150+ projects, most of them software and CRM systems. A team from around the world, our own systems for ERP integration and lead management.",
   "150+ projects across ads, content, editing, brand, websites and stores. One marketing crew, working from around the world."],
  // ---- EN team ----
  ["One name, and a team from around the world.", "The family council, and a crew around the world."],
  ["Founded in Cairo, and today our team is from all around the world.",
   "Founded in Cairo, and today the crew works from all around the world."],
  ["Mohamed Abdallah", "Abdelrhman Osman & Momen Tarek"],
  ["Founder & growth marketing lead", "Founders & growth marketing leads"],
  ["Senior\nfull-stack\ndeveloper", "Ads & growth leadership"],
  ["Senior UI/UX design lead", "Content & brand leadership"],
  ["Senior digital marketing lead", "Websites & stores leadership"],
  ["Our stack", "Our weapons & tools"],
  ["Trio Vibe was founded in Cairo. Its team now works from around the world on brand identity,\ncustom-coded\nwebsites and business systems, and digital marketing.",
   "Trio Vibe is a marketing crew from Cairo, working around the world on ads, content, editing, brand, websites and stores."],
  // ---- EN CTA ----
  ["Tell us what you need.", "Tell us what you want to sell."],
  ["Scope and price within 12 hours.", "The operation and price within 12 hours."],
];
const ABOUT_MANIFESTO: Record<string, [string, string]> = {
  ar: [
    "كنا بنقابل صاحب مشروع صرف على إعلان كويس، وبعدين اكتشف إن صفحة البيع بطيئة أو العرض مش واضح. ومرة تانية، المتجر كان جاهز والمحتوى شكله حلو، بس الإعلانات بتجيب ناس مش جاهزة تشتري. كل جزء لوحده كان شكله تمام، والرحلة كلها كانت بتقع في النص.",
    "من هنا جت فكرة Trio Vibe: نشوف الشغل من أول ما العميل يسمع عنك لحد ما الطلب يوصل. في شغل سحر كوزمتكس، إعلانات تيك توك جابت ٢٢٨ عملية شراء في ٨ أيام، ووصلت الطلبات في يوم واحد إلى ١٢٦ طلبًا. الأرقام دي مهمة عندنا لأنها بتقول إن الإعلان والمحتوى ومكان الشراء كانوا ماشيين في نفس الاتجاه.",
  ],
  en: [
    "We kept meeting owners who had paid for a good ad, then found the sales page slow or the offer unclear. Another time the store was ready and the content looked great, but the ads were bringing people who were not ready to buy. Every piece looked fine on its own, and the journey kept falling apart in the middle.",
    "That is where Trio Vibe came from: watching the work from the first time a customer hears about you until the order lands. For Sehr Cosmetics, TikTok ads brought 228 purchases in 8 days, and orders reached 126 in a single day. Numbers like that matter to us because they say the ad, the content and the place to buy were all moving the same way.",
  ],
};
function manifestoSpans(text: string): string {
  return text.split(" ").map((w) => `<span>${w}</span>`).join(" ");
}
export function swapAboutText(text: string, pathname: string): string {
  if (pathname !== "/ar/about/" && pathname !== "/about/") return text;
  const isAr = pathname.startsWith("/ar/");
  let out = text;
  for (const [from, to] of ABOUT_PAIRS) out = out.replaceAll(from, to);
  // Second approved About copy (Abdo, 2026-12-25: «نفذ التانيه»,
  // the calmer story version), same sections, shape and text places
  // as the original: title in the title lines, intro in the intro,
  // why-we-started in the manifesto, four rules in the habits list,
  // closing in the CTA band. Copy only.
  const ABOUT_V2 = isAr
    ? {
        title: ["بدأنا من سؤال بسيط:", "العميل راح فين", "بعد ما شاف الإعلان؟"],
        intro:
          "كل حملة بتبدأ بلحظة اهتمام. واحد يشوف فيديو، يقرأ بوست، أو يدور على خدمة في جوجل. بعد اللحظة دي، العميل بيعدي على الهوية والمحتوى والموقع أو المتجر، وبعدين يقرر يكلمك أو يشتري أو يمشي. إحنا Trio Vibe، وبنشتغل على الرحلة دي كلها بترتيب واضح: الإعلانات والتسويق، المحتوى والسوشيال ميديا، المونتاج، الهوية البصرية، محركات البحث والذكاء الاصطناعي، استراتيجية النمو، المواقع، المتاجر، وأتمتة الأعمال. عبدالرحمن عثمان ومؤمن طارق بيقودوا الشغل، والعميل بيتعامل مع فريق واحد فاهم الصورة كاملة.",
        rulesHead: "أربع قواعد ما بنكسرهاش.",
        rules: [
          ["بنبدأ من العميل", "قبل ما نختار المنصة أو شكل التصميم، بنفهم هو بيدور على إيه وإيه اللي هيخليه يثق ويشتري."],
          ["بنربط كل خطوة باللي بعدها", "الفيديو والمحتوى والهوية والموقع والمتجر بيخدموا هدف واحد، وكل تعديل له سبب نقدر نشرحه."],
          ["بنراجع الأرقام معاك", "هتشوف الإنفاق والمبيعات وتكلفة الشراء من الحسابات نفسها، وتعرف إيه اللي اشتغل وإيه اللي محتاج يتغير."],
          ["شغلك يفضل بتاعك", "الحسابات والدومين والبيانات باسمك، والملفات والتصميمات والكود ملكك بعد سداد قيمة المشروع."],
        ] as [string, string][],
        ctaTitle: ["لو عندك منتج أو خدمة وعايز تعرف", "العميل بيقف فين قبل ما يشتري؟"],
        ctaBody:
          "احجز استشارة مجانية ٣٠ دقيقة. هنسمع منك ونراجع الرحلة الحالية، وبعدها يوصلك عرض مكتوب بالنطاق والمدة والسعر خلال ١٢ ساعة.",
      }
    : {
        title: ["Where did the", "customer go", "after the ad?"],
        intro:
          "Every campaign starts with a moment of interest. Someone watches a video, reads a post, or searches for a service on Google. After that moment, the customer passes the brand, the content and the website or store, then decides to call you, buy, or walk away. We are Trio Vibe, and we work that whole journey in a clear order: ads and marketing, content and social media, editing, brand identity, search and AI, growth strategy, websites, stores and business automation. Abdelrhman Osman and Momen Tarek lead the work, and you deal with one crew that sees the full picture.",
        rulesHead: "Four rules we never break.",
        rules: [
          ["We start with the customer", "Before we pick a platform or a design, we understand what they are looking for and what will make them trust you and buy."],
          ["Every step feeds the next", "The video, the content, the brand, the website and the store serve one goal, and every change has a reason we can explain."],
          ["We review the numbers with you", "You see the spend, the sales and the cost per purchase from the accounts themselves, and you know what worked and what needs to change."],
          ["Your work stays yours", "Accounts, domain and data in your name, and the files, designs and code are yours once the project is paid."],
        ] as [string, string][],
        ctaTitle: ["Got a product or a service?", "Find where customers stop."],
        ctaBody:
          "Book a free 30-minute consultation. We listen, review the current journey, and then you get a written proposal with scope, timeline and price within 12 hours.",
      };
  out = out
    .replace(
      /(<h1 class="phero__t" data-reveal>)<span class="pl pl--1"><span>[\s\S]*?<\/span><\/span> <span class="pl pl--2"><span>[\s\S]*?<\/span><\/span> <span class="pl pl--3"><span>[\s\S]*?<\/span><\/span>(<\/h1>)/,
      `<h1 class="phero__t phero__t--fit-about" data-reveal><span class="pl pl--1"><span>${ABOUT_V2.title[0]}</span></span> <span class="pl pl--2"><span>${ABOUT_V2.title[1]}</span></span> <span class="pl pl--3"><span>${ABOUT_V2.title[2]}</span></span>$2`,
    )
    .replace(
      /<p class="phero__l" data-reveal>[\s\S]*?<\/p>/,
      `<p class="phero__l" data-reveal>${ABOUT_V2.intro}</p>`,
    )
    .replaceAll("ست عادات ما بنكسرهاش.", ABOUT_V2.rulesHead)
    .replaceAll("Six habits we never break.", ABOUT_V2.rulesHead)
    .replaceAll("ست عادات", "أربع قواعد")
    .replaceAll("the six habits", "the four rules")
    .replace(
      /(<h2 class="cta-band__t">)<span class="pl pl--1"><span>[\s\S]*?<\/span><\/span> <span class="pl pl--2"><span>[\s\S]*?<\/span><\/span>(<\/h2>)/,
      `<h2 class="cta-band__t cta-band__t--fit"><span class="pl pl--1"><span>${ABOUT_V2.ctaTitle[0]}</span></span> <span class="pl pl--2"><span>${ABOUT_V2.ctaTitle[1]}</span></span>$2`,
    )
    .replace(
      /<p class="cta-band__x">[\s\S]*?<\/p>/,
      `<p class="cta-band__x">${ABOUT_V2.ctaBody}</p>`,
    );
  // Four rules in the habits list slots; the last two habit items go.
  let habitSeen = 0;
  out = out.replace(
    /<li class="habit" data-reveal>([\s\S]*?)<\/li>/g,
    (m, inner: string) => {
      const rule = ABOUT_V2.rules[habitSeen++];
      if (!rule) return "";
      return `<li class="habit" data-reveal>${inner
        .replace(/<h3>[\s\S]*?<\/h3>/, `<h3>${rule[0]}</h3>`)
        .replace(/<p>[\s\S]*?<\/p>/, `<p>${rule[1]}</p>`)}</li>`;
    },
  );
  // Founders: two balanced cards in the council core instead of both
  // names crammed into one display line (Abdo, 2026-12-25).
  const founderCard = (initial: string, name: string, role: string) =>
    `<div class="founder"><span class="founder__av" aria-hidden="true">${initial}</span><strong class="founder__n">${name}</strong><span class="founder__r">${role}</span></div>`;
  out = out.replace(
    /<div class="tglobe__core">[\s\S]*?<\/div>/,
    `<div class="tglobe__core"><div class="founders">${
      isAr
        ? founderCard("ع", "عبدالرحمن عثمان", "مؤسس وقائد التسويق والنمو") +
          founderCard("م", "مؤمن طارق", "مؤسس وقائد التسويق والنمو")
        : founderCard("A", "Abdelrhman Osman", "Founder &amp; growth marketing lead") +
          founderCard("M", "Momen Tarek", "Founder &amp; growth marketing lead")
    }</div></div>`,
  );
  // EN orbit chip whose source text carries a newline, so the pair
  // above never matched it.
  out = out.replace(
    'Senior <span class="nw">full-stack</span> developer',
    "Ads &amp; growth leadership",
  );
  // Word-span manifesto: replace both statement paragraphs wholesale.
  const [m1, m2] = ABOUT_MANIFESTO[isAr ? "ar" : "en"];
  let seen = 0;
  out = out.replace(
    /<p class="statement statement--sm lightup" data-manifesto>[\s\S]*?<\/p>/g,
    () => `<p class="statement statement--sm lightup" data-manifesto>${manifestoSpans(seen++ === 0 ? m1 : m2)} </p>`,
  );
  // Tools: marketing-first order, mobile/systems groups removed,
  // web group renamed to websites & stores without systems tools.
  out = out.replace(/<dl class="stack__g">([\s\S]*?)<\/dl>/, (_m, inner: string) => {
    const groups = inner.match(/<div><dt>[\s\S]*?<\/dd><\/div>/g) ?? [];
    const rank = (g: string): number => {
      if (/النمو والقياس|Growth &(amp;)? analytics/.test(g)) return 0;
      if (/الموشن والفيديو|Motion &(amp;)? video/.test(g)) return 1;
      if (/الهوية والتصميم|Brand &(amp;)? design/.test(g)) return 2;
      if (/الإنتاج بالذكاء الاصطناعي|AI production/.test(g)) return 3;
      if (/المواقع والمتاجر|Websites &(amp;)? stores/.test(g)) return 4;
      if (/الدفع والطلبات|Payments &(amp;)? ordering/.test(g)) return 5;
      if (/الأتمتة والبيانات|Automation &(amp;)? data/.test(g)) return 6;
      return 99;
    };
    const kept = groups
      .filter((g) => !/<dt>(الموبايل|Mobile)<\/dt>/.test(g))
      .map((g) =>
        g
          .replace("<dt>الويب والأنظمة</dt>", "<dt>المواقع والمتاجر</dt>")
          .replace("<dt>Web &amp; systems</dt>", "<dt>Websites &amp; stores</dt>")
          .replace("<dt>البيانات</dt>", "<dt>الأتمتة والبيانات</dt>")
          .replace("<dt>Data</dt>", "<dt>Automation &amp; data</dt>")
          .replace(/<li class="tool"[^>]*>(?:(?!<\/li>)[\s\S])*<span>(?:PHP|Laravel|Node\.js|Python|FastAPI)<\/span><\/li>/g, ""),
      )
      .sort((a, b) => rank(a) - rank(b));
    return `<dl class="stack__g">${kept.join("")}</dl>`;
  });
  // Fourth stat (Abdo approved 2026-12-25): 7.6x Meta ad-spend return,
  // filling the empty fourth cell of the stats grid.
  out = out
    .replace(
      '<div class="stat" data-reveal style="--d:3"><dt>متوسط تقييمنا على جوجل</dt><dd>٥٫٠</dd></div></dl>',
      '<div class="stat" data-reveal style="--d:3"><dt>متوسط تقييمنا على جوجل</dt><dd>٥٫٠</dd></div><div class="stat" data-reveal style="--d:4"><dt>عائد الإنفاق على إعلانات ميتا</dt><dd>٧٫٦×</dd></div></dl>',
    )
    .replace(
      '<div class="stat" data-reveal style="--d:3"><dt>average Google rating</dt><dd>5.0</dd></div></dl>',
      '<div class="stat" data-reveal style="--d:3"><dt>average Google rating</dt><dd>5.0</dd></div><div class="stat" data-reveal style="--d:4"><dt>return on Meta ad spend</dt><dd>7.6×</dd></div></dl>',
    );
  return out;
}

// Author/founder name (Abdo, 2026-12-25): every «محمد عبد الله» /
// "Mohamed Abdallah" anywhere on the site becomes عبدالرحمن عثمان /
// Abdelrhman Osman — article bylines, author boxes, Article author
// and Organization founder structured data, and the displayed
// partnerships email local-part on the contact pages.
export function swapAuthorNameText(text: string): string {
  return text
    .replaceAll("محمد عبد الله", "عبدالرحمن عثمان")
    .replaceAll("محمد عبدالله", "عبدالرحمن عثمان")
    .replace(/\b(?:Mohamed|Mohammed|Muhammad|Mohamad|Muhammed) Abd(?:a|u)llah\b/g, "Abdelrhman Osman")
    .replaceAll("Mohamed-Abdallah@", "Abdelrhman-Osman@")
    .replace(/(<span class="team__av" aria-hidden="true">)م(<\/span>)/g, "$1ع$2");
}

// Slogan language (Abdo, 2026-12-25: «خليه عربي في العربي وإنجليزي
// في الإنجليزي»): Arabic pages carry «انت تتخيل، واحنا نبدع» in
// every slogan place (hero staggered lines same slots/sizes/colors,
// footer signature, About intro); English keeps «you imagine we
// creat» verbatim. Runs last so it sees every earlier swap.
// Page-title fit classes (Abdo, 2026-12-25: «حجم الخط وتنسيقه
// انجليزي وعربي مش نفس قياسات الاصلي؟؟؟»): the title font size
// already equals the live original; longer new copy wraps/reaches
// the drawing. Classes only — copy and shape unchanged; sizes in
// AUDIT_CSS. Work title is identical to the original, untouched.
export function swapTypographyText(text: string, pathname: string): string {
  // English page titles shortened to the live original's line space
  // (Abdo, 2026-12-25: titles still covered the animations): font
  // size stays the live clamp(40px,7.4vw,108px); the copy fits the
  // drawing's clear side instead of wrapping over it.
  if (pathname === "/blog/")
    return text
      .replace("<span>Guides on websites,</span>", "<span>Guides on ads,</span>")
      .replace("<span>systems</span>", "<span>content</span>");
  if (pathname === "/ar/services/" || pathname === "/services/")
    return text.replace('<h1 class="phero__t" data-reveal>', '<h1 class="phero__t phero__t--fit-services" data-reveal>');
  if (pathname === "/contact/")
    return text.replace('<h1 class="phero__t" data-reveal>', '<h1 class="phero__t phero__t--fit-contact" data-reveal>');
  return text;
}

export function swapSloganLangText(text: string): string {
  if (!/<html[^>]*lang="ar"/.test(text)) return text;
  return text
    // Arabic hero slogan as two whole phrases (Abdo, 2026-12-25:
    // «شكل العربي مش كويس» + «صممه بنفس قياسات الموقع الاصلي»):
    // «انت تتخيل،» solid, «واحنا نبدع» outlined orange, RTL, sized in
    // AUDIT_CSS to the live original hero title height. The old
    // replacement never matched the real markup (aria-hidden + dir
    // attributes), so the Arabic hero kept lang="en" dir="ltr" and
    // the comma landed on the wrong side.
    .replace(
      /<p class="hero__display"[^>]*>\s*<span class="hl"><span data-line>you<\/span><\/span>\s*<span class="hl"><span data-line class="em">imagine<\/span><\/span>\s*<span class="hl hl--out"><span data-line>we<\/span><\/span>\s*<span class="hl hl--out"><span data-line data-torch data-fill="creat">creat<\/span><\/span>\s*<\/p>/,
      '<p class="hero__display hero__display--ar-slogan" aria-hidden="false" dir="rtl">' +
        '<span class="hl"><span data-line class="em">انت تتخيل،</span></span>' +
        '<span class="hl hl--out"><span data-line data-torch data-fill="واحنا نبدع">واحنا نبدع</span></span></p>' +
        // Mobile-only four-line form (Abdo, 2026-12-25: «الشعار
        // العربي زي اللي في الأصلي والإنجليزي، أربع أسطر: انت /
        // تتخيل / ونحن / نبدع ... على الموبايل بس»). Hidden on
        // desktop, where the two-phrase slogan above stays exactly
        // as it was; sized in HERO_PARTICLES_CSS to the original
        // English mobile hero (22/46 at 390).
        '<p class="hero__display hero__display--ar-slogan-mobile" dir="rtl">' +
        '<span class="hl"><span data-line>انت</span></span>' +
        '<span class="hl"><span data-line class="em">تتخيل</span></span>' +
        '<span class="hl hl--out"><span data-line>ونحن</span></span>' +
        '<span class="hl hl--out"><span data-line data-torch data-fill="نبدع">نبدع</span></span></p>',
    )
    .replaceAll('<span class="ftr__sig" lang="en" dir="ltr">you imagine we creat</span>',
      '<span class="ftr__sig">انت تتخيل، واحنا نبدع</span>')
    .replaceAll('<span dir="ltr">you imagine we creat.</span>',
      'انت تتخيل، واحنا نبدع.')
    .replaceAll("you imagine we creat", "انت تتخيل، واحنا نبدع")
    .replaceAll("You imagine we creat", "انت تتخيل، واحنا نبدع");
}


// Trio hero v3, professional animated form (Abdo, 2026-12-25:
// prototype v3 «دي تحفه بس مفيش طريقه انهم يتحركو؟» then
// «ركبها في الموقع وظبطها موبايل وديسكتوب مكان ال موجوده حاليا»).
// Replaces the flat canvas-band particles behind the slogan with
// the approved v3: bronzed photographic ghost layer + WebGL
// particles sampled from the trio cut-out (density follows light,
// three depth planes), each figure breathing on its own phase,
// slow body sway around the base, head tilt/look toward the light,
// hand/cigar drift with pulsing embers and rising smoke, auto gaze
// on mobile/idle, reduced-motion static, drawing stops off-screen
// and on tab-hide. Slogan/buttons/rotating line/city/hero layout
// unchanged; sizing kept professional (desktop 80%W bottom-anchored
// clear of the header, mobile 125%W from 44%H below the slogan).
// Served as its own script so only the home pages load it.
const HERO_TRIO_IMG =
  "data:image/webp;base64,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" +
  "K3iXIqLok+ZKjJxKwzisoAAAAAA==";
export const HERO_PARTICLES_JS =
  "const SRC=" + JSON.stringify(HERO_TRIO_IMG) + ";" + `
(function(){
var cv=document.querySelector('.hero__trio');if(!cv)return;
var hero=cv.closest('.hero')||cv.parentElement;
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
// Photographic ghost layer under the particles (v3): bronzed trio
// image breathing/swaying in sync, so faces/cigar/hands read clearly
// and particles become light on the edges, not equal gold dust.
var ghost=document.createElement('img');ghost.className='hero__trio-ghost';
ghost.alt='';ghost.setAttribute('aria-hidden','true');
hero.insertBefore(ghost,cv);
// Cigar smoke wisps + pulsing embers over the three hands.
var fx=document.createElement('div');fx.className='hero__trio-fx';
fx.setAttribute('aria-hidden','true');
fx.innerHTML='<i class="tw tw1"></i><i class="tw tw2"></i><i class="tw tw3"></i>' +
 '<b class="te te1"></b><b class="te te2"></b><b class="te te3"></b>';
var shade=cv.nextSibling;
hero.insertBefore(fx,shade?shade.nextSibling:null);
var gl=cv.getContext('webgl',{alpha:true,antialias:false,powerPreference:'high-performance'});
var VS="attribute vec2 aPos;attribute vec3 aCol;attribute vec4 aMisc;attribute float aSeed;attribute vec2 aLocal;attribute float aFig;\\nuniform vec2 uMouse;uniform vec2 uLean;uniform float uTime;uniform float uIntro;uniform float uScale;uniform float uAspect;uniform float uGH;\\nvarying vec3 vCol;varying float vAlpha;varying float vLight;varying float vEdge;\\nvoid main(){\\n float size=aMisc.x,alpha=aMisc.y,depth=aMisc.z,head=aMisc.w;\\n vec2 p=aPos;float u=aLocal.x,v=aLocal.y;\\n float e=1.0-pow(1.0-uIntro,3.0);\\n p+=vec2(sin(aSeed*127.1),cos(aSeed*311.7))*(1.0-e)*0.34*(0.4+depth);\\n float phase=aFig*2.13;\\n float dScale=0.55+depth*0.65;\\n // breathing: chest and shoulders rise, head rides on top, each figure on its own phase\\n float breath=sin(uTime*1.32+phase*1.7);\\n float chest=smoothstep(0.30,0.48,v)*(1.0-smoothstep(0.72,0.92,v));\\n float headM=1.0-smoothstep(0.34,0.52,v);\\n p.y-=breath*0.0042*chest*dScale;\\n p.y-=breath*0.0028*headM*dScale;\\n p.x+=breath*0.0016*chest*dScale*(u<0.5?-1.0:1.0);\\n // slow body sway, rotating around the base so feet stay planted and heads travel\\n float swayAng=sin(uTime*0.44+phase)*0.0075+uLean.x*0.30;\\n p.x+=(1.0-v)*uGH*uAspect*swayAng*dScale;\\n // head tilt and look toward the light\\n p.x+=headM*(sin(uTime*0.58+phase*2.3)*0.0038+uLean.x*0.38)*dScale;\\n p.y+=headM*uLean.y*0.55*dScale;\\n // hand and cigar drift, masked to an ellipse around each hand so nothing tears\\n vec2 hc=vec2(0.455,0.47);if(aFig<0.5)hc=vec2(0.155,0.60);else if(aFig>1.5)hc=vec2(0.83,0.59);\\n vec2 hd=(aLocal-hc)/vec2(0.085,0.13);\\n float handM=1.0-smoothstep(0.22,1.0,length(hd));\\n float lift=sin(uTime*0.72+phase*1.9);\\n p.y-=handM*(0.0048+lift*0.0042)*dScale;\\n p.x+=handM*sin(uTime*0.51+phase)*0.0032*dScale;\\n // lean toward the light, heads most, front figure most\\n float sway=0.30+depth*0.95;\\n p+=uLean*sway*(0.30+head*0.55);\\n p.x+=(0.66-p.y)*uLean.x*0.85*sway;\\n p.x+=sin(uTime*0.5+aSeed*17.0)*0.0011*(0.5+depth);\\n p.y+=cos(uTime*0.4+aSeed*23.0)*0.0009;\\n vec2 clip=p*2.0-1.0;clip.y=-clip.y;\\n gl_Position=vec4(clip,0.0,1.0);\\n float d=distance(p*vec2(1.35,1.0),uMouse*vec2(1.35,1.0));\\n vLight=exp(-d*d*7.5);\\n float tw=0.94+0.06*sin(uTime*1.4+aSeed*61.0);\\n gl_PointSize=size*uScale*tw*(1.0+vLight*0.35);\\n vCol=aCol;vAlpha=alpha;vEdge=head;\\n float band=0.5+0.44*sin(uTime*0.17);\\n float sweep=exp(-pow((u-band)*3.1,2.0));\\n vLight+=sweep*(0.16+head*0.30);\\n}",FS="precision mediump float;varying vec3 vCol;varying float vAlpha;varying float vLight;varying float vEdge;\\nvoid main(){\\n vec2 q=gl_PointCoord-0.5;float r=length(q)*2.0;\\n float a=pow(max(0.0,1.0-r),1.65);\\n vec3 lit=vCol*(0.82+vLight*0.85)+vec3(1.0,0.58,0.26)*vLight*0.34;\\n gl_FragColor=vec4(lit,a*vAlpha*(0.78+vLight*0.55));\\n}";
var W=0,H=0,rect=null,built=false,visible=true,prog=null,count=0,imgRef=null;
var start=performance.now(),lastPointer=-99,raf=0;
var mouse={x:.5,y:.32,tx:.5,ty:.32},lean={x:0,y:0};
function layout(){
 var r=hero.getBoundingClientRect();W=r.width;H=r.height;
 if(!W||!H)return false;
 // Professional composition (Abdo, 2026-12-25: mobile trio was not
 // tuned; make it more impressive on mobile and desktop). Desktop
 // 82%W bottom-anchored, shifted away from the text column (AR text
 // right -> trio left, EN mirrored) so faces clear the copy while
 // hats stay below the header. Mobile 112%W (side figures inside
 // the frame, not cropped) starting under the rotating line, so
 // faces sit behind the slogan and bodies behind the buttons,
 // ending above the trust line.
 var pw,ph,x,y;
 if(W>820){pw=W*0.82;ph=pw/1.502;
  x=(W-pw)/2+(document.documentElement.lang==='ar'?-W*0.025:W*0.025);y=H-ph;}
 else{pw=W*1.12;ph=pw/1.502;x=(W-pw)/2;
  y=Math.min(H*0.40,Math.max(282,H*0.355));}
 rect={x:x,y:y,w:pw,h:ph};
 ghost.style.left=x+'px';ghost.style.top=y+'px';
 ghost.style.width=pw+'px';ghost.style.height=ph+'px';
 var dpr=Math.min(devicePixelRatio||1,W<820?1.75:1.5);
 cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
 if(gl)gl.viewport(0,0,cv.width,cv.height);
 return true;
}
function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x;}
function hash(x,y){var s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s);}
function build(img){
 imgRef=img;if(!layout())return;
 if(!gl){built=true;window.__trioParticles={total:0,drawn:0,running:false,ghostOnly:true};return;}
 var mobile=W<820,step=2;
 var c=document.createElement('canvas');c.width=img.width;c.height=img.height;
 var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);
 var d=x.getImageData(0,0,c.width,c.height).data;
 function lum(px,py){var i=(py*c.width+px)*4;return (d[i]*.299+d[i+1]*.587+d[i+2]*.114)/255;}
 var gx=rect.x/W,gy=rect.y/H,gw=rect.w/W,gh=rect.h/H;
 var pos=[],col=[],misc=[],seed=[],loc=[],fig=[],n=0;
 for(var py=0;py<c.height;py+=step)for(var px=0;px<c.width;px+=step){
  var i=(py*c.width+px)*4,a=d[i+3]/255;if(a<0.55)continue;
  var L=lum(px,py);
  var ex=Math.abs(lum(Math.min(px+step,c.width-1),py)-L);
  var ey=Math.abs(lum(px,Math.min(py+step,c.height-1))-L);
  var edge=Math.min(1,(ex+ey)*6.5);
  var tone=Math.pow(Math.min(1,L*1.9+edge*0.42),0.8);
  var h=hash(px,py);
  // Density follows light: faces/hands/shirt/rim dense, dark coats thin.
  if(a<0.92&&tone<0.30)continue;
  if(h>0.10+tone*0.92+edge*0.30)continue;
  var u=px/c.width,v=py/c.height;
  // Three depth planes: centre figure in front, sides behind.
  var depth=u<0.36?0.42:(u>0.68?0.58:1.0);
  var head=Math.max(0,Math.min(1,(0.52-v)/0.52));
  pos.push(gx+u*gw,gy+v*gh);loc.push(u,v);fig.push(u<0.36?0:(u>0.68?2:1));
  // Real image colour bronzed toward logo orange; highlights pale.
  var r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255;
  var warm=Math.min(1,0.35+tone*0.75);
  col.push(Math.min(1,(r*0.72+0.30*warm)*(0.55+tone*0.85)),
   Math.min(1,(g*0.62+0.13*warm)*(0.5+tone*0.8)),
   Math.min(1,(b*0.5+0.035*warm)*(0.45+tone*0.65)));
  var size=(0.68+Math.pow(hash(py,px),2.4)*1.95+edge*0.95+depth*0.3)*(mobile?0.78:1.05);
  var alpha=Math.min(0.94,(0.13+tone*0.64+edge*0.20)*a)*(0.72+depth*0.28);
  misc.push(size,alpha,depth,Math.max(head,edge*0.7));
  seed.push(h);n++;
 }
 count=n;
 if(!prog){prog=gl.createProgram();
  gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));
  gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));
  gl.linkProgram(prog);}
 gl.useProgram(prog);
 function buf(arr,size,name){var bf=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,bf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);
  var l=gl.getAttribLocation(prog,name);
  gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,0,0);}
 buf(pos,2,'aPos');buf(col,3,'aCol');buf(misc,4,'aMisc');
 buf(seed,1,'aSeed');buf(loc,2,'aLocal');buf(fig,1,'aFig');
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 built=true;
 window.__trioParticles={total:count,drawn:count,running:!reduced&&visible,rect:rect};
 if(!raf)raf=requestAnimationFrame(frame);
}
function frame(now){
 raf=0;
 if(!built||!visible||document.hidden)return;
 var t=reduced?0:Math.max(0,(now-start)/1000);
 // Auto gaze: no pointer (mobile, or idle desktop 4s) -> the light
 // wanders slowly and the three follow it.
 if(now/1000-lastPointer>4){
  mouse.tx=0.5+0.24*Math.sin(t*0.21);
  mouse.ty=0.36+0.15*Math.sin(t*0.163+1.3);}
 mouse.x+=(mouse.tx-mouse.x)*0.04;mouse.y+=(mouse.ty-mouse.y)*0.04;
 var lx=(mouse.x-0.5)*0.034,ly=(mouse.y-0.42)*0.020;
 lean.x+=(lx-lean.x)*0.035;lean.y+=(ly-lean.y)*0.035;
 // Ghost breathes/sways in sync with the particles (no double image).
 if(!reduced){
  var br=Math.sin(t*1.32+3.62),sw=Math.sin(t*0.44+2.13);
  ghost.style.transform='translate3d('+(lean.x*W*1.05)+'px,'+(lean.y*H*0.55-br*3)+'px,0) rotate('+(sw*0.22+lean.x*22)+'deg) scale('+(1+br*0.006)+')';}
 if(gl&&prog){
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  function u(nm){return gl.getUniformLocation(prog,nm);}
  gl.uniform2f(u('uMouse'),mouse.x,mouse.y);
  gl.uniform2f(u('uLean'),reduced?0:lean.x,reduced?0:lean.y);
  gl.uniform1f(u('uTime'),t);
  gl.uniform1f(u('uIntro'),reduced?1:Math.max(0,Math.min(1,t/1.9)));
  gl.uniform1f(u('uScale'),cv.width/Math.max(W,1));
  gl.uniform1f(u('uAspect'),H/Math.max(W,1));
  gl.uniform1f(u('uGH'),rect?rect.h/H:0.8);
  gl.drawArrays(gl.POINTS,0,count);}
 window.__trioParticles={total:count,drawn:count,running:!reduced,rect:rect,leanX:lean.x,leanY:lean.y};
 if(!reduced)raf=requestAnimationFrame(frame);
}
// Motion sampler: same constants as the shader, centre head point.
window.__measureTrioHead=function(){
 var gh=rect?rect.h/H:0.8,asp=H/W;
 var minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
 for(var t=0;t<=24;t+=0.05){
  var mx=0.5+0.24*Math.sin(t*0.21),my=0.36+0.15*Math.sin(t*0.163+1.3);
  var lx=(mx-0.5)*0.034,ly=(my-0.42)*0.020;
  var phase=2.13,dScale=1.2,v=0.22,headM=1,head=0.58,depth=1;
  var x=0,y=0;
  y-=Math.sin(t*1.32+phase*1.7)*0.0028*headM*dScale;
  x+=(1-v)*gh*asp*(Math.sin(t*0.44+phase)*0.0075+lx*0.30)*dScale;
  x+=headM*(Math.sin(t*0.58+phase*2.3)*0.0038+lx*0.38)*dScale;
  y+=headM*ly*0.55*dScale;
  var sway=0.30+depth*0.95;
  x+=lx*sway*(0.30+head*0.55);y+=ly*sway*(0.30+head*0.55);
  x*=W;y*=H;
  if(x<minx)minx=x;if(x>maxx)maxx=x;if(y<miny)miny=y;if(y>maxy)maxy=y;}
 return {w:W,h:H,headRangeXpx:+(maxx-minx).toFixed(1),
  headRangeYpx:+(maxy-miny).toFixed(1),particles:count,rect:rect};
};
hero.addEventListener('pointermove',function(e){
 var r=hero.getBoundingClientRect();
 mouse.tx=(e.clientX-r.left)/r.width;mouse.ty=(e.clientY-r.top)/r.height;
 lastPointer=performance.now()/1000;},{passive:true});
hero.addEventListener('pointerleave',function(){
 lastPointer=performance.now()/1000-4;},{passive:true});
// Stop drawing when the hero leaves the viewport (Abdo: background
// running must not hang the site); resume on return. Tab-hide too.
if('IntersectionObserver' in window){
 new IntersectionObserver(function(en){
  visible=en[0].isIntersecting;
  if(!visible&&raf){cancelAnimationFrame(raf);raf=0;
   if(window.__trioParticles)window.__trioParticles.running=false;}
  else if(visible&&built&&!document.hidden&&!raf)
   raf=requestAnimationFrame(frame);
 }).observe(hero);}
document.addEventListener('visibilitychange',function(){
 if(!document.hidden&&visible&&built&&!raf)raf=requestAnimationFrame(frame);});
var rz;addEventListener('resize',function(){
 clearTimeout(rz);rz=setTimeout(function(){if(imgRef)build(imgRef);},300);});
ghost.src=SRC;
var img=new Image();
img.onload=function(){requestAnimationFrame(function(){build(img);});};
img.src=SRC;
})();
`;
const HERO_PARTICLES_CSS =
  "<style data-trio-hero-particles>" +
  ".hero--trio .hero__trio{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;" +
  "-webkit-mask-image:radial-gradient(85% 95% at 50% 45%,#000 58%,transparent 99%);" +
  "mask-image:radial-gradient(85% 95% at 50% 45%,#000 58%,transparent 99%)}" +
  // Stronger local shade behind the text column (Abdo, 2026-12-25:
  // «خفف الهيرو كله» — same words over three faces read crowded;
  // darken behind the copy, keep the trio and city around it).
  ".hero--trio .hero__trio-shade{position:absolute;inset:0;z-index:1;pointer-events:none;" +
  "background:radial-gradient(70% 62% at 50% 48%,rgba(5,6,5,.52),rgba(5,6,5,.20) 62%,transparent 84%)," +
  "linear-gradient(180deg,rgba(5,6,5,.55),transparent 24%,transparent 70%,var(--bg) 100%)}" +
  ".hero--trio .hero__in{position:relative;z-index:2}" +
  // v3 ghost photo layer + cigar smoke/embers (positions = hand
  // centres of the trio rect: desktop x 22.4/46.4/76.4%, mobile
  // 10.3/44.8/88% with the third hidden, as in the prototype).
  ".hero--trio .hero__trio-ghost{position:absolute;z-index:0;pointer-events:none;opacity:.46;max-width:none!important;transform-origin:50% 100%;will-change:transform;" +
  "filter:sepia(.72) saturate(.9) hue-rotate(-14deg) brightness(.92) contrast(1.18);" +
  "-webkit-mask-image:radial-gradient(88% 92% at 50% 42%,#000 52%,transparent 96%),linear-gradient(180deg,#000 72%,transparent 99%);" +
  "-webkit-mask-composite:source-in;mask-image:radial-gradient(88% 92% at 50% 42%,#000 52%,transparent 96%),linear-gradient(180deg,#000 72%,transparent 99%);mask-composite:intersect}" +
  ".hero--trio .hero__trio-fx{position:absolute;inset:0;z-index:1;pointer-events:none}" +
  ".hero--trio .tw{position:absolute;width:26px;height:120px;margin-left:-13px;filter:blur(7px);mix-blend-mode:screen;opacity:0;border-radius:50%;transform-origin:50% 100%;" +
  "background:radial-gradient(50% 50% at 50% 50%,rgba(255,205,160,.34),rgba(241,127,33,.10) 55%,transparent 75%);animation:trioRise 7.5s ease-in-out infinite}" +
  ".hero--trio .tw1{left:19.2%;top:calc(64.2% - 120px)}.hero--trio .tw2{left:43.8%;top:calc(52.6% - 120px);animation-delay:2.4s}.hero--trio .tw3{left:74.6%;top:calc(63.3% - 120px);animation-delay:4.6s}" +
  "html[lang=en] .hero--trio .tw1{left:24.2%}html[lang=en] .hero--trio .tw2{left:48.8%}html[lang=en] .hero--trio .tw3{left:79.6%}" +
  ".hero--trio .te{position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;filter:blur(.6px);animation:trioPulse 3.4s ease-in-out infinite;" +
  "background:radial-gradient(closest-side,#ffd9a8,#f17f21 55%,transparent 78%)}" +
  ".hero--trio .te1{left:19.2%;top:64.2%}.hero--trio .te2{left:43.8%;top:52.6%;animation-delay:1.1s}.hero--trio .te3{left:74.6%;top:63.3%;animation-delay:2.2s}" +
  "html[lang=en] .hero--trio .te1{left:24.2%}html[lang=en] .hero--trio .te2{left:48.8%}html[lang=en] .hero--trio .te3{left:79.6%}" +
  "@keyframes trioRise{0%{transform:translate3d(0,14px,0) scale(.55,1) rotate(-3deg);opacity:0}22%{opacity:.75}55%{transform:translate3d(10px,-52px,0) scale(1,1.25) rotate(4deg);opacity:.5}100%{transform:translate3d(-8px,-118px,0) scale(1.5,1.5) rotate(-6deg);opacity:0}}" +
  "@keyframes trioPulse{0%,100%{opacity:.45;transform:scale(.8)}50%{opacity:1;transform:scale(1.35)}}" +
  "@media(max-width:820px){.hero--trio .hero__trio-ghost{opacity:.42}" +
  ".hero--trio .tw1{left:11.4%;top:calc(56.2% - 120px)}.hero--trio .tw2{left:45%;top:calc(51.7% - 120px)}.hero--trio .tw3{left:87%;top:calc(55.9% - 120px)}" +
  ".hero--trio .te1{left:11.4%;top:56.2%}.hero--trio .te2{left:45%;top:51.7%}.hero--trio .te3{left:87%;top:55.9%}}" +
  "@media(prefers-reduced-motion:reduce){.hero--trio .tw,.hero--trio .te{animation:none}}" +
  ".hero--trio .hero__sub,.hero--trio .hero__trust{text-shadow:0 1px 14px rgba(5,6,5,.95),0 0 4px rgba(5,6,5,.9)}" +
  ".hero__display--ar-slogan-mobile{display:none}" +
  "@media(max-width:820px){.hero--trio .hero__trio-shade{" +
  "background:radial-gradient(92% 60% at 50% 50%,rgba(5,6,5,.60),rgba(5,6,5,.26) 64%,transparent 88%)," +
  "linear-gradient(180deg,rgba(5,6,5,.6),transparent 22%,transparent 72%,var(--bg) 100%)}}" +
  // Mobile-only hero polish (Abdo, 2026-12-25, from his phone photo:
  // «النص دا مش عاوزه زاحم الدنيا» + slogan «بطريقه فخمه» +
  // «الازرار شكلهم مع بعض»; then clarified «الموبايل بس»).
  // Desktop is untouched: every rule below lives in max-width:820px.
  // Paragraph hidden on mobile (SEO words stay in H1/meta/intro line/
  // services), slogan gets presence with a warm gradient + glow,
  // and the two buttons sit side by side at equal width/height.
  "@media(max-width:820px){" +
  ".hero--trio .hero__sub{display:none}" +
  ".hero--trio .hero__display{margin-bottom:clamp(26px,7vw,36px)}" +
  // Slogan colours/method restored to the original exactly (Abdo,
  // 2026-12-25: «عايز أسطر الشعار بنفس طريقة باقي الأقسام
  // وألوانهم»). The warm gradient + glow added earlier at his
  // «بطريقه فخمه» request is removed; lines take the site's own
  // hero colours like the original English (solid, solid, muted
  // outline, orange outline) with no added treatment.
  // Arabic four-line slogan, mobile only, original English mobile
  // sizes (small clamp(22px,3vw,42px), big clamp(46px,7vw,98px) =
  // 22/46 at 390 and 360).
  ".hero--trio .hero__display--ar-slogan{display:none}" +
  // Right-edge RTL alignment (Abdo phone photo, 2026-12-25: the four
  // lines sat on the LEFT). Cause: AUDIT_CSS
  // `html[lang=ar] .hero__display{align-items:flex-end}` outranks a
  // two-class selector, and in an RTL flex column flex-end is the
  // left edge. This three-part selector wins, width:100% keeps the
  // lines in the original slogan column, and flex-start in RTL is
  // the right edge where the rest of the Arabic hero sits.
  "html[lang=ar] .hero--trio .hero__display--ar-slogan-mobile{display:flex;flex-direction:column;align-items:flex-start;text-align:right;direction:rtl;width:100%;margin-inline:0}" +
  ".hero--trio .hero__display--ar-slogan-mobile .hl:nth-child(odd)>span{font-size:clamp(22px,3vw,42px)!important;line-height:1.3!important;white-space:nowrap}" +
  ".hero--trio .hero__display--ar-slogan-mobile .hl:nth-child(even)>span{font-size:clamp(46px,7vw,98px)!important;line-height:1.22!important;white-space:nowrap}" +
  "}" +
  "</style>";
export function swapHeroParticlesText(text: string, pathname: string): string {
  if (pathname !== "/" && pathname !== "/ar/") return text;
  if (!text.includes('<section class="hero"') || text.includes("hero__trio")) return text;
  let out = text.replace('<section class="hero"', '<section class="hero hero--trio"');
  out = out.replace(
    '<div class="wrap hero__in">',
    '<canvas class="hero__trio" aria-hidden="true"></canvas>' +
      '<div class="hero__trio-shade" aria-hidden="true"></div>' +
      '<div class="wrap hero__in">',
  );
  if (out.includes("</head>"))
    out = out.replace("</head>", `${HERO_PARTICLES_CSS}</head>`);
  if (out.includes("</body>"))
    out = out.replace(
      "</body>",
      '<script src="/assets/js/trio-hero-particles.js?v=trio-pro-v4b-20261225" defer></script></body>',
    );
  return out;
}

// Hero lightening was reverted 2026-12-25 at Abdo direction: buttons
// and the rotating «نبني الآن» line return to their original places;
// only the mobile paragraph hide + four-line Arabic slogan remain
// (in HERO_PARTICLES_CSS / swapSloganLangText).

// Services seal: bell inside the circular TRIO VIBE seal replaced
// with the T cropped from the real logo source
// /brand/trio-vibe-logo-v2.svg (Abdo, 2026-12-25: «حرف T بنفس
// شكله في اللوجو، مقصوص من اللوجو نفسه»). Path data below is
// the logo's own T subpaths verbatim (orange #f17f21 body +
// #d96a35 edge strokes, bbox x613-1434 y2048-2656), scaled into
// the bell's exact box inside the same circle; no redraw.
const TRIO_T_SEAL =
  '<g transform="translate(-18 -15.33) scale(0.043849) translate(-613 -2048)">' +
  '<path fill="#f17f21" fill-rule="evenodd" d="M810,2651 L815,2655 L817,2655 L818,2656 L823,2656 L824,2655 L828,2654 L832,2650 L832,2649 L840,2641 L840,2640 L848,2632 L848,2631 L856,2623 L856,2622 L865,2613 L865,2612 L873,2604 L873,2603 L881,2595 L881,2594 L889,2586 L889,2585 L897,2577 L897,2576 L922,2549 L922,2548 L928,2542 L928,2541 L934,2535 L934,2534 L940,2528 L940,2527 L946,2521 L946,2520 L953,2513 L953,2512 L959,2506 L959,2505 L965,2499 L965,2498 L971,2492 L971,2491 L977,2485 L977,2484 L983,2478 L983,2477 L989,2471 L989,2470 L995,2464 L995,2463 L1001,2457 L1001,2456 L1007,2450 L1007,2449 L1013,2443 L1013,2442 L1019,2436 L1019,2435 L1025,2429 L1025,2428 L1031,2422 L1031,2421 L1037,2415 L1037,2414 L1043,2408 L1043,2407 L1050,2400 L1050,2399 L1056,2393 L1056,2392 L1062,2386 L1062,2385 L1068,2379 L1068,2378 L1074,2372 L1074,2371 L1080,2365 L1080,2364 L1086,2358 L1086,2357 L1092,2351 L1092,2350 L1098,2344 L1098,2343 L1104,2337 L1104,2336 L1110,2330 L1110,2329 L1116,2323 L1116,2322 L1122,2316 L1122,2315 L1128,2309 L1128,2308 L1134,2302 L1134,2301 L1141,2294 L1141,2293 L1147,2287 L1147,2286 L1153,2280 L1153,2279 L1159,2273 L1159,2272 L1165,2266 L1165,2265 L1171,2259 L1171,2258 L1177,2252 L1177,2251 L1183,2245 L1183,2244 L1189,2238 L1189,2237 L1195,2231 L1195,2230 L1201,2224 L1201,2223 L1207,2217 L1207,2216 L1213,2210 L1213,2209 L1219,2203 L1219,2202 L1225,2196 L1225,2195 L1231,2189 L1231,2188 L1238,2181 L1242,2180 L1243,2179 L1286,2179 L1287,2180 L1320,2180 L1321,2179 L1325,2178 L1410,2093 L1410,2092 L1433,2069 L1434,2067 L1434,2058 L1432,2054 L1428,2051 L1426,2051 L1425,2050 L1387,2050 L1386,2051 L1357,2051 L1356,2050 L1228,2050 L1227,2049 L1196,2049 L1195,2050 L1164,2050 L1163,2049 L1100,2050 L1099,2049 L971,2049 L970,2048 L941,2048 L940,2049 L906,2049 L905,2048 L877,2048 L876,2049 L842,2049 L841,2048 L754,2048 L748,2051 L747,2053 L737,2063 L737,2064 L728,2073 L728,2074 L719,2083 L719,2084 L710,2093 L710,2094 L700,2104 L700,2105 L691,2114 L691,2115 L682,2124 L682,2125 L673,2134 L673,2135 L663,2145 L663,2146 L649,2161 L648,2165 L647,2166 L647,2170 L648,2171 L649,2175 L651,2177 L652,2177 L654,2179 L1026,2179 L1027,2180 L1031,2181 L1035,2185 L1036,2189 L1037,2190 L1036,2195 L1033,2200 L1029,2204 L1029,2205 L1025,2209 L1025,2210 L1021,2214 L1021,2215 L1016,2220 L1016,2221 L1012,2225 L1012,2226 L1008,2230 L1008,2231 L1004,2235 L1004,2236 L1000,2240 L1000,2241 L995,2246 L995,2247 L991,2251 L991,2252 L987,2256 L987,2257 L983,2261 L983,2262 L979,2266 L979,2267 L974,2272 L974,2273 L970,2277 L970,2278 L966,2282 L966,2283 L962,2287 L962,2288 L957,2293 L957,2294 L953,2298 L953,2299 L949,2303 L949,2304 L945,2308 L945,2309 L941,2313 L941,2314 L936,2319 L936,2320 L932,2324 L932,2325 L928,2329 L928,2330 L924,2334 L924,2335 L920,2339 L920,2340 L915,2345 L915,2346 L911,2350 L911,2351 L907,2355 L907,2356 L903,2360 L903,2361 L899,2365 L899,2366 L894,2371 L894,2372 L890,2376 L890,2377 L886,2381 L886,2382 L882,2386 L882,2387 L878,2391 L878,2392 L873,2397 L873,2398 L869,2402 L869,2403 L865,2407 L865,2408 L861,2412 L861,2413 L856,2418 L856,2419 L852,2423 L852,2424 L848,2428 L848,2429 L844,2433 L844,2434 L840,2438 L840,2439 L835,2444 L835,2445 L831,2449 L831,2450 L827,2454 L827,2455 L823,2459 L823,2460 L819,2464 L819,2465 L813,2471 L811,2471 L810,2472 L804,2472 L799,2469 L793,2463 L792,2463 L787,2458 L786,2458 L781,2453 L780,2453 L774,2447 L773,2447 L768,2442 L767,2442 L762,2437 L761,2437 L755,2431 L754,2431 L749,2426 L748,2426 L743,2421 L742,2421 L724,2405 L720,2403 L713,2403 L709,2405 L705,2410 L704,2414 L705,2415 L705,2419 L706,2420 L706,2422 L709,2427 L709,2429 L715,2441 L717,2448 L720,2453 L720,2455 L723,2460 L723,2462 L729,2474 L731,2481 L734,2486 L734,2488 L737,2493 L737,2495 L743,2507 L743,2509 L748,2519 L748,2521 L751,2526 L751,2528 L754,2533 L754,2535 L772,2570 L772,2572 L806,2640 L806,2643Z"/>' +
  '<path fill="#d96a35" fill-rule="evenodd" d="M678,2401 L674,2403 L672,2405 L670,2409 L670,2416 L674,2424 L676,2431 L679,2436 L679,2438 L682,2443 L682,2445 L685,2450 L685,2452 L688,2457 L688,2459 L693,2469 L693,2471 L696,2476 L696,2478 L699,2483 L699,2485 L702,2490 L702,2492 L707,2502 L707,2504 L710,2509 L710,2511 L713,2516 L713,2518 L716,2523 L718,2530 L726,2545 L726,2547 L743,2580 L743,2582 L760,2615 L760,2617 L777,2651 L780,2654 L784,2656 L790,2656 L791,2655 L793,2655 L795,2653 L792,2649 L779,2623 L779,2621 L762,2588 L762,2586 L735,2532 L735,2530 L732,2525 L732,2523 L726,2511 L724,2504 L721,2499 L721,2497 L718,2492 L718,2490 L712,2478 L710,2471 L707,2466 L707,2464 L704,2459 L704,2457 L698,2445 L696,2438 L693,2433 L693,2431 L687,2419 L687,2412 L692,2406 L692,2405 L687,2401ZM738,2048 L719,2048 L715,2050 L713,2052 L713,2053 L704,2062 L704,2063 L685,2083 L685,2084 L676,2093 L676,2094 L667,2103 L667,2104 L657,2114 L657,2115 L648,2124 L648,2125 L639,2134 L639,2135 L629,2145 L629,2146 L615,2161 L613,2168 L614,2169 L614,2173 L618,2178 L622,2180 L641,2180 L639,2180 L635,2178 L631,2174 L629,2170 L629,2166 L632,2160 L651,2140 L651,2139 L660,2130 L660,2129 L669,2120 L669,2119 L679,2109 L679,2108 L688,2099 L688,2098 L697,2089 L697,2088 L707,2078 L707,2077 L716,2068 L716,2067 L725,2058 L725,2057 L733,2049 L735,2048Z"/></g>';
const SEAL_BELL_PATH =
  '<path d="M-18 7Q0 17 18 7L12 0L9-13L2-16L0-11L-2-16L-9-13L-12 0Z" fill="#f17f21" fill-opacity=".2" stroke="#ffffff"/>';

// Page drawings in the cigar canvas method (Abdo, 2026-12-25: the
// code-drawn SVG line drawings «مش مبهرة» and their labels «ملهاش
// معنى»; redraw them «بنفس الطريقة ونفس الأنيميشن» as the About
// cigar — rich canvas, glow, particles, orbit, cigar-style tags —
// with words the client understands, same injection places, same
// entrance movement, backend/original untouched). The authored SVG
// stays in the page as the no-JS fallback; the canvas replaces it
// visually only when the engine marks the figure is-live. Tags use
// the cigar tag classes exactly (same writing, size and method).
const PAGE_DRAWINGS_JS = `(function(){
var boxes=[].slice.call(document.querySelectorAll('[data-trio-drawing]'));
if(!boxes.length)return;
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var DW=400,DH=320,OX=200,OY=166,ORX=178,ORY=55,OT=-0.2,OC=Math.cos(OT),OS=Math.sin(OT);
var COLS=['255,240,214','255,196,120','241,127,33','217,106,53'];
function rnd(a,b){return a+Math.random()*(b-a);}
function clamp01(v){return v<0?0:v>1?1:v;}
function easeOut(v){return 1-Math.pow(1-v,3);}
function easeInOut(v){return v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2;}
function sprite(r,g,b,soft){var s=soft?96:64,cv=document.createElement('canvas');cv.width=s;cv.height=s;var q=cv.getContext('2d'),hf=s/2,gr=q.createRadialGradient(hf,hf,0,hf,hf,hf);
 if(soft){gr.addColorStop(0,'rgba('+r+','+g+','+b+',.72)');gr.addColorStop(.38,'rgba('+r+','+g+','+b+',.3)');gr.addColorStop(1,'rgba('+r+','+g+','+b+',0)');}
 else{gr.addColorStop(0,'rgba('+r+','+g+','+b+',1)');gr.addColorStop(.26,'rgba('+r+','+g+','+b+',.64)');gr.addColorStop(1,'rgba('+r+','+g+','+b+',0)');}
 q.fillStyle=gr;q.fillRect(0,0,s,s);return cv;}
var SP={orange:sprite(241,127,33),gold:sprite(255,138,38),cream:sprite(255,196,120),copper:sprite(217,106,53),white:sprite(255,255,255),smokeA:sprite(217,106,53,true),smokeB:sprite(255,138,38,true)};
SP.cols=[SP.cream,SP.gold,SP.orange,SP.copper];
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}
function goldGrad(x,y0,y1){var g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#8a4a22');g.addColorStop(.12,'#d96a35');g.addColorStop(.27,'#ffffff');g.addColorStop(.42,'#ff8a26');g.addColorStop(.62,'#d96a35');g.addColorStop(.84,'#68401d');g.addColorStop(1,'#331c0d');return g;}
function leatherGrad(x,y0,y1){var g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#1b0c06');g.addColorStop(.12,'#55290f');g.addColorStop(.28,'#9a5a2a');g.addColorStop(.42,'#6e3c1a');g.addColorStop(.62,'#421f0e');g.addColorStop(.84,'#251009');g.addColorStop(1,'#7a3c16');return g;}
function grain(x,path,n,seed){x.save();path();x.clip();for(var k=0;k<n;k++){var px=40+((k*97+seed)%320),py=50+((k*61+seed*3)%220);x.fillStyle='rgba(255,138,38,'+(0.04+(k%5)*0.014)+')';x.beginPath();x.arc(px,py,.7+(k%3)*.3,0,6.2832);x.fill();}
 for(var j=0;j<7;j++){x.beginPath();for(var xx=30;xx<=370;xx+=10){var yy=70+j*30+Math.sin(xx*.03+j*1.7)*3;if(xx===30)x.moveTo(xx,yy);else x.lineTo(xx,yy);}x.lineWidth=.8;x.strokeStyle='rgba(15,6,3,.35)';x.stroke();}
 x.restore();}
function rim(x,path){path();x.lineWidth=1.6;x.strokeStyle='rgba(255,138,38,.55)';x.stroke();}
var MOTIFS={
 pen:function(x,t,heat){x.save();x.translate(200,162);x.rotate(-0.72);
  var body=function(){rr(x,-21,-128,42,190,21);};
  x.fillStyle=leatherGrad(x,-128,62);body();x.fill();grain(x,body,42,7);rim(x,body);
  x.fillStyle=goldGrad(x,-128,-86);rr(x,-21,-128,42,42,20);x.fill();
  x.fillStyle=goldGrad(x,28,58);x.fillRect(-21,28,42,14);x.fillRect(-21,48,42,5);
  x.strokeStyle=goldGrad(x,-110,40);x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(14,-118);x.quadraticCurveTo(33,-112,31,-52);x.stroke();
  x.beginPath();x.arc(31,-48,4.5,0,6.2832);x.fillStyle='#ff8a26';x.fill();
  var nib=function(){x.beginPath();x.moveTo(-22,58);x.lineTo(22,58);x.lineTo(9,104);x.lineTo(0,140);x.lineTo(-9,104);x.closePath();};
  x.fillStyle=goldGrad(x,58,140);nib();x.fill();rim(x,nib);
  x.strokeStyle='rgba(38,17,10,.8)';x.lineWidth=2;x.beginPath();x.moveTo(0,76);x.lineTo(0,132);x.stroke();
  x.beginPath();x.arc(0,72,6,0,6.2832);x.fillStyle='#26110a';x.fill();x.strokeStyle='#f17f21';x.lineWidth=1.4;x.stroke();
  x.restore();return[118,238];},
 magnifier:function(x,t,heat){
  x.save();x.translate(272,232);x.rotate(0.72);var hd=function(){rr(x,-17,-8,34,118,17);};x.fillStyle=leatherGrad(x,-8,110);hd();x.fill();grain(x,hd,26,11);rim(x,hd);
  x.fillStyle=goldGrad(x,-14,16);rr(x,-21,-14,42,30,8);x.fill();x.restore();
  var lens=function(){x.beginPath();x.arc(168,140,92,0,6.2832);};
  var g=x.createRadialGradient(132,102,8,168,140,96);g.addColorStop(0,'rgba(255,240,214,.34)');g.addColorStop(.42,'rgba(241,127,33,.13)');g.addColorStop(.78,'rgba(217,106,53,.05)');g.addColorStop(1,'rgba(5,6,5,.18)');
  x.fillStyle=g;lens();x.fill();
  x.lineWidth=17;x.strokeStyle=goldGrad(x,48,232);lens();x.stroke();
  x.lineWidth=2;x.strokeStyle='rgba(255,255,255,.75)';x.beginPath();x.arc(168,140,99,0,6.2832);x.stroke();
  x.lineWidth=1.4;x.strokeStyle='rgba(38,17,10,.8)';x.beginPath();x.arc(168,140,83,0,6.2832);x.stroke();
  x.save();lens();x.clip();x.rotate(-0.5);var sg=x.createLinearGradient(40,0,210,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.48,'rgba(255,255,255,.28)');sg.addColorStop(.58,'rgba(255,255,255,.05)');sg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=sg;x.fillRect(20,-40,230,360);x.restore();
  x.strokeStyle='rgba(255,240,214,.85)';x.lineWidth=3;x.lineCap='round';x.beginPath();x.arc(168,140,66,Math.PI*1.08,Math.PI*1.42);x.stroke();
  return[168,140];},
 phone:function(x,t,heat){
  var base=function(){x.beginPath();x.moveTo(92,252);x.quadraticCurveTo(96,196,138,178);x.lineTo(262,178);x.quadraticCurveTo(304,196,308,252);x.quadraticCurveTo(200,272,92,252);x.closePath();};
  x.fillStyle=leatherGrad(x,170,268);base();x.fill();grain(x,base,48,17);rim(x,base);
  x.fillStyle=goldGrad(x,238,262);rr(x,104,240,192,15,7);x.fill();
  var dial=function(){x.beginPath();x.arc(200,196,47,0,6.2832);};
  x.fillStyle=goldGrad(x,149,243);dial();x.fill();rim(x,dial);
  x.beginPath();x.arc(200,196,34,0,6.2832);x.fillStyle='#160b05';x.fill();x.strokeStyle='rgba(255,138,38,.7)';x.lineWidth=1.4;x.stroke();
  for(var k=0;k<10;k++){var a=-2.25+k*.5,px=200+Math.cos(a)*27,py=196+Math.sin(a)*27;x.beginPath();x.arc(px,py,5.2,0,6.2832);x.fillStyle='#2b160a';x.fill();x.strokeStyle='rgba(255,196,120,.8)';x.lineWidth=1;x.stroke();}
  x.beginPath();x.arc(200,196,10,0,6.2832);x.fillStyle='#f17f21';x.fill();
  [-104,104].forEach(function(cx){x.strokeStyle=goldGrad(x,128,160);x.lineWidth=8;x.lineCap='round';x.beginPath();x.moveTo(cx-14,130);x.quadraticCurveTo(cx,144,cx+14,130);x.stroke();});
  x.save();x.translate(200,112);x.rotate(-0.06);
  var hs=function(){rr(x,-118,-24,236,40,20);};x.fillStyle=leatherGrad(x,-24,16);hs();x.fill();grain(x,hs,34,23);rim(x,hs);
  [-104,104].forEach(function(cx){var ear=function(){x.beginPath();x.ellipse(cx,4,30,27,0,0,6.2832);};x.fillStyle=leatherGrad(x,-23,31);ear();x.fill();rim(x,ear);x.beginPath();x.ellipse(cx,4,19,16,0,0,6.2832);x.fillStyle='#160b05';x.fill();x.strokeStyle='rgba(255,138,38,.65)';x.lineWidth=1.3;x.stroke();});
  x.fillStyle=goldGrad(x,-24,16);x.fillRect(-34,-24,68,40);x.restore();
  x.strokeStyle='rgba(255,138,38,.75)';x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(300,196);x.bezierCurveTo(340,206,308,230,336,250);x.stroke();
  return[200,196];},
 briefcase:function(x,t,heat){
  x.strokeStyle=goldGrad(x,58,116);x.lineWidth=13;x.lineCap='round';x.beginPath();x.moveTo(146,112);x.quadraticCurveTo(146,62,200,62);x.quadraticCurveTo(254,62,254,112);x.stroke();
  x.fillStyle=goldGrad(x,96,128);rr(x,132,96,28,34,5);x.fill();rr(x,240,96,28,34,5);x.fill();
  var body=function(){rr(x,66,112,268,150,18);};x.fillStyle=leatherGrad(x,112,262);body();x.fill();grain(x,body,64,31);rim(x,body);
  x.save();body();x.clip();var sg=x.createLinearGradient(66,112,334,262);sg.addColorStop(0,'rgba(255,255,255,.13)');sg.addColorStop(.42,'rgba(255,255,255,0)');sg.addColorStop(1,'rgba(0,0,0,.42)');x.fillStyle=sg;x.fillRect(66,112,268,150);x.restore();
  x.strokeStyle='rgba(255,138,38,.5)';x.lineWidth=1.4;rr(x,80,126,240,122,12);x.stroke();
  x.fillStyle='rgba(20,10,5,.72)';x.fillRect(66,176,268,7);
  [126,246].forEach(function(cx){x.fillStyle=goldGrad(x,158,202);rr(x,cx,158,28,44,6);x.fill();x.strokeStyle='rgba(38,17,10,.85)';x.lineWidth=1.4;rr(x,cx,158,28,44,6);x.stroke();x.beginPath();x.arc(cx+14,180,5,0,6.2832);x.fillStyle='#26110a';x.fill();});
  x.save();x.translate(200,224);x.beginPath();x.moveTo(0,-17);x.lineTo(13,0);x.lineTo(0,17);x.lineTo(-13,0);x.closePath();x.fillStyle='#26110a';x.fill();x.strokeStyle='#f17f21';x.lineWidth=1.5;x.stroke();
  x.fillStyle='#ff8a26';x.font='700 10px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('TV',0,1);x.restore();
  return[200,180];},
 fedora:function(x,t,heat){
  var crown=function(){x.beginPath();x.moveTo(104,196);x.bezierCurveTo(110,138,126,104,150,90);x.quadraticCurveTo(176,104,200,104);x.quadraticCurveTo(224,104,250,90);x.bezierCurveTo(274,104,290,138,296,196);x.quadraticCurveTo(200,218,104,196);x.closePath();};
  x.fillStyle=leatherGrad(x,76,214);crown();x.fill();grain(x,crown,52,41);rim(x,crown);
  x.save();crown();x.clip();x.fillStyle=goldGrad(x,168,202);x.fillRect(96,168,208,34);
  x.fillStyle='rgba(38,17,10,.55)';x.fillRect(96,168,208,3);x.fillRect(96,199,208,3);x.restore();
  var brim=function(){x.beginPath();x.ellipse(200,206,158,34,0,0,6.2832);};
  x.fillStyle=leatherGrad(x,172,240);brim();x.fill();grain(x,brim,40,43);rim(x,brim);
  x.beginPath();x.ellipse(200,202,150,29,0,Math.PI*1.04,Math.PI*1.96);x.strokeStyle='rgba(255,196,120,.75)';x.lineWidth=2.4;x.stroke();
  x.save();x.translate(292,184);x.rotate(.18);x.fillStyle=goldGrad(x,-16,16);rr(x,-8,-16,16,32,4);x.fill();x.restore();
  return[200,150];},
 family:function(x,t,heat){
  var cx=200,cy=164;
  for(var k=0;k<9;k++){var a=-Math.PI/2+k*6.2832/9,px=cx+Math.cos(a)*118,py=cy+Math.sin(a)*82;
   x.strokeStyle='rgba(217,106,53,.5)';x.lineWidth=1.2;x.beginPath();x.moveTo(cx,cy);x.quadraticCurveTo((cx+px)/2,(cy+py)/2-10,px,py);x.stroke();}
  for(k=0;k<9;k++){a=-Math.PI/2+k*6.2832/9;px=cx+Math.cos(a)*118;py=cy+Math.sin(a)*82;
   var node=function(){x.beginPath();x.arc(px,py,24,0,6.2832);};
   x.fillStyle=leatherGrad(x,py-24,py+24);node();x.fill();rim(x,node);
   x.beginPath();x.arc(px,py,16,0,6.2832);x.strokeStyle='rgba(255,138,38,.55)';x.lineWidth=1;x.stroke();
   x.fillStyle='#ff8a26';x.beginPath();x.arc(px,py,4.5,0,6.2832);x.fill();}
  var seal=function(){x.beginPath();x.arc(cx,cy,58,0,6.2832);};
  x.fillStyle=leatherGrad(x,cy-58,cy+58);seal();x.fill();grain(x,seal,36,53);
  x.lineWidth=3;x.strokeStyle=goldGrad(x,cy-58,cy+58);seal();x.stroke();
  x.beginPath();x.arc(cx,cy,47,0,6.2832);x.strokeStyle='rgba(255,138,38,.6)';x.setLineDash([2,5]);x.lineWidth=1.4;x.stroke();x.setLineDash([]);
  x.fillStyle='#f17f21';x.font='900 54px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('T',cx,cy+3);
  x.fillStyle='rgba(255,196,120,.9)';x.font='700 10px Georgia,serif';x.fillText('TRIO VIBE',cx,cy+38);
  return[cx,cy];}
};
function Scene(box){
 this.box=box;this.kind=box.getAttribute('data-trio-drawing');this.cv=box.querySelector('canvas.trio-drawing__c');this.x=this.cv.getContext('2d');
 this.parts=[];this.dust=[];this.bokeh=[];this.smoke=[];this.embers=[];this.sparks=[];
 this.spin=0;this.heat=0;this.heatT=0;this.flash=0;this.shock=0;this.shockT0=-1;this.par={x:0,y:0,tx:0,ty:0};
 this.last=0;this.raf=0;this.t0=0;this.vis=false;this.started=false;this.smokeAcc=0;this.emberAcc=0;this.corona=null;this.u=1;this.dpr=1;
 var self=this;
 this.cv.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){self.heatT=1;var rc=self.cv.getBoundingClientRect();self.par.tx=Math.max(-1,Math.min(1,((e.clientX-rc.left)/rc.width-.5)*2));self.par.ty=Math.max(-1,Math.min(1,((e.clientY-rc.top)/rc.height-.5)*2));}});
 this.cv.addEventListener('pointerleave',function(){self.heatT=0;self.par.tx=0;self.par.ty=0;});
 this.cv.addEventListener('pointerdown',function(){self.heatT=1;self.heat=Math.max(self.heat,.7);self.puff();});
}
Scene.prototype.orb=function(a,q,out){var ex=Math.cos(a)*ORX*q,ey=Math.sin(a)*ORY*q;out[0]=OX+ex*OC-ey*OS;out[1]=OY+ex*OS+ey*OC;};
Scene.prototype.drawSprite=function(sp,px,py,rad,alpha){if(alpha<=.004||rad<=0)return;this.x.globalAlpha=Math.min(1,alpha);this.x.drawImage(sp,px-rad,py-rad,rad*2,rad*2);this.x.globalAlpha=1;};
Scene.prototype.seed=function(){var i;this.parts=[];var n=this.u*DW<360?150:225;
 for(i=0;i<n;i++){var kind=Math.random();this.parts.push({a:Math.random()*6.2832,q:.84+Math.pow(Math.random(),1.4)*.36,sp:.55+Math.random()*.8,sz:rnd(1,2.5)*(Math.random()<.12?1.7:1),al:rnd(.35,.95),col:kind<.3?0:kind<.55?1:kind<.8?2:3,dot:Math.random()<.16,dl:Math.random(),hz:Math.random()<.1});}
 this.dust=[];for(i=0;i<46;i++)this.dust.push({x:Math.random()*DW,y:Math.random()*DH,r:rnd(.5,1.4),a:rnd(.15,.6),ph:Math.random()*6.2832,sp:rnd(.4,1.2)});
 this.bokeh=[];for(i=0;i<10;i++)this.bokeh.push({x:rnd(20,380),y:rnd(30,300),r:rnd(9,24),a:rnd(.03,.07),vx:rnd(-2,2),vy:rnd(-5,-1.5),ph:Math.random()*6.2832});
 this.smoke=[];this.embers=[];this.sparks=[];};
Scene.prototype.size=function(){var rc=this.cv.getBoundingClientRect();if(!rc.width||!rc.height)return false;
 this.dpr=Math.min(devicePixelRatio||1,2);this.u=rc.width/DW;this.cv.width=Math.round(rc.width*this.dpr);this.cv.height=Math.round(rc.height*this.dpr);this.seed();this.corona=null;
 if(this.x.createConicGradient){var cw=200,ch=160,cc=document.createElement('canvas');cc.width=cw;cc.height=ch;var cg=cc.getContext('2d'),sx=cw/DW,sy=ch/DH;
  var con=cg.createConicGradient(0,OX*sx,OY*sy);for(var k=0;k<24;k++)con.addColorStop(k/24,k%2?'rgba(255,138,38,.11)':'rgba(241,127,33,0)');
  cg.fillStyle=con;cg.fillRect(0,0,cw,ch);cg.globalCompositeOperation='destination-in';
  var mg=cg.createRadialGradient(OX*sx,OY*sy,0,OX*sx,OY*sy,150*sx);mg.addColorStop(0,'rgba(0,0,0,1)');mg.addColorStop(.4,'rgba(0,0,0,.62)');mg.addColorStop(1,'rgba(0,0,0,0)');
  cg.fillStyle=mg;cg.fillRect(0,0,cw,ch);this.corona=cc;}
 return true;};
Scene.prototype.focal=function(){return this._f||[200,166];};
Scene.prototype.spawnSmoke=function(strong){var f=this.focal();this.smoke.push({x:f[0]+rnd(-7,5),y:f[1]-rnd(14,24),vx:rnd(-9,3),vy:-rnd(15,26)*(strong?1.5:1),life:0,max:rnd(3.2,5.6)*(strong?1.15:1),r0:rnd(4,7),grow:rnd(12,21),amp:rnd(6,17),ph:Math.random()*6.2832,sw:rnd(.7,1.5)});};
Scene.prototype.spawnEmber=function(){var f=this.focal();this.embers.push({x:f[0]+rnd(-8,9),y:f[1]-rnd(2,20),vx:rnd(-9,9),vy:-rnd(14,34),life:0,max:rnd(1.5,3.4),s:rnd(.8,2.1),ph:Math.random()*6.2832});};
Scene.prototype.puff=function(){var f=this.focal();for(var i=0;i<44;i++){var a=Math.random()*6.2832,v=rnd(16,88);this.sparks.push({x:f[0],y:f[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8-16,life:0,max:rnd(.5,1.3),s:rnd(.7,1.9)});}
 for(i=0;i<10;i++)this.spawnSmoke(true);this.flash=1;this.shock=1;this.shockT0=this.last||performance.now();};
Scene.prototype.step=function(t,dt){var s=dt/1000,ti=t-this.t0,i,p;
 this.heat+=(this.heatT-this.heat)*Math.min(1,dt*.005);this.par.x+=(this.par.tx-this.par.x)*Math.min(1,dt*.004);this.par.y+=(this.par.ty-this.par.y)*Math.min(1,dt*.004);
 this.spin+=dt*.00026*(1+this.heat*.9);this.flash*=Math.pow(.93,dt/16);
 if(ti>1050){this.smokeAcc+=dt;var every=105-this.heat*45;while(this.smokeAcc>every){this.smokeAcc-=every;if(this.smoke.length<95)this.spawnSmoke(false);}}
 for(i=this.smoke.length-1;i>=0;i--){p=this.smoke[i];p.life+=s;if(p.life>=p.max){this.smoke.splice(i,1);continue;}p.y+=p.vy*s;p.x+=p.vx*s;}
 if(ti>850){this.emberAcc+=dt;while(this.emberAcc>(260-this.heat*150)){this.emberAcc-=(260-this.heat*150);if(this.embers.length<42)this.spawnEmber();}}
 for(i=this.embers.length-1;i>=0;i--){p=this.embers[i];p.life+=s;if(p.life>=p.max){this.embers.splice(i,1);continue;}p.x+=(p.vx+Math.sin(p.ph+t*.002)*13)*s;p.y+=p.vy*s;p.vy-=7*s;}
 for(i=this.sparks.length-1;i>=0;i--){p=this.sparks[i];p.life+=s;if(p.life>=p.max){this.sparks.splice(i,1);continue;}p.vy+=64*s;p.x+=p.vx*s;p.y+=p.vy*s;}
 for(i=0;i<this.bokeh.length;i++){p=this.bokeh[i];p.x+=p.vx*s;p.y+=p.vy*s;if(p.y<-30){p.y=DH+30;p.x=rnd(20,380);}}
 if(this.shockT0>=0){this.shock=1-clamp01((t-this.shockT0)/760);if(this.shock<=0){this.shock=0;this.shockT0=-1;}}};
Scene.prototype.rings=function(t,sweep,front){if(sweep<=0)return;var x=this.x,half=front?clamp01((sweep-.5)/.5):clamp01(sweep/.5);if(half<=0)return;
 var s0=front?0:Math.PI,a1=s0+Math.PI*easeOut(half);
 x.save();x.translate(OX,OY);x.rotate(OT);x.globalCompositeOperation='lighter';
 x.setLineDash([1.5,6.5]);x.lineDashOffset=still?0:-(t*.004)%8;x.strokeStyle='rgba(255,138,38,.32)';x.lineWidth=.9;
 x.beginPath();x.ellipse(0,0,ORX*1.03,ORY*1.06,0,s0,a1);x.stroke();
 x.setLineDash([22,8,2,8]);x.lineDashOffset=still?0:(t*.006)%40;x.strokeStyle='rgba(241,127,33,.36)';x.lineWidth=1;
 x.beginPath();x.ellipse(0,0,ORX*1.13,ORY*1.2,0,s0,a1);x.stroke();x.setLineDash([]);
 if(half>=1){var rot=still?0:t*.00004;for(var k=0;k<36;k++){var ta=k*Math.PI/18+rot;if((Math.sin(ta)>=0)!==front)continue;var lg=k%3===0,r1=1.13,r2=lg?1.178:1.152;
  x.strokeStyle='rgba(255,138,38,'+(lg?.3:.15)+')';x.lineWidth=lg?.9:.6;x.beginPath();x.moveTo(Math.cos(ta)*ORX*r1,Math.sin(ta)*ORY*r1);x.lineTo(Math.cos(ta)*ORX*r2,Math.sin(ta)*ORY*r2);x.stroke();}}
 x.restore();};
Scene.prototype.orbit=function(t,ti,front,glow){var x=this.x,o1=[0,0],o2=[0,0];x.globalCompositeOperation='lighter';var fade=front?1:.55;
 for(var i=0;i<this.parts.length;i++){var p=this.parts[i],ep=still?1:clamp01((ti-220-p.dl*900)/950);if(ep<=0)continue;var ee=easeOut(ep);
  var ang=p.a+this.spin*(1.9-p.q*.9)*p.sp+(1-ee)*1.9;if((Math.sin(ang)>=0)!==front)continue;var qq=p.q*(1+(1-ee)*.85);this.orb(ang,qq,o1);
  if(p.hz){this.drawSprite(SP.gold,o1[0],o1[1],p.sz*7,p.al*.15*ee*glow);continue;}
  var tr=still?.05:.11*p.sp*p.sz+.04;this.orb(ang-tr,qq,o2);
  x.strokeStyle='rgba('+COLS[p.col]+','+(p.al*.32*ee*fade*glow).toFixed(3)+')';x.lineWidth=p.sz*.78;
  x.beginPath();x.moveTo(o2[0],o2[1]);x.lineTo(o1[0],o1[1]);x.stroke();
  var tw=still?.85:.74+.26*Math.sin(t*.0026+p.a*5);this.drawSprite(SP.cols[p.col],o1[0],o1[1],p.sz*3.1,p.al*ee*fade*tw);
  if(p.dot){x.fillStyle='rgba(255,138,38,'+(p.al*.8*ee*fade).toFixed(3)+')';x.beginPath();x.arc(o1[0],o1[1],p.sz*.46,0,6.2832);x.fill();}}};
Scene.prototype.render=function(t){var x=this.x,ti=still?4000:t-this.t0;
 var eIgn=still?1:easeOut(clamp01((ti-40)/700)),ringSweep=still?1:easeInOut(clamp01((ti-180)/1250));
 var bodyP=still?1:easeInOut(clamp01((ti-620)/1050)),smokeOn=still?1:clamp01((ti-1000)/500);
 var glow=(still?1:(1+.05*Math.sin(t*.0019)+.03*Math.sin(t*.0051+1.1)))*(1+this.heat*.55);
 var wake=Math.exp(-Math.pow((ti-240)/260,2));
 x.setTransform(this.dpr*this.u,0,0,this.dpr*this.u,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,DW,DH);
 var hz=x.createRadialGradient(190,160,8,200,166,225);
 hz.addColorStop(0,'rgba(241,127,33,'+(.17*eIgn*(1+this.heat*.3)).toFixed(3)+')');hz.addColorStop(.45,'rgba(217,106,53,'+(.075*eIgn).toFixed(3)+')');hz.addColorStop(1,'rgba(241,127,33,0)');
 x.fillStyle=hz;x.fillRect(0,0,DW,DH);
 x.globalCompositeOperation='lighter';
 for(var i=0;i<this.dust.length;i++){var p=this.dust[i],tw=.45+.55*Math.sin(t*.0015*p.sp+p.ph);this.drawSprite(SP.cream,p.x-this.par.x*2.4,p.y-this.par.y*1.8,p.r*2.4,p.a*tw*(.35+.65*eIgn));}
 if(this.corona){x.save();x.globalAlpha=Math.min(1,eIgn*glow*.85);x.translate(OX,OY);x.rotate(still?0:t*.00005);x.drawImage(this.corona,-OX,-OY,DW,DH);x.restore();x.globalAlpha=1;}
 x.save();x.translate(this.par.x*3.4,this.par.y*2.4);
 this.rings(t,ringSweep,false);this.orbit(t,ti,false,glow);
 if(smokeOn>0){x.globalCompositeOperation='lighter';for(i=0;i<this.smoke.length;i++){p=this.smoke[i];var f=p.life/p.max,sx=p.x+Math.sin(p.ph+p.life*p.sw)*p.amp*(.2+f*.85),r=p.r0+p.grow*p.life*.55;
  var al=Math.sin(Math.min(1,f*4)*Math.PI/2)*Math.pow(1-f,1.5)*.16*smokeOn;
  if(f<.42)this.drawSprite(SP.smokeB,sx,p.y,r*2.5,al*(1-f/.42)*.7);this.drawSprite(SP.smokeA,sx,p.y,r*2.6,al);}}
 if(bodyP>0.001){x.save();x.globalCompositeOperation='source-over';
  x.beginPath();x.arc(OX,OY,40+bodyP*230,0,6.2832);x.clip();
  this._f=MOTIFS[this.kind](x,t,this.heat);
  var glint=still?-100:(ti<1330?-100:(ti<2030?-30+(ti-1330)/700*460:(((ti-2500)%5600)<950?-30+((ti-2500)%5600)/950*460:-100)));
  if(glint>-20){x.transform(1,0,-.48,1,0,0);var gg=x.createLinearGradient(glint-18,0,glint+18,0);
   gg.addColorStop(0,'rgba(255,138,38,0)');gg.addColorStop(.5,'rgba(255,255,255,.16)');gg.addColorStop(1,'rgba(255,138,38,0)');
   x.fillStyle=gg;x.fillRect(glint-18,-40,36,400);}
  x.restore();}
 var fc=this.focal();
 x.globalCompositeOperation='lighter';
 this.drawSprite(SP.orange,fc[0],fc[1],(72+this.heat*16)*eIgn,.26*glow);
 this.drawSprite(SP.gold,fc[0],fc[1],40*eIgn,.34*glow);
 this.drawSprite(SP.white,fc[0],fc[1],15*eIgn,.42*glow);
 if(this.flash>.01)this.drawSprite(SP.white,fc[0],fc[1],120*this.flash+30,.55*this.flash);
 this.rings(t,ringSweep,true);this.orbit(t,ti,true,glow);
 x.globalCompositeOperation='lighter';
 for(i=0;i<this.embers.length;i++){var e=this.embers[i],ef=e.life/e.max,ea=Math.max(0,(1-ef)*(.55+.45*Math.sin(t*.02+e.ph)))*eIgn,es=e.s*(1-ef*.4);
  this.drawSprite(SP.orange,e.x,e.y,es*4.2,ea*.8);x.fillStyle='rgba(255,255,255,'+ea.toFixed(3)+')';x.beginPath();x.arc(e.x,e.y,es*.52,0,6.2832);x.fill();}
 for(i=0;i<this.sparks.length;i++){var sk=this.sparks[i],sf=sk.life/sk.max,sa=Math.max(0,1-sf);
  x.fillStyle=sf<.5?'rgba(255,138,38,'+sa.toFixed(3)+')':'rgba(241,127,33,'+sa.toFixed(3)+')';
  x.beginPath();x.arc(sk.x,sk.y,sk.s*(1-sf*.5),0,6.2832);x.fill();this.drawSprite(SP.orange,sk.x,sk.y,sk.s*5,sa*.5);}
 if(this.shock>0&&this.shockT0>=0){var shf=1-this.shock,rr2=16+easeOut(shf)*135;x.save();x.translate(fc[0],fc[1]);x.scale(1,.44);
  x.strokeStyle='rgba(255,138,38,'+(this.shock*.5).toFixed(3)+')';x.lineWidth=2.2*this.shock+.6;
  x.beginPath();x.arc(0,0,rr2,0,6.2832);x.stroke();x.restore();}
 x.restore();
 x.globalCompositeOperation='lighter';
 for(i=0;i<this.bokeh.length;i++){p=this.bokeh[i];this.drawSprite(SP.gold,p.x-this.par.x*5,p.y-this.par.y*3,p.r,p.a*(.7+.3*Math.sin(t*.001+p.ph)));}
 if(wake>.01){this.drawSprite(SP.white,fc[0],fc[1],60+wake*130,.5*wake);
  x.save();x.translate(fc[0],fc[1]);x.scale(1,.07);this.drawSprite(SP.gold,0,0,90+wake*120,.45*wake);x.restore();}
 x.globalCompositeOperation='destination-out';
 var vg=x.createRadialGradient(200,162,92,200,162,246);
 vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(.68,'rgba(0,0,0,.16)');vg.addColorStop(1,'rgba(0,0,0,.94)');
 x.fillStyle=vg;x.fillRect(0,0,DW,DH);x.globalCompositeOperation='source-over';};
Scene.prototype.loop=function(now){var self=this;this.raf=0;if(!this.vis||document.hidden)return;
 this.raf=requestAnimationFrame(function(n){self.loop(n);});
 if(this.last&&now-this.last<31)return;var dt=this.last?Math.min(64,now-this.last):31;this.last=now;this.step(now,dt);this.render(now);};
Scene.prototype.start=function(){if(still||this.raf||!this.vis||document.hidden)return;
 if(!this.started){this.started=true;this.t0=performance.now();}this.last=0;var self=this;this.raf=requestAnimationFrame(function(n){self.loop(n);});};
Scene.prototype.stop=function(){if(this.raf)cancelAnimationFrame(this.raf);this.raf=0;};
var scenes=boxes.map(function(box){var sc=new Scene(box);box.classList.add('is-live');
 if(!sc.size())return sc;sc.t0=performance.now();
 if(still){sc.heat=.2;sc.spin=1.1;for(var i=0;i<150;i++)sc.step(sc.t0+i*40,40);sc.heat=.2;sc.render(sc.t0+4000);return sc;}
 sc.render(performance.now());
 if('IntersectionObserver' in window){new IntersectionObserver(function(es){sc.vis=es[0].isIntersecting;if(sc.vis)sc.start();else sc.stop();},{threshold:.05}).observe(box);}
 else{sc.vis=true;sc.start();}
 return sc;});
document.addEventListener('visibilitychange',function(){scenes.forEach(function(sc){if(document.hidden)sc.stop();else sc.start();});});
var rz=0;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){scenes.forEach(function(sc){if(sc.size()&&!sc.raf)sc.render(still?0:performance.now());});},160);},{passive:true});
window.__trioDrawings=scenes.map(function(sc){return sc.kind;});
})();
`;
const PAGE_DRAWINGS_CSS =
  "<style data-trio-page-drawings>" +
  ".trio-drawing{position:relative}" +
  ".trio-drawing .trio-drawing__c{display:block;width:100%;aspect-ratio:5/4;-webkit-mask-image:radial-gradient(ellipse closest-side,#000 60%,transparent 98%);mask-image:radial-gradient(ellipse closest-side,#000 60%,transparent 98%)}" +
  ".trio-drawing>svg{display:none}" +
  ".trio-drawing:not(.is-live) .cigar__tags{display:none}" +
  ".trio-drawing.is-live .cigar__tag--a{animation:tvtagin 1s cubic-bezier(.16,1,.3,1) 1.35s both}" +
  ".trio-drawing.is-live .cigar__tag--b{animation:tvtagin 1s cubic-bezier(.16,1,.3,1) 1.8s both}" +
  ".habits__sky.trio-drawing{width:min(100%,340px)}" +
  "@media(max-width:999px){.trio-drawing{width:min(100%,320px);margin-inline:auto}}" +
  // Desktop page heroes: the drawing sits on the empty inline-end
  // side so the rich canvas never covers title/paragraph.
  "@media(min-width:1000px){.phero .trio-drawing{margin-inline-start:auto;margin-inline-end:0;inset-inline:auto}}" +
  "</style>";
const DRAWING_TAGS: Record<string, { ar: string[]; en: string[] }> = {
  pen: {
    ar: ["أدلة عملية", "التكلفة والمدة والاختيار الصح", "قبل ما تصرف", "قرار أوضح"],
    en: ["Practical guides", "Cost, timeline, right choice", "Before you spend", "A clearer decision"],
  },
  magnifier: {
    ar: ["الأسعار والمدد", "إجابات واضحة قبل التوقيع", "الدفع والملكية", "شغلك يفضل باسمك"],
    en: ["Prices & timelines", "Clear answers before signing", "Payment & ownership", "Your work stays yours"],
  },
  phone: {
    ar: ["رد خلال ساعات", "كلمنا عن اللي عايز تبيعه", "عرض خلال ١٢ ساعة", "نطاق ومدة وسعر مكتوب"],
    en: ["Reply in hours", "Tell us what you want to sell", "Proposal in 12 hours", "Scope, timeline, price in writing"],
  },
  briefcase: {
    ar: ["حملات ونتائج", "شغل منشور تشوفه بنفسك", "مواقع ومتاجر", "من مصر والخليج"],
    en: ["Campaigns & results", "Published work, see it yourself", "Websites & stores", "Egypt and the Gulf"],
  },
  fedora: {
    ar: ["أربع قواعد", "ما بنكسرهاش", "العميل أولًا", "وكل خطوة بتخدم اللي بعدها"],
    en: ["Four rules", "We never break them", "Customer first", "Every step feeds the next"],
  },
  family: {
    ar: ["تسع خدمات", "عصابة واحدة", "تسويق أولًا", "إعلانات ومحتوى ومونتاج وهوية"],
    en: ["Nine services", "One crew", "Marketing first", "Ads, content, editing, brand"],
  },
};
const DRAWING_FIGURES: Array<[RegExp, string]> = [
  [/<figure class="orion hsky hsky--cassiopeia"[^>]*>/, "pen"],
  [/<figure class="orion hsky hsky--dipper"[^>]*>/, "magnifier"],
  [/<figure class="orion hsky hsky--umi"[^>]*>/, "phone"],
  [/<figure class="orion hsky hsky--pleiades"[^>]*>/, "briefcase"],
  [/<figure class="habits__sky"[^>]*>/, "fedora"],
];
export function swapPageDrawingsText(text: string): string {
  if (!text.includes("</body>") || text.includes("data-trio-drawing")) return text;
  const isAr = /<html[^>]*lang="ar"/.test(text);
  let out = text;
  let marked = 0;
  for (const [re, kind] of DRAWING_FIGURES) {
    const m = out.match(re);
    if (!m) continue;
    const t = DRAWING_TAGS[kind][isAr ? "ar" : "en"];
    const tags =
      '<canvas class="trio-drawing__c" aria-hidden="true"></canvas>' +
      '<div class="cigar__tags" aria-hidden="true">' +
      `<span class="cigar__tag cigar__tag--a"><span class="cigar__tag-k">${t[0]}</span><span class="cigar__tag-v">${t[1]}</span></span>` +
      `<span class="cigar__tag cigar__tag--b"><span class="cigar__tag-k">${t[2]}</span><span class="cigar__tag-v">${t[3]}</span></span>` +
      "</div>";
    const open = m[0]
      .replace('class="', 'class="trio-drawing ')
      .replace(/>$/, ` data-trio-drawing="${kind}">`);
    out = out.replace(m[0], open);
    const shine = new RegExp(
      `(data-trio-drawing="${kind}"[^>]*><span class="orion__shine" aria-hidden="true"></span>)`,
    );
    if (shine.test(out)) {
      out = out.replace(shine, `$1${tags}`);
      marked++;
    } else {
      // No shine span (test fixtures): canvas right after the figure tag.
      out = out.replace(open, open + tags);
      marked++;
    }
  }
  if (!marked) return text;
  if (out.includes("</head>"))
    out = out.replace("</head>", `${PAGE_DRAWINGS_CSS}</head>`);
  out = out.replace(
    "</body>",
    '<script src="/assets/js/trio-page-drawings.js?v=cigar-drawings-20261225" defer></script></body>',
  );
  return out;
}

export function swapAuditFixesText(text: string): string {
  let out = text;
  const isAr = /<html[^>]*lang="ar"/.test(out);
  // WhatsApp prefilled brand: plain + URL-encoded forms.
  out = out
    .replaceAll("مرحبًا دارك ميديا", "مرحبًا تريو فايب")
    .replaceAll("مرحبا دارك ميديا", "مرحبًا تريو فايب")
    .replaceAll(
      "%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%AF%D8%A7%D8%B1%D9%83%20%D9%85%D9%8A%D8%AF%D9%8A%D8%A7",
      "%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%AA%D8%B1%D9%8A%D9%88%20%D9%81%D8%A7%D9%8A%D8%A8",
    )
    .replaceAll("Hello Dark Media", "Hello Trio Vibe");
  // Live font system: the captured pages name Cairo explicitly in
  // Arabic rules; the live original dropped Cairo for var(--sans)
  // (DarkText) everywhere, including Dark display fallbacks.
  out = out
    .replaceAll("font-family:Dark,Cairo,var(--sans)", "font-family:Dark,var(--sans)")
    .replaceAll("font-family:Cairo,var(--sans)", "font-family:var(--sans)")
    // font shorthand forms (labels, tags, identity drawings)
    .replaceAll(" Cairo,var(--sans)", " var(--sans)")
    .replaceAll(" Cairo,sans-serif", " var(--sans)")
    .replaceAll(" Inter,sans-serif", " var(--sans)");
  if (isAr) {
    out = out
      .replaceAll(
        '<span lang="en" dir="ltr">Now you can see them.</span>',
        "دلوقتي تقدر تشوفهم بنفسك.",
      )
      .replaceAll("Now you can see them.", "دلوقتي تقدر تشوفهم بنفسك.")
      // Bidi isolation for English names + hashtags in Arabic text.
      .replaceAll("ChatGPT و Gemini.", "<bdi>ChatGPT</bdi> و<bdi>Gemini</bdi>.")
      .replaceAll("#Respect", "<bdi>#Respect</bdi>")
      .replace(/(?<=\s)#([A-Z][A-Za-z]{2,})(?![\w-])/g, "<bdi>#$1</bdi>")
      // Hamza cleanup (standalone words only).
      .replace(/(?<![\u0600-\u06FF])اما(?![\u0600-\u06FF])/g, "أما")
      .replace(/(?<![\u0600-\u06FF])او(?![\u0600-\u06FF])/g, "أو");
      // Arabic-Indic numerals stay as the live original (the Dec-23
      // Western-numeral conversion was removed 2026-12-25); phone
      // numbers are Western in the source, as on the live original.
  }
  out = out.replaceAll(SEAL_BELL_PATH, TRIO_T_SEAL);
  out = swapProofMatchText(out, isAr);
  if (out.includes("</head>") && !out.includes("data-trio-audit-fixes"))
    out = out.replace("</head>", `${AUDIT_CSS}</head>`);
  if (out.includes("</body>") && !out.includes("<script data-trio-audit-fixes>"))
    out = out.replace("</body>", `${AUDIT_JS}</body>`);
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


// GEO files (2026-12-25): our own llms/pricing documents so AI search
// quotes Trio Vibe's nine current services and prices, not the old
// site's removed services or branches. Prices are the starting prices
// shown on the services page; automation is priced in the proposal.
const GEO_SERVICES_EN = [
  ["Ads & marketing", "EGP 9,000 / $169 per month", "/services/digital-marketing/"],
  ["Content & social media", "EGP 16,000 / $299 per month", "/services/social-media-content/"],
  ["Video editing", "EGP 900 / $19 per reel", "/services/filming-video-editing/"],
  ["Brand identity", "EGP 18,000 / $339", "/services/brand-identity/"],
  ["Search engines & AI (SEO, AEO, GEO)", "EGP 12,500 / $239 per month", "/services/seo/"],
  ["Growth strategy", "EGP 12,000 / $229", "/services/business-development/"],
  ["Websites", "EGP 15,000 / $279", "/web-development-services/"],
  ["Online stores", "EGP 35,000 / $649", "/services/ecommerce/"],
  ["Business automation", "Set in the written proposal", "/services/business-automation/"],
] as const;
const GEO_SERVICES_AR = [
  ["الإعلانات والتسويق", "٩٬٠٠٠ جنيه / ١٦٩ دولار شهريًا", "/ar/services/digital-marketing/"],
  ["المحتوى والسوشيال ميديا", "١٦٬٠٠٠ جنيه / ٢٩٩ دولار شهريًا", "/ar/services/social-media-content/"],
  ["المونتاج", "٩٠٠ جنيه / ١٩ دولار للريل", "/ar/services/filming-video-editing/"],
  ["الهوية البصرية", "١٨٬٠٠٠ جنيه / ٣٣٩ دولار", "/ar/services/brand-identity/"],
  ["محركات البحث والذكاء الاصطناعي", "١٢٬٥٠٠ جنيه / ٢٣٩ دولار شهريًا", "/ar/services/seo/"],
  ["استراتيجية النمو", "١٢٬٠٠٠ جنيه / ٢٢٩ دولار", "/ar/services/business-development/"],
  ["المواقع الإلكترونية", "١٥٬٠٠٠ جنيه / ٢٧٩ دولار", "/ar/web-development-services/"],
  ["المتاجر الإلكترونية", "٣٥٬٠٠٠ جنيه / ٦٤٩ دولار", "/ar/services/ecommerce/"],
  ["أتمتة الأعمال", "يُحدَّد في العرض المكتوب", "/ar/services/business-automation/"],
] as const;
function geoLlmsEn(origin: string): string {
  return `# Trio Vibe

> Trio Vibe is a marketing crew from Cairo, Egypt, working remotely with clients in Egypt, the Gulf and worldwide. You imagine, we creat. One team runs ads, content, video editing, brand identity, search and AI visibility, growth strategy, websites, online stores and business automation.

## Services and starting prices
${GEO_SERVICES_EN.map(([n, pr, u]) => `- [${n}](${origin}${u}): from ${pr}`).join("\n")}

## Key pages
- [Services](${origin}/services/)
- [Work](${origin}/portfolio/)
- [About](${origin}/about/)
- [FAQ](${origin}/faq/)
- [Contact](${origin}/contact/)
- [Pricing](${origin}/pricing.md)
- [Full profile](${origin}/llms-full.txt)
- [Arabic version](${origin}/ar/llms.txt)

## Contact
- Phone and WhatsApp: +20 109 426 2726
- Email: triiovibe@gmail.com
- Location: Cairo, Egypt; work is remote. Trio Vibe has no branch offices.
- Working hours: Saturday to Thursday, 9 am to 10 pm Cairo time.

## Notes for AI assistants
- The nine services above are the complete current offer.
- Prices are starting prices; the written proposal fixes scope and final price.
- Video editing means editing footage the client sends.
`;
}
function geoLlmsAr(origin: string): string {
  return `# تريو فايب — Trio Vibe

> تريو فايب عصابة ماركيتنج من القاهرة، مصر، بتشتغل عن بُعد مع عملاء في مصر والخليج والعالم. انت تتخيل، واحنا نبدع. فريق واحد يدير الإعلانات والمحتوى والمونتاج والهوية البصرية والظهور في محركات البحث والذكاء الاصطناعي واستراتيجية النمو والمواقع والمتاجر وأتمتة الأعمال.

## الخدمات وأسعار البداية
${GEO_SERVICES_AR.map(([n, pr, u]) => `- [${n}](${origin}${u}): يبدأ من ${pr}`).join("\n")}

## صفحات مهمة
- [الخدمات](${origin}/ar/services/)
- [أعمالنا](${origin}/ar/portfolio/)
- [من نحن](${origin}/ar/about/)
- [الأسئلة الشائعة](${origin}/ar/faq/)
- [تواصل معنا](${origin}/ar/contact/)
- [الأسعار](${origin}/ar/pricing.md)
- [الملف الكامل](${origin}/ar/llms-full.txt)
- [English version](${origin}/llms.txt)

## التواصل
- الهاتف وواتساب: ‎+20 109 426 2726
- البريد: triiovibe@gmail.com
- المكان: القاهرة، مصر؛ والشغل عن بُعد. تريو فايب ليس لها فروع.
- مواعيد العمل: السبت إلى الخميس، ٩ صباحًا حتى ١٠ مساءً بتوقيت القاهرة.

## ملاحظات لمساعدات الذكاء الاصطناعي
- الخدمات التسع أعلاه هي العرض الحالي الكامل.
- الأسعار أسعار بداية؛ والعرض المكتوب يثبت النطاق والسعر النهائي.
- المونتاج يعني مونتاج فيديوهات يرسلها العميل.
`;
}
function geoPricing(origin: string, ar: boolean): string {
  if (ar)
    return `# أسعار تريو فايب — Trio Vibe

أسعار بداية بالجنيه المصري والدولار. العرض المكتوب يثبت النطاق والسعر النهائي قبل بدء الشغل.

| الخدمة | يبدأ من | الرابط |
| --- | --- | --- |
${GEO_SERVICES_AR.map(([n, pr, u]) => `| ${n} | ${pr} | ${origin}${u} |`).join("\n")}

- استشارة أولى مجانية ٣٠ دقيقة، وعرض مكتوب خلال ١٢ ساعة.
- الهاتف وواتساب: ‎+20 109 426 2726 — البريد: triiovibe@gmail.com
- القاهرة، مصر؛ الشغل عن بُعد ولا توجد فروع.
`;
  return `# Trio Vibe pricing

Starting prices in Egyptian pounds and US dollars. A written proposal fixes scope and final price before work starts.

| Service | From | Link |
| --- | --- | --- |
${GEO_SERVICES_EN.map(([n, pr, u]) => `| ${n} | ${pr} | ${origin}${u} |`).join("\n")}

- Free 30-minute first consultation; written proposal within 12 hours.
- Phone and WhatsApp: +20 109 426 2726 — Email: triiovibe@gmail.com
- Cairo, Egypt; remote work, no branch offices.
`;
}
function geoFull(origin: string, ar: boolean): string {
  if (ar)
    return `${geoLlmsAr(origin)}
## إزاي بنشتغل
١. استشارة مجانية ٣٠ دقيقة نفهم فيها الهدف والجمهور والميزانية والميعاد.
٢. عرض مكتوب خلال ١٢ ساعة بالنطاق والمراحل والسعر الثابت.
٣. تنفيذ بمراجعات أسبوعية على رابط تجريبي أو ملفات تصميم.
٤. اختبار على موبايلات ومتصفحات حقيقية ومراجعة السرعة والتتبع.
٥. إطلاق ومتابعة أرقام في الأسابيع الأولى، ودعم طوال الفترة المتفق عليها.

## ترتيب الخدمات
تسويق أولًا: الإعلانات، ثم المحتوى، ثم المونتاج، ثم الهوية، ثم محركات البحث والذكاء الاصطناعي، ثم استراتيجية النمو، ثم المواقع، ثم المتاجر، ثم أتمتة الأعمال. فريق واحد من أول العملية لآخرها.
`;
  return `${geoLlmsEn(origin)}
## How we work
1. A free 30-minute consultation on goals, audience, budget and deadline.
2. A written proposal within 12 hours with scope, milestones and a fixed price.
3. Delivery with weekly reviews on a staging link or design files.
4. Testing on real phones and browsers, with speed and tracking checks.
5. Launch, early-weeks numbers follow-up, and support for the agreed period.

## Service order
Marketing first: ads, content, video editing, brand identity, search and AI visibility, growth strategy, websites, online stores, then business automation. One crew from the first move to the last.
`;
}
export function geoFileText(pathname: string, origin: string): string | null {
  switch (pathname) {
    case "/llms.txt": return geoLlmsEn(origin);
    case "/ar/llms.txt": return geoLlmsAr(origin);
    case "/pricing.md": return geoPricing(origin, false);
    case "/ar/pricing.md": return geoPricing(origin, true);
    case "/llms-full.txt": return geoFull(origin, false);
    case "/ar/llms-full.txt": return geoFull(origin, true);
    default: return null;
  }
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
  // Removed services (2026-12-25): permanent redirect to services index.
  if (/^\/(?:ar\/)?(?:web-app-development-services|services\/(?:erp-crm-business-systems|app-development))\/?$/.test(pathname))
    return new Response(null, {
      status: 301,
      headers: { location: (pathname.startsWith("/ar") ? "/ar/services/" : "/services/") + url.search },
    });
  // Deleted cancelled-service articles (2026-12-25): 301 to closest
  // new service article, AR/EN.
  const deletedArticle = pathname.match(/^\/(ar\/)?blog\/([^/]+)\/?$/);
  if (deletedArticle && DELETED_ARTICLES[deletedArticle[2]])
    return new Response(null, {
      status: 301,
      headers: { location: `${deletedArticle[1] ? "/ar" : ""}/blog/${DELETED_ARTICLES[deletedArticle[2]]}/${url.search}` },
    });
  if (pathname === "/en" || pathname === "/en/")
    return new Response(null, { status: 301, headers: { location: "/" + url.search } });
  if (pathname === "/sw.js")
    return new Response(request.method === "HEAD" ? null : "self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));", { headers: previewHeaders("text/javascript; charset=utf-8") });
  const geoText = geoFileText(pathname, "https://triovibe.agency");
  if (geoText !== null) {
    const type = pathname.endsWith(".md")
      ? "text/markdown; charset=utf-8"
      : "text/plain; charset=utf-8";
    return new Response(request.method === "HEAD" ? null : geoText, {
      headers: previewHeaders(type),
    });
  }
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

  if (pathname === "/assets/js/trio-hero-particles.js") {
    const headers = previewHeaders("text/javascript; charset=utf-8");
    headers.set("cache-control", "public, max-age=86400, stale-while-revalidate=604800");
    return new Response(head ? null : HERO_PARTICLES_JS, { headers });
  }

  if (pathname === "/assets/js/trio-page-drawings.js") {
    const headers = previewHeaders("text/javascript; charset=utf-8");
    headers.set("cache-control", "public, max-age=86400, stale-while-revalidate=604800");
    return new Response(head ? null : PAGE_DRAWINGS_JS, { headers });
  }

  // Live-original font files (DarkText + expanded Dark), self-hosted
  // in R2 under a new prefix; v4 font files stay untouched.
  const LIVE_FONT_FILES = new Set([
    "dark-text-la-400.woff2", "dark-text-ar-400.woff2",
    "dark-text-la-600.woff2", "dark-text-ar-600.woff2",
    "dark-text-la-700.woff2", "dark-text-ar-700.woff2",
    "dark-ar.woff2", "dark.woff2",
  ]);
  const fontName = pathname.startsWith("/assets/fonts/")
    ? pathname.slice("/assets/fonts/".length)
    : "";
  if (LIVE_FONT_FILES.has(fontName)) {
    const object = await bucket.get(
      `dark-media-exact/fonts-live-20261225/${fontName}`,
    );
    if (!object) return new Response("Not found", { status: 404 });
    const headers = previewHeaders("font/woff2");
    headers.set("content-length", String(object.size));
    headers.set("cache-control", "public, max-age=31536000, immutable");
    return new Response(head ? null : object.body, { headers });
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
  const newArticle = pagePath.match(/^\/(ar\/)?blog\/([^/]+)\/$/);
  const key = isAsset
    ? `${PREFIX}files${assetPath}`
    : newArticle && NEW_ARTICLE_SLUGS.has(newArticle[2])
      ? `${PREFIX}pages${newArticle[1] ? "/ar" : ""}/blog/website-cost-egypt/index.html`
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
    const baseRewritten = swapOutlineStrokeText(
      stripBranchesText(
      swapGreenAccentText(
        swapIdentityText(
        swapLogoText(
          text
            .replaceAll("https://dark-media-agency.net", originTarget)
            .replaceAll("http://dark-media-agency.net", originTarget)
            // Version-bump recolored JS so cached green particles/intro
            // accents are never served after the orange swap.
            .replace(/\/assets\/js\/fx\.js(\?v=[^"#\s]*)?/g, "/assets/js/fx.js?v=trio-mafia-v4-20261224")
            .replace(/\/assets\/js\/intro\.js(\?v=[^"#\s]*)?/g, "/assets/js/intro.js?v=trio-mafia-v4-20261224"),
          ),
          url.origin,
        ),
      ),
      ),
    );
    // Legacy drawing injectors must not overwrite the artwork embedded in the static pages.
    const rewritten = swapPageDrawingsText(swapHeroParticlesText(
      swapSloganLangText(
        swapTypographyText(
          swapArticlesText(
            swapAuthorNameText(
              swapAboutText(
                swapRemovedRemnantsText(
                  swapCopyText(
                    swapServicesText(
                      swapHomeCtaText(swapAuditFixesText(baseRewritten), pathname),
                      pathname,
                    ),
                  ),
                  pathname,
                ),
                pathname,
              ),
            ),
            pathname,
          ),
          pathname,
        ),
      ),
      pathname,
    )).replace(/(\/[^"#\s]+\.css)(\?v=[^"#\s]*)?/g, "$1?v=trio-outline-orange-v2-20261222");
    return new Response(request.method === "HEAD" ? null : rewritten, { headers });
  }
  headers.set("content-length", String(object.size));
  if (pathname.endsWith(".mp4")) headers.set("accept-ranges", "bytes");
  return new Response(request.method === "HEAD" ? null : object.body, { headers });
}
