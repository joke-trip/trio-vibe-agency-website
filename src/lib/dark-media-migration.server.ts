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
  // Hero measurements matched to the CURRENT live original (Abdo,
  // 2026-12-25: «صممه بنفس قياسات الموقع الاصلي» + «حجم الخط
  // وتنسيقه انجليزي وعربي مش نفس قياسات الاصلي؟؟؟»). The live
  // original shrank its hero after the Dec-22 capture (final rules:
  // small clamp(22px,3vw,42px), big clamp(46px,7vw,98px), display
  // margin clamp(20px,3vw,36px), h1 margin clamp(24px,3.4vw,40px),
  // trust margin 28px); our earlier 44/104 desktop + captured 30/64
  // mobile read bigger than the original at every width. English
  // keeps the 4 staggered lines at the live sizes. Arabic slogan
  // («شكل العربي مش كويس» as 4 fragments) becomes two whole phrases,
  // «انت تتخيل،» solid + «واحنا نبدع» outlined orange, sized so the
  // block height matches the live Arabic hero title (279px at 1440,
  // 138px at 390) with the original Arabic line-height 1.25.
  ".hero__display{margin-bottom:clamp(20px,3vw,36px)}" +
  ".hero__h1{margin-bottom:clamp(24px,3.4vw,40px)}" +
  ".hero__trust{margin-top:28px}" +
  ".hero__display .hl:nth-child(odd)>span{font-size:clamp(22px,3vw,42px)!important}" +
  ".hero__display .hl:nth-child(even)>span{font-size:clamp(46px,7vw,98px)!important}" +
  "html[lang=ar] .hero__display{align-items:flex-end;text-align:right}" +
  "html[lang=ar] .hero__display.hero__display--ar-slogan{align-items:flex-start;text-align:right}.hero__display--ar-slogan .hl:nth-child(1)>span{background:linear-gradient(180deg,#fff 18%,#a9b2ad 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}.hero__display--ar-slogan .hl:nth-child(2)>span{background:none;color:#050605;-webkit-text-fill-color:#050605;text-shadow:-2px 0 0 rgba(241,127,33,.92),2px 0 0 rgba(241,127,33,.92),0 -2px 0 rgba(241,127,33,.92),0 2px 0 rgba(241,127,33,.92),-1.4px -1.4px 0 rgba(241,127,33,.92),1.4px -1.4px 0 rgba(241,127,33,.92),-1.4px 1.4px 0 rgba(241,127,33,.92),1.4px 1.4px 0 rgba(241,127,33,.92)}" +
  ".hero__display.hero__display--ar-slogan .hl:nth-child(n)>span{font-size:clamp(52px,7.75vw,112px)!important;line-height:1.25!important;white-space:nowrap}" +
  // Page titles whose new copy is longer than the original's wrap to
  // extra lines / reach the family drawing at the original size
  // (106.56px at 1440, 40px at 390 — the size itself already matched
  // the live original). Fit classes scale only those titles so each
  // designed line stays one line, clear of the drawing, at the
  // original line widths: services ~90% (EN max line 838->~754 vs
  // live 750), About EN 76px/mobile 25.5px (5 wrapped lines -> 3, cigar clear),
  // About AR ~80% (941->~753 vs live max 744, cigar clear), contact
  // EN 92px/mobile 27px (4 wrapped lines -> 3). Work title copy is
  // unchanged and already identical to the live original — untouched.
  ".phero--lines .phero__t--fit-services{font-size:clamp(36px,6.66vw,96px)}" +
  "html[lang=en] .phero--lines .phero__t--fit-about{font-size:clamp(25.5px,5.3vw,76px)}" +
  "html[lang=ar] .phero--lines .phero__t--fit-about{font-size:clamp(32px,5.9vw,86px)}" +
  "html[lang=en] .phero--lines .phero__t--fit-contact{font-size:clamp(27px,6.4vw,92px)}" +
  "html[lang=ar] .cta-band__t--fit{font-size:clamp(26px,4vw,58px)}" +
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
  // Fourth About stat "٧٫٦ ضعف" stays on one line like the other numbers.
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
  ["What we build,", "Nine operations,"],
  ["what it costs,", "written prices,"],
  ["how long it takes.", "clear timelines."],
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
  ["What needs building?", "What do you want to sell?"],
  ["Or what", "Tell us, and we"],
  ["needs fixing?", "draw the operation."],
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
        title: ["It started with one question:", "where did the customer go", "after seeing the ad?"],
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
      '<div class="stat" data-reveal style="--d:3"><dt>متوسط تقييمنا على جوجل</dt><dd>٥٫٠</dd></div><div class="stat" data-reveal style="--d:4"><dt>عائد الإنفاق على إعلانات ميتا</dt><dd>٧٫٦ ضعف</dd></div></dl>',
    )
    .replace(
      '<div class="stat" data-reveal style="--d:3"><dt>average Google rating</dt><dd>5.0</dd></div></dl>',
      '<div class="stat" data-reveal style="--d:3"><dt>average Google rating</dt><dd>5.0</dd></div><div class="stat" data-reveal style="--d:4"><dt>return on Meta ad spend</dt><dd>7.6x</dd></div></dl>',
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
        '<span class="hl hl--out"><span data-line data-torch data-fill="واحنا نبدع">واحنا نبدع</span></span></p>',
    )
    .replaceAll('<span class="ftr__sig" lang="en" dir="ltr">you imagine we creat</span>',
      '<span class="ftr__sig">انت تتخيل، واحنا نبدع</span>')
    .replaceAll('<span dir="ltr">you imagine we creat.</span>',
      'انت تتخيل، واحنا نبدع.')
    .replaceAll("you imagine we creat", "انت تتخيل، واحنا نبدع")
    .replaceAll("You imagine we creat", "انت تتخيل، واحنا نبدع");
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
    const rewritten = swapSloganLangText(swapTypographyText(swapArticlesText(swapAuthorNameText(swapAboutText(swapCopyText(swapServicesText(swapHomeCtaText(swapAuditFixesText(baseRewritten), pathname), pathname)), pathname)), pathname), pathname)).replace(/(\/[^"#\s]+\.css)(\?v=[^"#\s]*)?/g, "$1?v=trio-outline-orange-v2-20261222");
    return new Response(request.method === "HEAD" ? null : rewritten, { headers });
  }
  headers.set("content-length", String(object.size));
  if (pathname.endsWith(".mp4")) headers.set("accept-ranges", "bytes");
  return new Response(request.method === "HEAD" ? null : object.body, { headers });
}
