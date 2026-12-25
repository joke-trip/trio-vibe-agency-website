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
        '<span class="hl hl--out"><span data-line data-torch data-fill="واحنا نبدع">واحنا نبدع</span></span></p>',
    )
    .replaceAll('<span class="ftr__sig" lang="en" dir="ltr">you imagine we creat</span>',
      '<span class="ftr__sig">انت تتخيل، واحنا نبدع</span>')
    .replaceAll('<span dir="ltr">you imagine we creat.</span>',
      'انت تتخيل، واحنا نبدع.')
    .replaceAll("you imagine we creat", "انت تتخيل، واحنا نبدع")
    .replaceAll("You imagine we creat", "انت تتخيل، واحنا نبدع");
}


// Trio particle hero (Abdo, 2026-12-25: execute on preview — the three
// cut-out gang figures as particles in the home hero only, night city
// kept as the site background). Point data sampled from
// trio-cutout.png (33,539 points desktop, half on mobile); light
// follows the pointer and flares on edges, twinkle, reduced-motion
// static. Served as its own script so only the home pages load it.
const HERO_PARTICLES_B64 =
  "FAIDAAD/ABgCAAD//wAMAgUAAAAAEAIFAABeABoCBQAAlwAdAgYALbkAwwEKAACZAMQBBwAA/wDUAQkA//8ACwIHAACKABQCBwBERgAXAgoAPS4AGQIJADkP" +
  "ABwCBwAtuQAeAggANdMAHwIJACuVALoBDQD//wDHAQwAOj0AzAEMADYHAM4BCwAcjQDRAQsAAJMA2wENAAD/AAQCDQAAiAAFAg0ATCwACQIKADl6AA4CCwA+" +
  "KgASAgsAOVEAFAIMAEEfAB4CDAAwRwAhAgoAL9QAIgILADSOALsBDwAAawDAARAALVQAwgEPAEIcAMgBEQAuFADMAREAJzcA0AERADBTANUBDwA6YgACAhAA" +
  "SmoABgIOAFNBAAgCEQA3JgAMAg8ANhYAEwIOADIiABUCDgAuNAAYAg4AHhQAGwIPAB0pACUCEAAxKAAqAg8ADv8AtwERAKH/AL4BEgA/LADDAREAHTYAxwET" +
  "ABcNAMoBEgAjNwDPARQAIg4AzwEUACgVANMBEwArIgDUARQAJC4A3QEVAEA6AP0BEgAAyAAAAhIAWkAAAQITADlHAAUCFAA0TQAHAhIANhwADwITACIjABEC" +
  "EQAhWAAYAhMAGB0AGwITAC9FACMCEwAsNgApAhQAH44ALQITAP//ALgBFgAmNAC9ARcAIigAyAEYABoMANIBGAApGgDWARUALzYA1gEYACIpAOEBFwBMQgDs" +
  "ARYAAP8A/AEWAGhWAP8BFwA4SAABAhcAKiAADgIYADcNAA8CGAApSAARAhYAMhwAFQIWABlkABcCFwArMQC0ARsAAFUAtwEaADo+ALsBGwATIQDFARsAFBwA" +
  "xwEbABsDAMoBHAAVBADMARwAGhEAzgEaABgfANABGgAcFADTARkAKhQA1gEZACwbANgBGgAmEADeARsAM44A4AEYAE06AOUBGwBRUgDnARkAM9YA6wEbADJB" +
  "AO4BGgA03wDyARkAHd8A9AEZACjZAPkBGwAxUAD7ARoAQSwA/QEbADGEAAUCGgAhJQAKAhwAJCYADgIaACchABUCGgAkDgAeAhkAFz4AJQIaABYzACsCGwAq" +
  "NAAtAhsABXoAsQEeAP//ALQBHwAncAC3ARwAHTYAvQEdABUmAMQBHwAWEQDHAR8ACgsAyQEeABszANEBHAAoOQDTAR4AOB0A2QEdAC9HAN4BHgArEwDgAR8A" +
  "OBwA4wEeAC8xAOcBHwAwHQDnAR4AIDYA6gEcACE3APABHAAxRwDxAR0ANW4A8wEfACUtAPcBHwAdGQD6AR4AIxwAAgIdACsyAA8CHwAsDwAUAhwAHSUAHwIf" +
  "ACEdACkCHAAdKwAvAh8AAHUAuwEiAA0HAMoBIAAWEwDMASAAFxoAzQEgABwEAM8BIwArGgDTASAAKSwA1AEhAC0WANsBIgAfJwDfASAANF8A5AEiACsxAOsB" +
  "IgAfCQDtASEAKi0A8wEiACAoAP8BIgArCwAJAiIAKD0ACwIhAC8IAA4CIwAwHwAPAiEAIzIALQIjACk1AC4CIgAnNQAwAiIAB6sAsAElAAD/ALsBIwAWHgDA" +
  "ASQAEgYAwgEkABQyAMsBJQAaJADRASYAKAkA2AElACxMANsBJgAYVwDgASUAKBMA5AEkABgtAOYBIwArJADpASMAJxgA7AEkACElAPgBIwAeOAD9ASYAFh8A" +
  "BwIlAB0LAAoCJABAGAAMAiUARkAADAIjAD5rAA8CIwAgKwATAiUAHCEAHwIlABIIACgCJAATCQAsAiQAHhkALwIkACG0AK4BKgAAAACzASkAFi4AtgEnABQ2" +
  "AMQBKQAmMADHASoAGBgAygEqABggANABKQAbBgDTASgAKTQA1gEpADBFANYBJwAzJwDbAScAGFcA5wEqABkEAOkBJwAiIADsASkAJRoA7wEoAB4oAPQBJgAY" +
  "MAD2ASgAFw8A+AEpABYPAAICKAAcIQAEAicAHyMACwIqAFgUABECJwAsNwAVAikAFxYAGAIpAA4hAB0CKQAVIAAjAiYAFQsAJAIoABYKACkCKQASIQCwASsA" +
  "GmcAsgEsAB0CALQBKwAdJAC8ASwAGioAwQEsABQtAMMBLQAYDgDFASsAHDgAyAEsABZGANMBLQA7UgDWASwANIcA1wErACsvAOMBLAAYGADpAS0AFhQA7AEt" +
  "AB0LAO8BKwAiIQD9ASwAFwMAAQItABIRAAsCLABIDAANAisANU0AFwItACBDAB0CLQAQIAAiAi0AEg8AJwItABIXAC8CLQAfKQAzAioAAP8AqgExAP8GAK4B" +
  "MAAEWAC0ATEAFywAvQEuABYYAMIBMQAXFgDFATEAIBwAyAEwAA0jAMwBLgApLQDQATAAKTQA0wEwAExGANQBLgA7UgDXATAAKzkA2gEuACEgAN4BMAAhGgDl" +
  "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" +
  "AcsA//8AdwHLAASAAHgBygA/swB7AcoARkoAfQHMACq9AIABywBDIwCCAcoARkQAhAHMAEclAI4BywAsDACQAcsANCEAkwHJAD86AJYBywA0LgCfAcwAKykA" +
  "ogHLADQXAKUBywAyKwCqAcwASTAArQHKAEVQALIBygA5GgCzAcoALisAugHKADIfAL0BywAsGgDBAcsANhQAxQHJACgXAMkBzAA2PQDOAcoAMxcA0QHLAD0L" +
  "ANIBzAA4HADaAcwAQjAA3QHKADkfAOABygA5BwDiAcoAOSEA5QHMAD4nAOgBygA4GADtAcoATi0A8AHLAD8UAPQBygA8SAD2AcwARx4A+gHLADgSAAACzAA0" +
  "JwAGAsoAR0AACALLADMxAAsCzAA4EQAUAssAMUkAFwLJAEcvAB0CywA9CwAhAssALB4AJQLMACkwACcCzAA7VQApAsoALC0ALALJADg/AC0CygBAWgAwAswA" +
  "MjUAOgLLADorADwCzAA9JwA+AswAPEYAQgLLACCDAEQCyQBAKwBHAskAKFwASALJACemAEoCywADUABTAsoAAP8AvwLLAAD/AMECygAodQDiAsoAHwgA5QLL" +
  "ACMEAOwCzAAmFgD5AskAIAMA+wLKAB4MAAYDyQAiCQAKA8oAKhEAEgPKACQlABoDygAZEAArA8wANigAKwPKADYJAC8DyQBBDAAzA8sADmQANgPJACG7ADcD" +
  "zABCXgA9A8wAYzIAPgPKAG+9AKkAzwD//wCpAM4AiP8AsADQAFMsALEAzQBLEgC0AM0AShsAuADOADcaAL4AzwAYEADIAM0AEQQAzgDOABoeANQAzgAdAwDX" +
  "AM0AIgwA6ADPACQjAOoA0AAkGADtAM4AIhYA+ADOACMdAAMBzgAqBAAIAc4AJwMAEgHOACEMACABzwAjSQB+Ac0AAoIAgwHNAEiCAIYBzwBBegCKAc0ASi0A" +
  "iwHOADoJAI0BzgBAQQCSAdAALTsAoQHNACIiAKQBzgAuQAClAc0ALBEAsgHOADAvALUBzwA8MAC2Ac8APxkAvAHQAComAMgBzQA5HADPAc0AMScA0QHPAD4W" +
  "ANgBzQBHKwDcAc8AQhwA3gHQAD8VAOEBzwAyNQDoAc0AQx8A7gHPAD4nAPkBzQA9HwD7Ac4AODsA/QHOAEY4AAICzQA6UAAEAs8APQ8ACgLOADsfABICzwAn" +
  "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" +
  "AWoRAPwATAFZUQABAUwBgiMAAwFPAbCCAAYBTQFsHgAJAU4BkH8ACwFPAcs9AAwBTQG5LwAQAUwBoDgAEwFMAYJwABMBTQFqUQAVAUwBliQAGAFPAYdfABsB" +
  "TAGkRgAcAU8BpTYAtQFOAf8IALkBTAFL/wC8AU8BRF4AvQFPATIwAMABTQFiVADCAU0BXUgAxAFMAVteAMcBTQFndADKAU8BlYQAygFNAZ1oAM4BTAFmSwDQ" +
  "AU4BWBUA0wFPAWzFANUBTQFW2ADbAU4BWV0A4AFNAT0rAOIBTgFPMwDqAU0BRyUA7QFPATaZAPIBTAFTggDzAUwBTmcA9gFOAVFwAPsBTQFQUQD8AU0BWUEA" +
  "/wFPATNfAAECTQFZGQADAk0BXCkABgJPAVg1AAkCTgFGYwAMAk0BNBoADwJPATg4ABUCTAFCPQAYAk0BjvAAHAJNAYrlAB0CTwG8rAAhAk8BmaYAIQJMAbT/" +
  "ACUCTAFlsQAnAk0BbJsAKgJNAVe0ADACTwGXtwDLAkwBAL0AzQJNAYLaAM4CTgGOfADSAk4BVmkA1AJNAVhMANcCTQFgRwDaAkwBpzsA3AJPAbs9AN4CTgG3" +
  "QQDhAk4BfGYA5AJMAXPtAOcCTAGTSQDoAk8BciMA6gJOAX4qAO4CTwFXSgDwAk8BVEgA8QJOAVRIAPoCTgFGUAD7AkwBQGMABANNAS43AAcDTwE8JQAJA00B" +
  "RC0ADANPATM0AA4DTAFGJwAQA0wBTCUAFANOAVxGABcDTwGEXAAaA08Bbf8AHQNOAWdhAB8DTAHfGQAhA04B5EcAIwNMAZajACYDTQFvKwAnA00BZHMAKgNM" +
  "AWdlACsDTQGMiwAuA00ByC8AMQNNAUn/ALcAUAGx/wC6AFABuCkAvQBPAW+RAMIAUQFNWADFAFMBU8EAxgBPAbBxAMoATwG8kQDMAFABdMYAzQBSAVoEANAA" +
  "UgGAbwDSAFIBVFMA1QBSAVERANoAUAFCUADbAFIBSEMA3QBRATpeAOIAUgFBEADlAFABLxEA8gBRAUNYAPIAUQFDUQD1AFEBRCYA/QBRAVcbAP4AUQFhGAAB" +
  "AVEBaiAAAwFRAZWXAAYBUgFf9QAIAVIBg9kACgFRAbZdAA0BUQHBUAAPAVABsW8AFQFRAYAgABYBUAF9ZQAcAU8BpHsAvAFRATyVAL0BUQE8lQC/AVEBU4gA" +
  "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" +
  "NgC/AGABW7gAwwBfAXEuAMQAXgGRjwDHAF8Bh6AAyQBgAbNDAMoAXwG4SQDQAF4BN3MA2gBeATIuAN0AXwEdWQDhAF4BFCIA5QBgARmvAOgAYAEPXADpAF8B" +
  "D1wA7ABfAR1TAPEAYAEy0wDyAGABPuEA9QBeASBEAPgAXwEunAD8AF0BNHAABAFfAUktAAUBXwFWZAAIAV8BiW0ADQFhAaxRABABXQGMBwAVAWABloMAFQFh" +
  "AY0xABwBYAEJ/wC7AWABAP8AvQFeAQDWAL8BXwE+lgDFAV4BZH4AyAFeAVTLAMkBYAFTZQDMAV4BgaMAzQFeAWPZANMBXgFKawDXAWEBV+wA2gFhAU1dANsB" +
  "XgFTYwDfAV8BPv8A4gFfAVX/AOMBXgFMHADkAV8BZf8A5wFhAbUSAOoBYAG5/wDrAWEBtSkA7gFgAdj/APUBXgFXXwD5AV4BXkEA+wFgAV05AP8BXgFeHAAC" +
  "Al0BaVcABgJfAXEIAAgCXQFaIAALAl4BYx8ADgJhAV4cABACYAFRKQASAl4BSzgAFAJeAUclABYCYQE+OAAbAl4BS1UAHQJeAVuoACACYAFjmQAjAmABbUoA" +
  "JgJgAZUuACoCXgGw+gAtAmABt8oALgJeAbD/ADACYAHRNgA1Al8BANYA0gJhAXc9ANUCXwF0ZwDZAl8BhT4A2QJgAXknANwCYAGWUwDgAl0BbVsA4AJgAV86" +
  "AOMCYAFDTADlAmABOh0A6QJfAS1fAOsCXwFH8QDuAl8BlHEA7wJgAZR1APECXgEx9wD1Al4BUeEA9wJhAZImAPoCXwF9zAD8AmEBnSIA/gJgAYakAAADYAGC" +
  "qgABA2ABiHsABANfAZJSAAYDYQGKMAAKA14BY4IACwNfAXliAA0DXwF3VgAQA14BP9UAFQNfAUg7ABoDYQFgcgAcA2EBc34AHwNeAdASACADYAG1TgAjA18B" +
  "hE4AJgNfAaBBACkDXwF6RwAtA2ABINIALwNgAf8PAL8AYwFYoQDCAGEBi28AxABjAZReAMgAZAGxTwDLAGMBrLUAzABhAVemANEAZAEyHgDUAGMBMTIA2ABj" +
  "AUt5ANkAZAFUcwDbAGQBW1wA3gBjAT24AOEAYwFrTwDjAGMBb1IA5gBiAUf/AOYAYgFunwDrAGMBeb8A7QBjAYdrAO4AZAGHawDwAGIBW+gA8wBiAWGJAPYA" +
  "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" +
  "xQHwAbQoAMgB8QG5JwDIAe4BxRQAzwHxAZ4pANMB8AGKaADUAfEBZEgA1wHxAVs+ANoB8QFZOwDcAfEBTD4A4gHwAWEmAOUB8AFcGADpAfABVjcA6wHxAWFW" +
  "AOwB7wFxXADuAe8BmYcA8AHwAap3APIB7gHb/wD/AfEBBH4AAQLxAQILAAcC7gEECwAMAu8BBg8AFgLvAQADACUC7wETCgAuAu8BEA4ANALuAQgLADoC8QEi" +
  "IAA+AvABJhQAQQLvASADAEUC7gEkFQBMAvABGxYAUwLxASMaAGUC7gEoGwBqAvABLgwAawLxAS4MAG8C8QE0LAByAu8BLjgAdALwAS4iAHoC8AEfRQB/AvAB" +
  "KQQAgQLxASwOAIMC7gEoGQCIAvIBKQMAiwLxASk4AJQC7gE0DgCXAvABORwAnwLwAToOAKQC8QEyDwCnAvIBNS4ArQLvATs7ALMC8QEyGwC0AvEBQxcAvALw" +
  "ATcyAMMC8AE6EADEAvEBFGcAxgLvATlTAMsC8AE2EgDLAvIBLR4A0ALuAV+uANMC8QF4TwDUAvABbocA6QLvARYFAOwC7wEUDADwAvEBDBkACAPvAQ4LAA0D" +
  "7gEPBAARA/EBEQQAIAPvARAYACYD8AEVBwArA/EBIyIAOgPxATt0AD4D8AEuMQBCA+8BPUoARAPxAT5IAEcD8QFMIgBJA+8BNCMASgPvAS41AE4D8gEoVABQ" +
  "A/ABG0IAVAPxATEvAFgD7wEtEABYA+8BLRAAWgPxASsbAF8D8QEUYQBfA+8BEFQAYwPvASIjAGQD8AEsDABuA+8BKwoAcAPwASoEAHMD7wEtGwB0A+4BJQsA" +
  "egPxASgLAHwD8QEtEQCBA+8BJxIAhQPwASkRAJMD7wEpFACWA+8BJSQAngPvARZDAKMD7gEhJgCpA+8BTXcAqwPvAWcnAK0D7wF8SACzA/EB//8AOADyAf//" +
  "ADsA8wFS/wA/APMBbUoAQADzAWJxAFYA9AEcCwBXAPIBIgcAWwD0ASEZAF8A9AEnEQBkAPIBJAcAbgD1ASIYAHQA8gEeBwB1APIBIgEAfAD1ASQOAIUA9AEh" +
  "FQCKAPQBGDoAjQD0ASQQAJQA8gElAwCZAPIBKBkAngDzAR0VAKEA9AEZAwCyAPQBLSsAuwD1ASscAL8A9AEgJgDCAPUBFgcAwwD1ARoTAMYA8gEVKQDRAPQB" +
  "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" +
  "HwIcYABcAx4CJQkAXwMdAicWAF8DHwIwHABkAx8CKwsAawMdAigTAG8DHgIjFgBzAx8CHBEAdwMeAh4SAHsDHwIhCQB9AyACIQgAhgMdAigDAI8DHwIfDwCU" +
  "Ax4CFAwAmAMeAhZcAJwDHgIeKACuAxwCJygAMwAhAm+dADUAIAJXPgA4ACECQzkAOQAgAi8vAD8AIgIRCwBCACICFAYARwAjAhYMAEkAIwITBwBMACECHBsA" +
  "TgAjAiIcAF8AIwIfDgBrACECJwMAbAAiAiUDAHQAIAIgEwB6ACECHhEAfwAhAiQOAIIAIAIlCwCRACACIgEAlgAjAh0SAJsAIQInGQCfACACJUEAqQAgAiEQ" +
  "AK4AIAI2ggCwACMCZnAAsQAhAkDHALQAIAIaEQC4ACECGQQAvgAiAikXAMMAIQIhKwDLACMCGAMA0QAgAhsMAO4AIQImDwDyACACIBEA+QAjAhwOAPsAIwIS" +
  "PAABASECEwMADgEhAhUHABIBIAIcAwAXASMCZf8AGQEhAnAtABsBIgJOMAAcASECU0kAIAEgAlwpACUBIgI3IAAoASECNTMALgEjAjEtADEBIgI8CAAzASAC" +
  "HhcAPwEhAgwvAEUBIgInEABIASICNxQASQEjAjIYAF0BIgIzIAB3ASICKBkAhwEjArIaAIkBIwLFFwCLASICnjsAjwEiAnw9AJQBIwKyAwCVASMCoY0AlwEg" +
  "AmR0AJsBIAJzcACeASECcSIAoAEgAlwvAKUBIwJmEQCsASICYBAArgEgAlEiALABIgJnIwCzASECcjMAswEhAnweALUBIwJ4HwC5ASACcyEAuwEhAm0nAMAB" +
  "IgJXGADCASACTiYAxAEiAk4mAMkBIAJwDgDLASICFa8A1QEiAg8GANgBIQIPBQDdASECDwcA6QEgAggEAPsBIAIQCwAPAiMCFA0ADwIgAhcDACACIQIWAwAk" +
  "AiMCFgAAPwIhAjMlAEACIgIdQgBGAiMCJxIATAIiAhsoAE0CIQInKgBOAiECKhwAUgIhAiQuAGECIwIqAwBoAiICOBQAbwIjAggwAHYCIAI0KQB6AiACMgQA" +
  "gQIhAjAdAIMCIQI1EwCFAiACMSsAhwIiAjgrAIoCIQIyHQCMAiMCMAoAjgIiAi8fAJICIAIwJwCTAiMCKicAnQIiAh4sAKECIAImDACvAiMCHAMAvAIiAh4d" +
  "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" +
  "IQCSAVQCxBAAlQFSAq1EAJgBVAKOYQCaAVECckMAnAFSAnMvAKABVAJYRgCjAVICURkApgFVAkUWAKwBUwI/DACtAVQCPyQAuAFVAg0KAL0BVAIKCQDCAVUC" +
  "CQQAzQFTAgoGANkBUgILAwDsAVECCAQA+wFTAhIDAP0BUwISDgAAAlICEggABwJSAhwfAAkCVAIeEQAPAlQCCAoAFgJTAgoIABsCUgIUGwAoAlICGhEAMQJV" +
  "Ajk6ADMCUgIuHQA4AlECJh4AOwJSAicRADwCVAInQQA/AlQCJxAAQgJVAigOAEMCVAInDABNAlQCQRsATwJTAi4NAFQCVAIvOABXAlICMigAWQJRAjshAGAC" +
  "VAIuIwBjAlMCCk0AZgJTAi5eAGwCUgIvLwB2AlICLAwAeAJSAi4jAIICUwIqEgCSAlMCFRgApwJUAhcOALECUwISCQC+AlECJygAxAJTAhIEAMcCUgIPAgDV" +
  "AlECFRkA4AJSAi0iAOYCVAJLXwDpAlMCXBsA6wJTAmV1AO0CUwKHgAD5AlECFwgAAQNSAh4LAAcDVAIkBAAQA1ECFwgAGQNTAkGUAB0DVAIzEQAgA1ECKCwA" +
  "IwNRAhcGACUDVQIN0QAoA1MCFzsAKQNSAiIXACwDVAIZQgAuA1QCGBYAOANSAlgPAD8DUQJThQBCA1ECoVEARANTAoF+AEoDVAJALwBOA1MCXzIAUANSAm8o" +
  "AFIDUQJ1FgBVA1QChJEAWANSAoMcAFwDUgKCIwBeA1ICilAAYANUAp2wAGIDVAI8/wBlA1ICHAYAdQNUAg0EAHcDUgIQDACFA1MCGwYAjwNRAgMHAJkDUgIT" +
  "JQCbA1MCHhMAnwNSAhwRAK0DUgIVFAC0A1MCCwYAuANTAhAEACwAVgIpJQAvAFYCLjQANABVAhYsADoAVwIXFgA7AFYCDh0APwBXAg0YAEAAVwIKGgBKAFYC" +
  "CwwAUwBXAhEDAFkAWAIOJQBfAFUCEBIAbQBYAhwEAHsAVwIoFQB8AFUCHhQAfwBYApL/AIMAVwLGVQCEAFYCz1QAhwBYArMXAIoAVgK5CwCLAFcCvRUAjQBW" +
  "ArkFAJAAWAK3CgCTAFYCvC0AlQBXArcbAJgAVgK2MACZAFcCrToAmwBVArfKAJ4AWAK+LgChAFgCuQcApABWArlKAKQAVwK4KACnAFUCsjEAqgBWApweAKwA" +
  "WAJDmQCwAFYCTwoAtABYAl4cALYAVwJqCgC7AFYCXmUAvABWAjRJAMAAWAITEADDAFgCJxIAyQBXAjw7AM0AWAJaUADRAFYCFgsA1wBWAhs7ANsAVQIhBADg" +
  "AFgCHAMA6ABXAhgDAO0AVgIfCgDvAFcCHQ4A8wBYAh0RAPgAWAIeDgD6AFgCIxEA/ABXAiIOAAcBVgISCwAKAVYCGP8ADAFVAoFGABABVwI1UQAdAVUCNh0A" +
  "HwFWAjguACcBVgItHQAsAVUCKiEALQFXAjARAC8BVQIwKgA0AVUCMgoANwFYAjELADoBVgIwFgA/AVgCNRYAQQFYAiRQAEIBVgIMIQBNAVgCDxUATwFVAhwm" +
  "AFgBVwIwOQBcAVYCLQ0AXQFVAi0OAF4BVgI1CQBlAVUCYN0AZwFXAmFVAGwBVQJFKwBsAVYCQiAAcgFVAkALAHUBVgIyIQB/AVgCOhMAgAFVAj0qAIgBWAKX" +
  "/wCMAVUCsysAjgFXArMvAJEBWAK7JgCTAVYCtAIAlAFXArYHAJkBVwKAWQCgAVYCTj8ApgFVAkUWAKgBVQJBGwCzAVcCDzIAygFVAgoIAM0BVwIKCQDUAVUC" +
  "AwMA2wFWAgkKAPQBVwIOBAD5AVYCEAMAAwJWAhsKAAUCVwIZAwAaAlgCEBEAHwJVAh0LACMCVwIfDQAlAlgCGg8ALgJVAjBUADACVQI0HAAzAlYCLyUANgJX" +
  "AigRAEACVQIqBwBDAlcCLQsAUgJVAjUNAFUCWAI2HQBYAlUCQQcAWwJXAjU1AGUCVwI0VABqAlUCOBUAbgJYAjgLAHwCVwImFwB+AlYCICsAgwJYAiMnAIcC" +
  "VgIeBwCKAlYCGAMAjQJVAhY6AJ0CVQIUDAChAlcCGg4ApwJYAh4fAKwCWAIXCwC2AlYCDQkAugJYAgYUALsCWAIgaAC+AlgCICsAvwJVAiQrAN8CVwIbRgDh" +
  "AlgCKB8A5gJVAlEeAOgCVwJUKADpAlUCUjIA7QJWAlx9APACVgIUHQD8AlUCGw4AAANWAiEOAAMDWAIhBgAMA1YCJAcADwNXAhYyABgDWAIVvgAaA1cCGS0A" +
  "IQNXAlr/ACMDVgIo/wAmA1cCrdIAKANYArQvACoDVwKHyAAsA1gCXf8ALgNYAiCcADEDVQIlHwA0A1cCI0YAOANVAlNCADoDVQJWEwA8A1gCSX8APwNXAl3/" +
  "AEEDVgKP9wBFA1cCp/8ARgNVAjb/AEsDVQJMNQBNA1UCWBgAUANWAmwWAFEDVgJ80ABUA1YCkL8AWANXAo0mAF0DVQJ8BgBeA1UCglQAYANYApL/AGMDWAIY" +
  "/wB5A1gCHDAAgwNVAhoOAIcDWAIVCwCRA1gCEREAlwNVAhMgAJwDVgIfFQChA1cCGA8ApwNVAhoRALADVwIRCgC0A1UCEQ0AtgNWAhAKAL0DWAILCAC+A1UC" +
  "FSkAwgNYAjZRACYAWwIOTwAoAFgCD4gALQBbAhARADAAWgIdKQA9AFkCGiIAQABbAhwfAEQAWQIKIABMAFkCCREAUABbAgcRAFYAWQISBABXAFsCEwgAWgBZ" +
  "AhAeAGgAWQIbCQBxAFoCIQcAdABaAiQLAHoAXAIfBQB9AFgCJwoAgABcAr2tAIIAWgK8QACEAFoCrS8AhwBaArceAIsAXALAJQCNAFoCuQcAkABZArwRAJIA" +
  "WgK3EwCVAFoCsQ8AmABaArIyAJoAWgK0DgCcAFoCsTAAoABaArE4AKMAWQLEGwClAFgCyQsApwBZAqxIAKsAWAKm/wCsAFsClsQArgBZAnT/ALQAWgJZGgC5" +
  "AFgCVzwAugBbAiEyALwAWQIjQwDHAFkCKikAygBaAjVGANIAWwIWBADcAFoCHgcA3QBaAh8HAN8AWQIcAwDiAFsCGgoA5wBZAhgEAOoAWgIcAwDtAFsCHA4A" +
  "7wBZAhsOAAcBWwITDQALAVsCR/8ADQFbAm4WAA8BWAI/LwATAVoCIBIAFwFZAilVACABWwIlVQAiAVoCKU4AJAFZAh9SACcBWwITTgAoAVoCHCgAKwFZAhk4" +
  "ADYBXAIsSAA8AVwCPCMAQwFZAhdBAEcBWwIKKQBaAVoCMCgAXQFbAjUmAGEBWQIwFwBjAVoCbkMAZwFZAlgNAGkBXAJTKgBsAVoCRC0AcwFZAjYRAHgBWwIe" +
  "EQB4AVsCLRoAggFbAhwmAIYBWgIeKwCIAVkCl/8AigFYApEaAIwBWgKfOACPAVkCsUkAkAFaAqU9AJMBWgK0MwCVAVwCilMAmAFbAnBaAJsBWwJYKQCgAVgC" +
  "SyEAowFZAj8cAKgBWQI3IQCwAVoCKJwAsQFbAg8HALcBWQIQCQDDAVoCBwcAzwFZAgsDANsBWwIJBQDmAVoCBgEA7wFaAgoJAPMBWwINAwD6AVkCEgcACQJa" +
  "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" +
  "BACnAoQCDgwAsAKGAggGALkChgIOCgDDAoUCFxwAxAKEAhAKAMcChAIRDgDMAoMCDRwAzwKEAhIUANcChgINBADaAoYCDwcA5QKGAigaAPAChgIVGQDxAoMC" +
  "MeoA8wKFAlt9APUChQIUEwD/AoQCHAwAAwODAhUEAAkDhQITCwALA4UCGAcAEAODAnYqABIDgwJqSQAWA4MCfocAGwODAoI9ABsDhQJxdgAeA4MCdEIAIAOG" +
  "AkVZACQDhQJTcQAmA4QCanEAJwOFAll+ACoDhAJaPgAxA4MCSn8AMwODAkt4ADYDgwJZSQBDA4QCUhAARwOFAlYZAE4DhAJ7HwBQA4QCfywAUwOFAosqAFUD" +
  "hQKTCQBdA4YCkYEAXQOFArGLAGADhAKOdgBiA4MCjX4AZwOFAqS7AGkDhQK//wBtA4MCFBEAcwOFAhAHAHsDgwIRBAB+A4YCDgMAjQOEAgUOAI8DhQILBwCS" +
  "A4MCEwMAkwOEAg4PAJcDhQIVEQCYA4YCFhIAnwOFAhkJAKQDhQISEQCqA4UCCgcAqwOFAgkHALUDhAIPFAC8A4QCHD8AvgODAjxgAMEDhgI/UwDEA4UCaB4A" +
  "ygOGAj7DAM8DhAIA/wAgAIkCGaIAIgCIAkS2ACsAiAIjLwAtAIgCMjoAMgCJAiAGADYAiQIhCgA6AIgCFC4AQQCJAg0HAEUAiAINCwBHAIkCDA4ASgCIAg8G" +
  "AFIAiAIQCwBaAIgCFAcAZACJAggHAHIAiAIWDgB1AIkCyJAAdwCKApSPAHkAiQJmngB7AIgCYIIAfQCIAnPNAIAAiQJGYgCEAIgCUlAAhgCIAmZMAIoAiQJ3" +
  "IgCLAIgCeTgAjgCIAlE4AJEAiQJekQCUAIcCWT0AlACIAlM3AJgAhgJJGgCcAIYCQA4AngCJAj4pAKIAiAI0dwCoAIgCL14AqgCIAi9AAK4AiQI1BwC2AIcC" +
  "ZWcAuACHAnBNALoAiQJUWgC+AIgCdEYAwwCHAogqAMUAiAJlUADTAIgCEQ4A2ACJAhQHANwAiQIWBADiAIgCFgQA/gCGAhcQAAQBigIduQAFAYgCFS0AEgGJ" +
  "AkL3ABQBhwI61gAbAYcCPQUAHwGHAj5DACYBhgIvFQAvAYkCKywANAGIAhxNADkBigIcDwA7AYYCMBIAPgGHAj4cAEIBhwIfHQBFAYgCQf8ARwGIAlpAAFEB" +
  "iQI2DQBUAYgCMwYAXgGIAhsXAF8BigIfFQBgAYkCHh0AaAGGAh8XAG8BiQInJgBxAYoCGiMAdAGIAhYSAHYBiAIlFQB+AYcCIREAgQGHAkljAIMBiQIXbwCE" +
  "AYcCERUAiQGHAgsHAJgBiQIICACdAYgCBgsAowGKAgQ+AKYBhwIFCQCvAYcCCQcAswGIAggDAMIBhwIEAwDQAYoCCQcA2QGGAg0LAN8BiAIDDgDzAYkCDgMA" +
  "BAKJAhoHAAYCiQIaFgAMAokCHxwAEgKJAhAfABQChgIcBwAZAocCGw0AGgKJAh4AACIChgIRCQAnAokCNiIAKgKGAjMRAC4CiAIjJwA6AogCJxEAPAKKAi4k" +
  "AD4CiAI1HABCAokCL0IASgKHAkc4AEwCiQJDNABdAocCNhUAcgKJAhYRAHkCiQIOSAB+AokCEGkAggKIAkADAIUCiQILaQCHAogCE6cAiwKHAhOcAJoCiAIQ" +
  "CwCeAocCDgcAoQKJAhIMAKgCiAIOAwCuAogCCBQAwgKJAg8KAM4ChwIOBADQAokCDQMA1gKIAg4AANoCiAIOBwDiAooCEQIA4wKHAiFPAOYCigI4cADsAokC" +
  "SEIA7QKIAhsuAPACiAITDwDxAogCFlMA9AKIAhBmAPoCiAIVBwD9AocCGAAACQOIAhYBAA8DhgJ1sgAVA4YCXkIAGQOHAlJLABsDhwJXjgAeA4cCRn4AJAOJ" +
  "AigbACcDiAIxMQAvA4gCQCsAOgOHAkUeAD4DhwJEEgBCA4kCRRoARAOIAkcXAEsDiAJgWwBNA4YCjA8AUAOGAoYqAFUDiQKOTwBXA4YCnRoAWQOJApArAFwD" +
  "iQJtHwBfA4kCkz0AYQOGAofzAGIDiQKb/wBmA4cCazIAaAOIAqSeAGoDiQKl/wBzA4cCDwkAdgOJAg0RAHcDhwINEQB8A4cCEAUAgQOIAg0HAI8DiQIQGwCU" +
  "A4kCFA8AmAOIAhkQAJsDhwIeEACiA4gCEQkApQOHAhADAKcDiQILFgC5A4kCGQwAuwOJAhcWAMEDhgJLWwDDA4gCSlcAxgOJAl0zAMgDiAJmTADKA4cCVeoA" +
  "ywOHAjGwACIAigJXvQAkAIwCUykAJgCKAjpFACkAjQIkKAAtAIoCICQAMQCMAhoSADwAjAIjCwA/AIoCDiwAUQCNAhw5AFUAjQIWHwBdAI0CCQoAYgCKAgMO" +
  "AGYAjAIKCABpAI0CCwMAawCMAg0FAHAAiwIQCAByAIwCJvAAdACNArRvAHYAiwKIjQB4AIoClI8AfACLAoKHAH4AiwJOSgB/AIwCZWcAggCNAl87AIMAjAJ7" +
  "YwCJAIsCkEEAjACMAqM0AI8AjAKl9QCUAIwCPf8AlgCMAiPBAJYAigI2ewCaAI0CS/8AmwCMAgaoAKUAigIODgCnAIwCG/UAqQCKAhxkAK0AjQIw/wCwAIsC" +
  "LzsAuACKAk9hALsAjAJESwDAAI0CcXcAwgCKAoM9AMQAjQJlJwDKAIsCZ50A0ACNAiIWAOUAigIaDQDxAIwCGgsAAQGNAkn/AAMBjAI40wAPAYwCUNkAEgGK" +
  "AmB1ABMBiwJVagAZAY0CTSQAIQGMAjcgACwBjAIkGAA3AYoCGw8APQGMAh4hAEEBjAIphQBGAY0CWk4ASQGMAlNgAFsBjQIYDABsAYsCGA4AgAGNAiw/AIMB" +
  "jQJHVwCIAYsCDwMAjAGMAg0JAJEBigINAwCSAYoCDAkAlwGNAgYBAJkBigIIBACdAYwCBg8AowGLAglAALABiwIHBAC5AY0CBwMAwQGMAgQDAMQBjAICCQDV" +
  "AYwCEAcA2QGKAgsLAOIBjAIHDAALAooCGxwAJgKMAi0hACoCjAIoCwAsAo0CKAQANgKLAiE8AEUCiwIqHABIAo0CNicATwKMAjAjAFICigIqKwBVAosCCk8A" +
  "WQKLAiYnAF8CigIoHQBmAowCIzIAaQKKAiYiAHQCiwISEQB6Ao0CD04AewKNAhExAJACjAINFgCZAo0CDRoAoAKKAggIAKUCjAIODgC+AooCEhcAwgKKAg4K" +
  "AMYCjAIMBwDMAowCCwoA1wKKAg4AANsCjAIPDgDcAowCDxEA4QKMAhEMAOgCjAJTfwD1AosCQeEA9gKKAg8qAPkCjAITBAD6AowCFAcAAwOLAhYOAAQDigIW" +
  "CgAKA4sCFQcAEAOLAkD/ABIDjAJEPgAaA4oCK0YAJAOKAicWAC0DjQIixgAvA4sCGUcAMgONAnn/ADMDjAIc/wA6A4wCHQ4AQAONAhZvAEADjAI1cABHA4sC" +
  "PB0ASAOKAkw0AEsDiwJNIwBQA4oCdj0AUgOLAnczAFgDiwJ9YgBcA40CUl0AXgOLAntWAGADiwJ0QABiA4wCfS0AZAOMAr/UAGgDiwKbnwBpA4sCq24AawOL" +
  "Ahz/AG8DiwIODAB0A4sCDQkAfgOKAg4GAJQDjAIYEQCcA4oCGAcAnwONAhQUAKwDjQIVGACwA4wCGRUAuAOLAhYOALkDjQIaDADIA40CUUgAygOMAmM/AM8D" +
  "jAIE/wAdAI4CAP8AIgCQAlpOACMAjgJcOAAqAI4CHxUAKgCOAiQzADwAkAIdHwBBAI0CGC4ASgCQAh4MAE0AjQIbKgBZAI4CFBQAWwCOAgwXAF4AkAIDCwBm" +
  "AI4CDA0AagCOAg0KAG0AjgIKEQBxAI8CWf8AdACQAoihAHYAkAJ5GgB8AI8CanwAgACOAm2BAIUAjQKXNwCIAJACrREAigCQAqwqAIwAjwKoGACOAJACsB4A" +
  "kQCQArkSAJIAjwK5AwCVAI8CtBAAmACOAq3/AJsAkQK6DQCbAI8CuhgAnwCPAq7yAKEAjwKsJACkAI0Ca/8ApQCOAo6ZAKgAjwKIHQCrAJAChCgArQCOAl3/" +
  "AK4AkAJ+kACwAI8CH/IAugCOAjgzAMAAjwIwYgDHAI4CUjkAywCRAjDgANQAjwIWFADbAI0CFAoA3QCOAhYIAOUAjwIYDwDxAI4CFwoA8gCNAhYRAPwAjwIZ" +
  "BAABAY4CVZsABwGPAjxXAAcBjwJFfgAMAY8CW1cADwGPAlw+ABEBkQJXNwAVAY4CURcAHAGQAkI8AB4BjwI+YgAlAZECLgIAJgGNAjMWACkBjwIqHgAyAY8C" +
  "E0IAOgGRAg8SAEIBkAI6GwBDAY0CRSYARwGOAjoaAEgBjwJFPgBLAZECWWoATAGOAkhaAFABkAIeGABSAY4CICAAXQGQAhwLAGUBjgIUNABsAZACFgMAcwGO" +
  "AhwjAH4BjQIiEgCDAY8COzEAhAGPAkB/AIcBjwIIDwCKAZACBhUAowGPAhMOAK8BkAIIFgDBAY4CBAAAzAGOAgUAANcBkAIQCwDaAY4CCw4A7wGPAg4CAPkB" +
  "jQIQDgD8AZACFAQAAwKQAhkKAAcCjwIdDQAMApACGgcADwKOAicKABECkAIMNgAeApECGBMAJAKQAh01ACkCkAIiBwAtAo4CIhEALQKRAiEkADICjgIgFAA1" +
  "Ao4CHBYAOwKQAiwcAEECjwIzMgBDAo8CKQsARwKOAkFGAEcCjgJBRgBKAo8COkYATwKOAjQqAFICjgIiNABWAo8CGlkAXgKOAiQnAF8CjgIkJwBhApECFFQA" +
  "aQKQAjNjAGsCjwIZXABtApACK1oAcgKPAhljAHwCjwIODgCHAo4CDgYApAKQAhEHALsCjgIZGgC+ApACEQYAxQKPAgsKAMkCkQIMCgDVApACDwkA1wKPAg8M" +
  "AOkCjwJVhwDrAo4CYywA7AKPAldnAPUCjgJUYAAIA48CFgMADQOPAhMqABADjgIHNAATA5ACP7YAFQOOAkWFABgDjgIlRwAeA5ECNLMAIQOQAh89ACMDkAIy" +
  "9wAlA5ACU/8AKAOQAmj/ACwDkQKgJwAvA44CSf8AMAOQAqk3ADQDkAKoNQA2A44CPf8ANwOPAqSaADsDjgI6/wA9A44CGf8APwOQAjP/AEEDjwIW/wBDA44C" +
  "MYgARgOOAh15AEgDjgIqcABMA5ACMEcATwOQAmuhAFEDjwJgBwBVA5ACbCcAWAONAlwqAFwDjgJLTwBeA48CabQAYQORAnReAGMDjgJgMQBkA44CYDEAaAON" +
  "An1VAGkDjgKGkwBtA48CKuIAbwORAhRqAHIDjgIMBgB6A40CEBAAfAOOAgsEAIEDjQIOAwCDA48CCwgAiAORAgYIAIoDkAIEBACPA44CFRsAnAOPAhoKAJ8D" +
  "jgIYGgCkA48CGCIAqgOQAh0dAKwDkAIgEAC9A5ACLD8AvgOPAidWAMADkAIjPgDEA5ECIzsAyQOQAk06AMwDkAJkWQAeAJMCAB8AHwCUAkR7ACEAlAI0LwAm" +
  "AJMCPCAAKQCTAjxTAC0AkgI9QAAvAJECHS4ANwCSAiAMAEQAlAIkHwBMAJECJhwATwCUAgw/AFAAlAIZOwBUAJECGDUAVgCSAgsvAGoAkwIIggBtAJICLQ4A" +
  "bwCSAj5+AHIAlAKeZwBzAJECqoQAdgCRAopLAHkAkwJVZAB7AJICdI8AfQCUApL/AIAAkgI3kwCDAJECe1oAhQCSApFBAIYAkwKbTwCJAJICrhIAjACTArQY" +
  "AJAAkgK4NgCUAJICtigAlACSAr0JAJgAkQK9BwCaAJMCsyIAmwCSArcqAJ4AkQKzFgChAJQClzMApACRAqYqAKkAkwJhLACsAJQCcRcArgCTAoIwALIAkgJ6" +
  "oQC1AJICXf8AvACRAh5JAL0AkwIWEgC/AJQCGxoAwgCTAiM1AMoAlAJDxgDSAJQCGgsA0wCSAhUfANwAkgISAwDjAJMCGw4A5gCRAhgLAPgAkgIWCwD+AJMC" +
  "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" +
  "mgIXBwDxAJsCFA4A9ACaAhALAP8AmgJbXQAEAZoCRJoABQGaAkNtAA0BmwJCGQAVAZgCNAwAFwGZAigkAB0BmwIlJAAhAZsCIR8AJAGbAi0NACwBmQIxGAAt" +
  "AZoCLhAAMAGZAiwsADQBmQImPQA4AZoCMfgAOwGZAkeOAD0BmQI5LQBEAZkCXF8ARQGaAl0sAEcBmAJTZgBKAZoCKDEAWQGZAhUkAGABmQIUCgBrAZoCERUA" +
  "bwGYAhocAHgBmgIbDwCBAZkCGg4AgwGZAig6AIYBmwI9JwCKAZkCGKEAiwGaAg5AAJMBmAIEDwCfAZgCAwYAsQGbAgERALoBmwIIBwDCAZsCCAAAzQGZAggD" +
  "ANUBmQIQAwDiAZoCBwwA7AGZAg0EAPkBmQIRBwD6AZkCEQMAAwKaAh0VACECmAIVHwAkApgCNScAKQKYAigXADYCmAIdIAA5ApsCKigAQAKbAighAEECmgIu" +
  "FABEApoCMCsARgKZAjIcAEsCmAIyOABOApkCIxoATwKbAg9VAGECmgIcHABsApoCGhUAbgKZAh0LAHACmQIUDgByApoCGQ4AfgKZAhIOAIECmgIREQCXApsC" +
  "DQsAqgKYAgsOALACmAIBDACzApkCBQsAvgKYAgYBAMcCmQIeFQDPApkCDhAA1wKaAg8MAN4CmAINDwDtApsCQqUA7wKaAnBMAPICmAI2QADzApsCNjoA9gKb" +
  "AkczAPkCmwIQAQAMA5sCEAgAFwOaAhcMABkDmgIWBwAeA5sCOq4AIQObAl18ACQDmwJnVwAkA5oCcGIAKAObAmRXAC0DmQJtPwAvA5sCXFEAMQOZAm5TADQD" +
  "mwJlOgA3A5sCagkAOwOYAoRXADwDmgJ0QgA+A5kCgGEAQAObAns/AEQDmwKJQwBHA5kCmEAASAOYApgOAEoDmQKWGwBNA5kCmzwATwOZAqALAFIDmQKtEgBX" +
  "A5sCbl0AWAOYAmKJAFwDmAJ8kgBfA5oCaW4AYAOaAl1EAGcDmAJH/wBrA5sCm4MAawObArEyAG4DmwLRhgBwA5oCFf8AcgOZAlj/AHUDmgIHbAB3A5oCbMAA" +
  "egObAkX/AIADmgIQFwCDA5sCDAUAjQObAhIjAI8DmgIdBwCcA5kCBiMAogOZAgMIAKsDmgIJBwDAA5gCbTIAxAObAoETAMUDmAJkUgDIA5oCR2AAygOZAi0N" +
  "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" +
  "5wKzAhYeAOoCtAIPDQDvArECDQsA8gKyAhI8APcCswJkuwD4ArICIv8AAwO0Ag4FAAwDsgIRAAAOA7ICGA4AEQOyAhYJAB0DswIPDgAhA7QCDgMAJAOzAggQ" +
  "AC8DswIOCAA9A7ECCgAAQwOyAj9/AEQDsgIhfABIA7MCPEYASwOxAiYKAFIDsgIoEQBXA7QCLw8AXAOxAjYZAF4DsgJDFQBjA7QCThwAaAOyAm0sAGkDsgJ2" +
  "XQBsA7QCY0YAbgOxAlcaAHEDswIVWAB0A7MCO2IAdAOzAlNKAHsDswI2wQB8A7MCSywAfwOzAk15AIUDtAJXAACHA7ECYz4AjwO0AnAPAJIDswJtfwCVA7MC" +
  "F8UAlgOzAhJ1AJkDsQITDQCbA7ECEQ0AoQOzAhEMAKUDsgISBwCuA7MCIAwArwOyAhUUALUDtAIaAwC/A7ICEg8AwgOyAhMNAMYDsgIPDQDHA7ECDA8AygOy" +
  "AgkSANcDtAIA/wASALYCAB8AIAC3Ah00AC0AtgIbEwAwALUCHQ4AOQC2AhQdADsAtwINDQBIALcCOf8ASgC0Ah3/AEsAtwJRCgBOALcCZg8AUQC3AmBOAFQA" +
  "tQJVKgBVALYCS2cAWAC3Aj5OAG0AtwIolwBuALUCVmIAcgC3Al8kAHkAtwI7SQB7ALYCUBQAgAC3AigeAIIAtwIoGwCEALYCMR0AiAC2AjMSAIwAtwIwDwCO" +
  "ALQCKjsAlgC1Ah8OAJ4AtwILCgCzALUCDwUAuQC2AhMJALwAtAIREgDRALcCFwQA1gC3AhYHAOAAtwIXBADjALYCFAMA5QC3AhMDAOsAtQIXDgD6ALcCJP8A" +
  "/QC3AmwOAAABtQJleQAAAbgCUjIABAG0Am0kAAUBtAJoSgAHAbcCIlgADAG1Ahw6ABEBtQIMFAAYAbcCDhUAHQG3AiYEACABtQIhAgAjAbYCKBUAJwG2Aikj" +
  "ACoBtAJB3gAwAbYCQFcAMwG1AjEgADkBtgI0HQA7AbUCLSwAPgG1Ajs0AEABtwIgVABIAbQCJgsAUQG3AiFAAFMBtAIdLQBcAbQCFAkAYwG1AhMdAGYBtAIS" +
  "AwBtAbcCCgcAdQG0AgwDAIcBtQIOFACMAbUCGy4AmwG3Ah2nAKgBtQJAVQC6AbcCBwsAwQG0Ag0TAMYBtQIKBwDLAbUCDQcA0gG1Ag4NANQBtwIUDwDYAbQC" +
  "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" +
  "LQIFAwMhAD0CCAMaDAA/AgYDFwcARgIHAxoYAEgCCAMaFABNAgYDFRQAUAIIAxUPAFMCBgMSAwBXAgYDDAwAWQIGAw0WAHUCCAMHAwCAAgkDCgQAiQIGAwkD" +
  "AIsCBgMIAwCQAggDBQQAlAIHAwgDAJYCBQMHAQCYAgYDCQcAogIGAwYDAKQCBgMEDADAAgcDDQ8AyQIHAwcVAM4CBgMIBwDYAgYDDAwA4AIGAxAGAOoCCAMe" +
  "HgDtAgYDLjEA9wIJAxgEAPgCCAMTFwABAwgDJCAAAwMHA0A0AAQDCAM4MQAHAwYDABoACAMHAwADAB8DCAMQAwApAwgDCAcALAMFAwULADsDCAMCAwBGAwcD" +
  "AQAATQMHAwIDAFMDBgMCJQBWAwYDDScAXgMJAxVIAG0DBwMDEABwAwkDGigAcwMIAxEDAHsDBwMOBAB7AwgDCwYAhAMHAwwEAIsDCAMLAwCNAwcDCgQAlQMH" +
  "Aw0DALgDCAMOFgC7AwYDKScAxwMGAy1TAN0DBgMsZADmAwYDAP8AAAAKA//PAAQADAMFHgAFAAwDCg0ACQAMAyMcAA0ADAMHAQATAAwDFRgAFgAJAxMNABoA" +
  "CwMZOAAcAAsDChUAHwAMAwkHACYACwMKPQA/AAsDDAIARAAJAwkJAEcADAMLCABbAAoDBgAAXwALAwcDAGsACwMPJABtAAoDIRwAbwAMAwU0AHIACgMTWAB0" +
  "AAkDAycAdgAJAwIFAH0ADAMNDQCFAAkDCR4AhwALAxhMAIsACQMDAwCdAAsDAwAAuAAKAwgEAL0ADAMMDADBAAoDDwoAyAALAxMLAN4ADANJiwDfAAkDVEoA" +
  "5AAKAw//AOQACwNB/wDnAAsDGy8A6wALAxxcAO4ADAM8LQDxAAwDHD8A8gAMAyANAPYACwMYHAAAAQoDFxMACQEJAxIOAA4BDAMQBwAUAQsDDQkAFwELAw4o" +
  "ABkBDAMOFQAaAQsDExsAKAELAwgWACwBCwMSKgBBAQwDCRMAUQEMAw4LAFUBCQMKDwBkAQkDCQ8AagEKAwQGAHQBCQMEBACCAQwDBAwAhQEMAwIEAI8BCwMB" +
  "AwChAQkDBQQApgEKAwcFAKoBCwMIBwCuAQsDDAcAuwELAx0EAMUBCgMYDADRAQsDAgwA2gEJAx0mAOMBCwMbLQDmAQoDGCgA5wEMAyEZAP8BCgMUCgAeAgwD" +
  "FwsANAIKAxEXADoCCwMdFQA+AgoDGgMARwILAx0MAEsCCQMaBwBPAgkDFQ8AXwILAw4RAGICCQMLBABjAgoDCQMAaAILAwkIAGkCCwMJCABtAgsDCQcAcgIM" +
  "AwgHAHUCCQMJDACFAgkDBwMAjgIJAwcEAJECCgMFBwCdAgoDBgcApAIJAwUGAKkCCwMABwCtAgkDAwAAsQIMAwcHALsCCwMNBADBAgkDDQcAwgIJAw0DAMwC" +
  "CQMIBwDSAgsDCQMA2gILAwgHANwCCgMKCgDoAgkDEg0A6gILAxEQAPACCQM3PgDzAgsDKhgAAAMJAx4XAAQDCQMyJwAOAwsDCwUAHAMMAxIGAD4DDAMCAABH" +
  "AwkDAQAAWAMKAwgGAF8DCwMfRQBgAwoDFksAcAMMAxYiAHoDCgMNCAB/AwkDCgcAkQMLAwsJAJkDDAMLBACdAwwDCwcAoAMKAwsHALEDDAMHAAC6AwwDDgkA" +
  "vQMMAxdDAMQDCQMKDQDTAwsDITwA2gMJAyVOAN8DCQMHDADiAwkDCQ8AAQAPA6r/AA4AEAMIGwAWAA8DCxAAIAAOAwYSACQADwMENAAnABADCgYALwAPAwYH" +
  "AEEAEAMKBwBDABADCAMARAAPAwgDAE4ADgMJBABcABADAAwAbQAOAxktAHYADgMFIQB8AA8DF0UAfQAPAxhoAIQADwMUQwCeABADAwQApAAPAwQDAKwADwMB" +
  "BQC6AA4DCAoAvQANAwoAAL4AEAMLCwDBAA4DDAMAxAAQAw8KAM4ADQMTDADSAA0DFAUA4QAPAwGpAOMADQNVQwDoAA0DGloA8AANAykYAPoAEAMgEwAEAQ0D" +
  "ERAACgEQAw0HAA0BDQMSGgASAQ0DEhYAFAEOAwshABkBDgMRCAAbAQ0DExcAKAENAwYXADwBEAMFCwBGAQ4DDQIATgEPAwoNAFkBDgMKCgBfAQ4DCgcAbQEP" +
  "AwQEAIQBDgMABACWAQ0DAwUAqgEOAwwLAK8BDQMNBwC+AQ4DFwsAyAEOAxcDAM0BDgMYKwDbAQ4DJycA3wEPAx0JAOcBDgMdAwDvAQ0DFREA9wEPAxcMAPsB" +
  "DwMQBAD/AQ0DExQAAwIQAxEMAA4CEAMcFwAZAg4DEhEAOwINAxoDAD8CDQMWFQBDAg4DGQoASgIPAxIRAEwCDwMPEQBQAg4DDwIAWAINAxIKAFwCDQMMAABi" +
  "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" +
  "TQMA/wCmA0wDBxMAqQNPAwIWAK4DTwMHAQCzA00DBwMAvANOAwgDAMIDTwMEAwAbAFEDBAAAHQBRAwMEACUAUQMEAwAoAFIDBAMAaABRA5L/AG8AUgMCAACL" +
  "AFEDAwMAngBRAwcHAKUAUAMHAwCnAFMDCAcArgBRAwoKALgAUQMMCwC6AFADDQcAvQBSAw0HANAAUQMOEgDTAFEDEwsA1wBTAxYEANgAUAMWCgDtAFIDCQMA" +
  "8QBTAwcVAPMAUwMKDAD8AFIDBQYAAgFTAwQDABABUgMIDAATAVIDBgIAGwFQAwcBAB4BUgMHDgApAVIDBgAAMgFRAwcKAD4BUQMGAwBCAVADBgMARQFSAwQE" +
  "AEkBUwMFBwBJAVEDBgsATwFQAwUDAFMBUQMGAwBzAVEDAQAAdgFTAwMDAHcBUwMDBAB5AVIDAwQArAFTAwUIALIBUAMIDwC0AVADCAMAwQFQAw8SAMQBUgMa" +
  "JADOAVEDKBsA1gFSAxwDANsBUAMbCwDhAVIDEw8A9QFRAxMZAP8BUAMNDAADAlADFhQADAJRAxYUAB8CUwMNCgA2AlMDFQ0ASQJSAwcHAE0CUAMFBABbAlID" +
  "BwgAZwJRAwcKAGsCUgMKBAB7AlIDCgcAjgJSAwYHAJUCUAMGBwCdAlEDBQQAogJTAw0MAKMCUwMLCACoAlIDCCMAqwJSAwEAALACUQMDCgC5AlIDDAAAvAJS" +
  "Aw0HAMICUAMGDAD3AlEDFxUA+gJQAwwKAP0CUgMLCgAIA1IDCRkACwNQAy2OABIDUwMQDQAkA1ADDQsAJwNTAw8HADUDUwMMBwA6A1IDDAMAXANRAwUDAHQD" +
  "UQMDBACjA1ED//8AwANQAwUEAMgDUQMHAADKA1ADBwAAGQBWAwADABoAVAMIEQAjAFYDBAAAOABWAwAUADwAVAMADQBBAFUDAP8AQgBWA///AEUAVAP//wBm" +
  "AFQD/wAAawBWAwAWAG4AUwMCDQB4AFQDAgMAewBUAwEGAI0AVgMDAwCXAFUDBgMAnQBWAwgAAKoAVgMLBwC4AFQDDRAAugBUAw0HAL4AVAMMFQDLAFYDEgcA" +
  "2gBVAy4gANwAVAMDDwDgAFQDCEsA5gBVAxURAOwAVAMIBADwAFUDBQYA9QBTAw8NAPwAVAMEEgACAVQDBQcAAgFUAwgHAA4BUwMIAAAfAVQDCQ0AKAFVAwcE" +
  "AC8BVAMFBAA1AVMDCQQAQwFVAwUEAEkBVAMFAwBMAVcDBgQAUwFWAwUJAGgBVgMBAABrAVUDAQAAbgFVAwECAG8BVQMBAAB2AVYDAQQAegFUAwMHAIkBUwMD" +
  "BgCRAVYDBAMAnQFUAwMDAJ4BVAMDAwCvAVMDBwsAuAFTAwwLALsBVAMNCwDHAVQDGwcAzgFVAyMZANIBVAMVDADWAVMDHAYA2AFVAxsXANoBVQMYEgDfAVUD" +
  "GgsA4QFWAxQHAOUBVgMJFQDvAVYDAQIA+wFVAw4HAP4BVAMQFgAFAlYDLBkABwJWAx4QACcCVQMVEgArAlQDFREANwJVAw4LADsCVgMNDwBZAlMDBwEAbQJU" +
  "AwsEAG8CVgMMDgB8AlUDCAMAgAJXAwkHAIMCVQMHAwCNAlUDBwAAkQJUAwYDAJQCUwMGBwCdAlQDBgEAoQJWAwoHAKYCVAMNBgCsAlMDAgMAugJWAxMaAMIC" +
  "VAMOFQDLAlMDBAgA0QJUAwMDANUCVQMFBADcAlQDDQkA3wJVAwkDAOICVAMSFADrAlYDFRUA8AJVAxkOAPQCUwMdFAD3AlQDFA8A+QJVAxc7AP0CVgMSFgAL" +
  "A1QDHTQADgNXAyuOABADVQMQBAATA1UDDgoAGQNUAw4CAB0DUwMNAwAkA1QDDQQAKQNUAw4HADADUwMNBABDA1UDCAQAUANVAwcAAFEDVQMHAABdA1UDBQAA" +
  "YgNWAwQEAGUDVAMEAwBqA1UDBAAAbANTAwMBAHADVAMBAwCAA1UDAP8AwANWAwcHAMUDVAMEEADHA1UDCBQAzwNVA7L/ABcAWgMQ/wAfAFgDAw4AJQBYAwQD" +
  "ACgAVwMEAwAsAFgDBwMAOgBYAwD/AG4AVwMBAgB5AFkDAwUAfgBZAwMGAJoAWAMIBACbAFoDCgYAowBYAwkDAKgAWAMKBACyAFcDDAMAugBZAw0DAL4AWQMO" +
  "BwDSAFcDFAsA1ABYAxQMAO4AWQMLAQD4AFgDCQwA/QBYAwgEAP4AVwMIBAADAVoDBwcAEQFZAwcAACEBWAMNBwAqAVkDBwcALwFYAwYEADcBWQMGBABBAVkD" +
  "BQAASgFaAwUDAEwBWAMGAAB0AVgDAQEAeAFYAwMBAJEBWAMEAACUAVkDBQAAlwFZAwQAAJoBWAMEAACjAVcDBQMAwgFZAw4PAMoBWgMUEQDTAVoDHCgA3AFa" +
  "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" +
  "GxkA4ABiAwEUAOIAZAMEOwD6AGQDDAoABAFkAwgHAAYBZQMHAwAQAWMDCQQAFAFkAwcDAB4BYQMFBwA2AWQDBQMAOgFkAwUDAEsBZAMEAABdAWMDGhsAYQFj" +
  "AwIDAGwBZAMCAwBuAWMDAQMAkgFiAwUGAJkBZAMIBACiAWIDCAsAqAFkAwYDAKsBYgMHAwCsAWEDBwQAswFkAwcAALcBYgMGBwC7AWQDBgMAwgFiAw0HAMgB" +
  "ZAMPCgDkAWIDFgwA5QFjAxUFAOgBYwMRAwD+AWIDFQcABAJiAygiAAcCYwMMPwAIAmMDAxIAGAJiAwoHACACYgMPIgAkAmIDFRgALAJiAxIPAC8CYgMQCwA4" +
  "AmMDBwgASQJkAwgEAF4CZAMSFABmAmMDDgQAdwJjAwkAAHkCYQMJAwB9AmIDBwcAfgJlAwgDAIcCZQMGBACNAmQDBgMAzQJjAx4mAM0CYQMnDgDYAmQDHQYA" +
  "5QJjAwwRAOUCZQMQFQDsAmUDDAYA9gJjAxMIAPoCZAMYDQD6AmQDGQ8AAANiAz43AAIDZAM+TAAEA2QDQmYAGwNkAxAHAB4DYwMQAwAiA2IDDQcALQNiAw0H" +
  "ADwDYwMKAwBDA2MDCAMATANkAwkAAFADZAMJBwBSA2MDBwoAXwNiAwYAAGgDZAMGAwBuA2EDBQYAdQNhAwQDAIADYwMA/wBuAGcDAwgAcABlAwUEAHUAZwME" +
  "BQB9AGUDBAMAnABmAwoGAKkAZgMLBwC2AGYDDgQAugBmAxEJAMcAZwMSCQDIAGcDEgkAzgBnAxIKANgAZgMPCADlAGcDCQEA8QBmAwcKAPMAZwMFDQD/AGYD" +
  "BgQABAFmAwgHAAoBZwMIBwANAWUDCAAAEAFmAwgFABgBaAMECAAdAWUDBQ4AIwFoAwcOACkBZwMFBgAxAWYDBQYANwFoAwMBAD0BZwMFBgBGAWYDBQcAUQFo" +
  "AwMBAFQBZgMDAQBWAWgDBAsAdgFoAwIAAHkBZQMCAwB+AWcDBAUAggFnAwQFAIoBZQMDAACWAWUDCAYArQFmAwcHALMBZQMHBAC3AWcDCAcAvgFnAwcFAMUB" +
  "ZgMNFQDJAWYDEg4A0gFlAxsRANUBZgMmLgDbAWYDHhoA3gFoAxgYAOsBZgMNBwDsAWUDDQcA8QFmAwIDAPoBZQMPIQAGAmYDCEAAHwJmAxgjACgCZgMVBQAt" +
  "AmgDDRMAMgJoAwwOADQCaAMKDQBQAmUDCAcAWQJlAwwHAFoCZwMMCgBhAmgDDhIAaAJmAw4VAG4CaAMKBQBwAmgDEAoAhAJlAwkDAJUCZgMIBwCdAmUDBQYA" +
  "oAJmAwwZALACZwMHDgC3AmUDBgcAugJlAwkHALoCaAMMBADFAmYDFBkAxwJlAxQLAMoCZQMaEQDRAmcDIQcA1gJnAxYZAOsCZQMOBQDtAmUDDg0A7gJoAwsH" +
  "APUCaAMMCgD5AmUDDxMAAwNmA0oeAAQDZwNVIwAGA2cDNlYACwNmAx4aAA8DZwMsEQARA2gDEWwAFgNlAw4MABcDZQMOCQAaA2UDEAMAGwNmAw8JACoDZwMP" +
  "EABDA2YDCwMARwNmAwgBAEsDZgMIAABNA2cDCQMAUQNnAwcEAGADZwMHBABrAGsDAwgAkwBsAwgDAJsAagMHBwCoAGoDDAAArABrAwsKAMsAaQMVBwDTAGsD" +
  "EhEA1QBqAxIDAOMAaQMAQQDmAGsDCBEA6gBqAwoIAPIAagMKAwD4AGwDDQsA+QBrAw0DAP0AaQMHBAAHAWkDBQoAGwFoAwQEAB4BaQMFAAAiAWoDCQcANAFq" +
  "AwMDAEQBaQMCBABNAWwDAwMATgFsAwMDAFIBawMCAABdAWoDEj8AZAFrAwEDAGYBaQMBAABvAWsDAQMAcwFpAwEAAIQBawMFAwCPAWoDBwcAmgFqAwcMAKIB" +
  "aAMIAwCmAWwDCwMApwFqAwoHALUBawMHBwC6AWgDBAQA3gFpAxsqAOABaQMjGADmAWoDGREA6QFrAxgUAPABaQMIEQD9AWsDFxUADwJsAwgEAB4CaQMXGAAj" +
  "AmsDHBkAKQJrAw0KADECaQMLBwA1AmsDBgcAOgJoAwYMAEUCawMIBwBNAmkDDQcAVgJpAwwMAGMCagMMBwBmAmsDDAoAawJqAw0RAG0CagMMCwBxAmsDCg4A" +
  "gQJpAwcEAIUCawMEBwCLAmoDBwQAmwJrAwYFAMgCbAMUDADPAmsDEg4A0AJqAxgTANMCawMMEQDVAmkDEyMA2AJpAxIQAO8CagMICgDyAmoDDBcA+gJpAw0I" +
  "APwCagMQDwABA2oDFkoABgNrA1dUAAcDbANcEwAKA2oDLlgAEANrAy4zABcDagMNBwAcA2sDDgMAIANrAw4JACkDaQMOBAAtA2sDDQEAMANpAw0EADgDaQMN" +
  "BwA7A2kDCwQAVQNrAwcFAFgDawMHBwBeA2sDBQIAewNqAwMHAGoAbwMICQB+AG8DAwMAgwBsAwQHAIUAbQMFAACpAG4DDgMArQBtAwwDAMMAbQMQDADKAG4D" +
  "EgkAygBtAxURAM4AbwMUBwDTAG0DFwcA4gBuAwALAOUAbgMSPgDwAG4DCQoA+gBvAwsEAAIBbAMIBAAXAW8DBQsAHAFuAwUFACwBbwMFBgAyAW8DBAMAOAFu" +
  "AwMAAEgBbAMDAABKAW8DAgMAawFtAwEDAHIBbAMBAAB0AW0DAgQAhQFuAwMAAJEBbgMFBgCWAW8DCgcAmQFuAwoEAJwBbQMKBgClAWwDBwMAtAFtAwgDALgB" +
  "bgMHBwDCAW0DCAUAxgFuAwcDAMwBbAMRBwDTAWwDFRYA2AFvAyYOAOQBbAMXFwDvAW8DDQkA+gFuAw0yAAoCbgMEBAANAmwDAwQAEAJtAwgFABECbgMIBAAY" +
  "Am4DDxYAIAJsAxoOACwCbwMLDAAwAm0DCQoAMgJtAwgEADUCbgMGAwBJAm4DDQcAVgJtAxAHAFgCbQMPBwByAm0DCAMAdwJuAwkEAIgCbQMDAQCNAm4DBgQA" +
  "jwJtAwcDAJUCbAMKBACiAm0DDgcApQJvAwoJAKYCbgMPAwCoAm0DDAcAwQJuAw8OAMQCbQMVAADKAm4DFwMAzAJvAxMRANACbAMTEgDSAmwDDQoA5gJsAwUC" +
  "AOkCbQMECQDqAm8DAwcA7wJvAwQDAPMCbQMHBQAEA2wDMGoABgNuAzN5AAsDbgM/LAAYA28DDgMAIQNvAxEMACQDbgMPAwAqA20DDgcANwNtAwsEAEQDbgMK" +
  "BgBGA24DCgQASANuAwcEAFgDbAMIAABbA20DBQQAcQNvAwQAAHQDbgMEBAB9A24DBiAAaABxAwAZAHsAcgMDAgCEAHMDBAAAjgByAwcDAJYAcgMIBwCfAHED" +
  "Cw4ApgByAw0HAK0AcQMOAwCvAHEDDAMAsQBzAxIDALMAcgMOAAC5AHEDEQ0AywByAxIKAM0AcwMMDgDWAHADDgEA2wBwAw0LAOsAcgMJCQD0AHADBwAABgFx" +
  "AwcJAAoBcAMGAwARAXMDBwMAGQFwAwUEADEBcwMDAwBHAXIDAQQAYwFxAwEDAGcBcgMCAwBrAXADAQAAgwFvAwUHAIkBcAMFBACPAXEDAwQAlwFxAwYLAJcB" +
  "cwMICwCkAXIDDAcAqQFwAwsLALYBcAMIDgC/AXMDCAcAxwFwAwoJAMoBcAMKCwDUAXMDFhkA2wFvAxUVAN4BcwMiCwDlAXIDHRQA7wFwAxIEAPQBcAMFAwD4" +
  "AXADAQsA+wFwAxgdAAECcgMCBAADAnMDAwQABgJyAwIDAAgCcgMCBAAPAnADCAQAFAJyAxEJABkCcAMSHQAjAnEDFiIAMAJyAwcMAEMCcAMLBABIAnEDEhEA" +
  "SwJwAw0LAEwCcgMYCwBSAnIDEBUAWQJyAw8HAF4CcAMQBwBpAnIDCwkAeQJvAwgHAIwCcQMJBQCcAnIDBQUApQJwAwwGAKoCcAMNBQC0AnMDCAQAvgJxAwsS" +
  "AMoCcgMUDgDOAnIDCA4A2QJyAwMAAOICcQMCBADpAnIDAgcA/AJxAwgUAAgDcwMcVAAIA3IDNpsADANzAzhiAA0DcgM1MgAfA3ADDQQAKwNxAw4HADIDcAMN" +
  "AAA0A3EDCwcATANwAwgAAFsDcAMIBABiA3EDBQQAeQNxAwMDAHsDcwMEAwCCA28DkP8AgwNyA///AG4AdAMDAQCBAHMDBAcAigB1AwYAAI0AdAMHAACtAHYD" +
  "CwkAtAB0AxASAL0AdgMVCgDCAHMDEgwAxwB2AxEAAMsAcwMPBwDRAHYDDAcA4wB1AwMEAPIAdgMLCwD5AHMDBwsAHQF2AwUHACIBdAMEAwAsAXUDAwcALgFz" +
  "AwQEADQBdgMDAwA2AXMDAwMAOwF1AwMHAEcBdQMCBABaAXYDFhgAXQF1AxUdAF8BdgMPHwBjAXUDAQMAcwF2AwIAAH8BdQMEAwCNAXUDBAcAmAF1AwgDAJ4B" +
  "dAMKBACvAXYDCgcAsgF2AwoIALsBdAMIDADGAXYDBwcA1QF0AxYLANgBdgMdEQDaAXQDIBsA3QF2Ax4KAN0BdAMdDgDnAXMDHyoA7QF0AxQJAO4BdAMUCQD4" +
  "AXMDAz4ACgJ1AwYEAA4CdQMKDwAWAnUDERUAGgJzAxoEACYCdgMLBwAuAnMDCQcAMAJ1AwQGADgCdgMFAwBCAnQDDAwARQJ0Aw0KAEgCdgMQFgBTAnMDDgkA" +
  "YwJ1AwwSAG4CdgMKEAB5AnQDCAMAfQJ1AwcDAIoCdAMHBwCNAnYDCgQAjwJ2Aw0HAJ4CdAMLHwCmAnUDEAoArgJ2AwMDAMMCcwMOCwDJAnQDFAsAzQJ2AwkJ" +
  "ANYCdQMEBwDiAnYDAwIA7AJ1AwIEAO4CdQMDAwD1AnMDAwQABAN2AwcJAA0DdgNIWwAQA3MDNxIALgN1Aw0CADQDdQMMAAA8A3YDDAQAPwN1AwsDAEIDdAMJ" +
  "AwBdA3YDBwMAZAN0AwUDAGgDdQMFAQBtA3MDBgEAawB3AwgHAJoAeQMKBwCfAHkDCQMAoQB4AwwHAKMAeAMKBwCpAHoDDAIAtwB5AxIMALgAeQMPDwC9AHkD" +
  "DAcAvwB5AxAOAMsAdwMQBwDRAHgDDgcA4AB3AxMfAOQAeQMCOgDoAHgDCAcA6QB4AwgEAAkBeQMFAwANAXkDBQYAEgF4AwUAACABeQMEBwAuAXkDBAQAMwF6" +
  "AwMAADkBeQMDAAA9AXkDAgcAPgF3AwMDAEgBegMEEQBLAXoDBA4ATQF5AwkHAF0BdwMSDABfAXoDDR4AYwF5AwEAAHkBeQMDAwB/AXYDBAAAigF5AwQJAIwB" +
  "dwMDBwCPAXgDBAQAkgF5AwcFAJsBeQMKCQCiAXkDCAkAqAF2AwoEAKsBeAMLAwC4AXgDCQQAwQF6AwgEAMQBeAMIBwDGAXgDBQcA1AF3AxABANcBeQMVFwDa" +
  "AXkDFQ8A5wF4Ax4RAPkBdgMURQD+AXoDCQMA/wF5AwQHAAwCegMIDAAbAngDFw0ANAJ5AwULAEkCeAMPFwBcAnkDDgoAXwJ5Aw4LAGgCdgMJCQB0AncDCAgA" +
  "fQJ6AwcEAIkCegMHCACKAnkDBwoAkQJ4AwkOAJgCegMLCgCdAncDDBkArQJ4AwceALoCeQMHAQDAAngDCQUAygJ3AxAaAM0CeQMJFQDVAngDBg4A2wJ3AwYP" +
  "AOgCeQMHDwD9AnoDBBIABwN3Aw8bABEDdwMmcwArA3gDCwQARAN2AwwFAEwDeAMKBwBNA3oDCwQAVAN5AwoEAFoDdwMHBACBA3oDB0kAbQB6AwYOAHAAfQME" +
  "BQB7AHwDBgUAgQB9AwQCAIIAegMEBACKAH0DBwMAqwB9Aw4HAK4AewMRCwC2AHwDDwwAwAB9AxERAMEAfQMREQDhAHwDDB8A5AB7AwUaAOYAfQMfKQD3AHoD" +
  "CAkA+QB9AwgHAAYBewMFBwAQAX0DBwsAHAF7AwULACMBewMEBAApAX0DAwAAMAF7AwMDADsBfAMEAABCAXwDAgEARAF8AwEOAE4BewMHBABXAXoDBgYAWQF8" +
  "AwQFAFsBewMUJQBeAXwDICAAYgF7AwINAGoBewMBAgB6AXwDAwMAewF9AwMDAIIBfAMFAACEAXwDBAMAigF9AwQAAIsBegMEBACTAXsDBwQAmwF7AwgDAKoB" +
  "ewMHAwCwAX0DCQoAtQF6AwoEALoBewMJCADLAXoDCAMA0QF8AwsSANUBfQMOCgDYAX0DFAoA2wF6AxwOAOEBewMlKgDiAXwDHxkA5QF8AxsIAOkBegMeHgDr" +
  "AXoDIBkA7gF8AxEMAPgBfQMiCwD9AXoDCQMAAAJ6AwMDAAYCfQMEAgAKAnwDCAsAGgJ9Aw8NACECegMODAAlAnoDCwMALQJ9AwcDAD0CfQMNCgBJAnsDFA4A" +
  "SgJ9AxEEAFECfAMRCQBXAnwDDQ4AWQJ9AwsAAF0CewMIDgBjAnsDDQYAZgJ8AwgEAG4CewMQBQB0An0DBwcAfwJ6AwgEAIgCfQMHBACQAnwDDAkAkgJ7Aw8L" +
  "AJYCewMMCQCvAnsDAwgAtQJ8AwYDALcCfQMFDQDBAnsDAxIAyAJ8Aw0fAM0CfAMUIQDVAnsDFDQA1wJ7AxEvANwCewMLHQDkAn0DEScA6AJ9Aw0fAPACewMS" +
  "EwDzAnoDCyMA9wJ6AwcTAPgCewMFFQAGA30DAwgACQN7AwgLAAsDewMKDQARA30DOLYAIAN6AwwHACQDfQMOBwA9A3sDCgcAQQN9AwoEAEUDfAMJAwBIA3oD" +
  "CwcAWwN8AwkDAF4DfQMIBwBlA30DBwMAaAN9AwcHAHADfAMHBAB3A3wDAwAAegN7AwUGAGUAfwMAAgB3AH4DBgMAfwCAAwUFAIMAfwMHBACOAH4DBwUAkQCB" +
  "AwYHAJUAgQMLBwCXAIADCgcAmQCAAwkSAJ4AgAMMBACgAH4DDAMAowB/AwwDAK0AgAMTAACzAIADDwsAugCBAw8HAMEAgQMOAwDRAIADCw4A2wCAAwoEAN8A" +
  "gAMMCgD4AIADCQcA/gB/AwcLAA0BfwMFAAASAX4DBwQAHQF/AwUDACYBgAMEBAApAYADBAMAMwF/AwMAAD8BfwMEAQBLAX4DCAMAWAGBAwQHAFoBfwMKNQBd" +
  "AX8DFRQAagGAAwEBAHYBfwMCAAB2AYADAwIAfQF+AwQDAIkBfwMEAwCPAX4DBQMAlAGBAwYEAJkBgQMHAQCuAX4DDhEAswF/AwsGALUBgAMMBwC6AX8DCQEA" +
  "vAGAAwsGAMsBgAMIBwDNAX8DBgQA/AF/AwQUAAsCfwMMBAAeAn8DCwwAIQKAAwsHACQCfgMICgApAn8DBgcANgKAAwsHADoCfgMNEQBAAn8DEw8AQAJ+AxQD" +
  "AE8CfwMSBwBUAoADEQcAWwJ/Aw4EAGUCfwMJAwBmAoEDCAcAagJ/AwgHAG8CfgMKCQB1An8DCAQAegJ+AwgEAH0CgAMHBAB+An4DCAQAiAKAAwcHAIoCfwML" +
  "CwCOAoADDQcAkwKBAw4HAJ4CfgMLAwCpAn8DCwYAqwJ+Aw4LAMYCfwMKDQDKAoADESMAzwJ+AyUoANQCgAMkBwDaAoEDJwsA3QJ/AyAnAN4CgAMhDQDkAn4D" +
  "FxQA6QKAAxUPAO4CgAMYEwD0An4DEgkA9gKAAx0SAPkCgQMVDAD9An4DChEADgN/Aww1ABEDfwMotAASA38DKLQAFgN+AwwJAB8DfgMLDgAhA4ADCwcAMAN+" +
  "Aw4EADEDfwMNBwA0A4EDDQoANwOAAwsAAEgDfwMIBwBQA38DCQMAUQOAAwkAAF4DfgMIBABlA34DBwMAbQOBAwcEAHcDgQMFAACAA4ADGRYAaACEAxIlAHkA" +
  "ggMGBQCHAIIDBwAAiwCEAwcDAI0AhAMICACSAIMDCgQAlQCCAwsJAJYAhAMKFgCrAIIDDgQArQCBAxEKAK8AhAMOBwC3AIIDEBYAuwCCAxAHAL0AhAMPBwDM" +
  "AIEDDAMA0ACDAwoEANkAggMMBwDbAIEDCgMA7gCEAwUQAP4AggMHAwAGAYQDBQQADwGCAwYHABkBgQMFBgAbAYQDAwAATgGDAwUDAFwBgQMYGAB0AYQDAQMA" +
  "jQGEAwQDAJEBggMEAwCXAYIDBQQAnAGEAwgKAK8BgwMLDQCxAYIDCwQAvwGEAwoRAMkBgwMHBwDMAYMDBwQA1gGDAwgIANoBggMODgDlAYIDIQoA5wGDAyMm" +
  "APQBgwMRDQD2AYQDGiAA+QGDAwcpAPkBgwMHKQACAoEDBQMAAwKEAwcEAAwChQMQCQANAoIDEhEAGgKCAw4MACAChAMICQApAoMDBgMAOgKDAw4RADsCgwMQ" +
  "FgA/AoQDFwoAQQKDAxYXAEoChAMRCwBMAoMDEgwAXQKBAwgHAGICggMIBwBrAoQDBwsAdgKDAwUEAHoCggMFAAB+AoQDBwcAiAKDAwsAAJACggMPAwCVAoID" +
  "CQwAngKCAw0DAKICggMLDACtAoQDAxUAwgKDAwMEAMYCggMGCQDOAoIDKTkA0wKCAykLANcCggMoEwDdAoQDJQ4A5QKBAyYOAOoCgwMeGQAHA4UDCBcADAOF" +
  "AwcNABEDggNFWgATA4MDDlkAFgOCAwwCACcDgwMMAwArA4EDDQ8AMAOCAw8HADIDhAMNBwBDA4MDCwMATgOCAwsDAFoDggMHBABgA4QDBwMAZgOCAwUEAHcD" +
  "hAMHAAB7A4MDCA4AfwOCAxUYAGUAhQMgTgBqAIgDEhAAcQCIAwUDAH8AiAMHCwCDAIUDBwsArgCFAw8DALAAhgMODgC1AIYDDgMAuACGAw4TAL0AhQMMCQDA" +
  "AIUDEAcAwwCFAw8HAM4AhgMPEQDgAIYDCwoA5QCGAwIkAOwAhwMEFgAEAYcDBwAADgGHAwUIABwBhgMFAwAgAYYDBQQAIgGFAwQBAEEBhQMEEQBDAYYDBAcA" +
  "SwGGAwUHAEwBhwMFAwBQAYgDBAAAWQGHAwgzAFsBhgMXBwBcAYcDFwsAawGGAwICAG0BhgMCBwB6AYgDAwAAhwGHAwUAAJkBhwMIAwCeAYgDDAMAoAGGAwwH" +
  "AKYBhQMLDQC4AYUDCgcAvQGHAwoGANcBhgMIBQDbAYgDCwcA5QGIAyQOAO0BhwMbDgDwAYcDEBcA9gGHAyAZAP0BiAMEBAD+AYYDBQgALAKHAwoIAC4ChwMM" +
  "BgA1AoYDDhMAPgKGAxcYAE8ChwMQEwBUAoYDDAoAWwKHAwoNAF0ChwMFBABsAocDCQwAgAKHAwcEAIIChgMGBwCRAoUDDhEArgKIAwIAALMChwMBBACzAogD" +
  "AwUAvgKFAwMFAMIChQMCBADNAoUDGCcA1gKFAywgANcChQMtEQDiAocDJDEA5AKGAyAcAOcChwMcDADqAocDIC4A7AKFAxocAPwChQMXCQAHA4gDDgcADgOF" +
  "AwwRABgDhwMLDQAZA4UDDAMAKgOFAw0HADsDhgMKCwBFA4UDDAkASAOIAwoDAFoDhwMHAABcA4cDCAAAXQOHAwgDAGMDhgMFBAB7A4cDCg4AfgOFAw0MAHsA" +
  "iQMFBgCfAIsDDQcAowCLAw0HAKYAiwMMBACqAIkDDwcArQCKAw4LAK8AiwMOBgC2AIsDDAcAuwCIAwwKAL4AiQMPCgDCAIsDDAMA0QCLAwwLANQAigMLCQDY" +
  "AIoDCwQA3QCKAw4FAOMAiQMIEgDlAIkDBQYA5gCKAw0bAOkAigMUGwDyAIkDBwMAAgGJAwMDAAkBiQMEAwAPAYkDBQYAHQGKAwQEADABigMDAABNAYgDBQMA" +
  "VQGKAwMBAFgBiwMFKQBtAYoDAgMAeQGLAwQDAH4BiwMEBwCVAYoDBQYApAGIAwsJAK0BiQMLAwDKAYoDCgQAzgGIAwYEANEBiwMIBADSAYgDBwQA3wGKAw4J" +
  "AOEBigMQCADqAYoDGyIA8wGKAxIRAPYBiQMOQgD4AYoDChQAAgKKAwgDAAgCiAMLAwAKAooDDQ4AFgKKAwwKACMCigMHAAAlAooDBwcAMwKLAxURADYCigMO" +
  "DgA7AooDFBwAPQKMAxQbAD4CiQMWFgBLAooDCwsAVAKKAwkEAF8CiwMIBwByAooDCAcAigKJAxAOAIwCiwMPAwCQAosDEwkApwKJAwsHALgCiQMCAADLAooD" +
  "AAQA1AKJAxYzANgCiAMkDgDdAokDKBoA4wKJAykcAPACiwMkAwDyAosDHyIA/QKKAxAHAAcDiQMQEAALA4kDCwgAEwOKAzBeAB4DigMMBwAmA4kDDAcAKQOL" +
  "AwoAACwDiQMMBQAuA4oDDAcAMAOJAwwEADgDiQMMCwBBA4sDCgQARQOLAwsDAEUDiQMLCwBKA4gDCwcATAOJAwsEAE0DigMKCwBUA4kDCwUAcgOJAwcEAH4D" +
  "iwMPGQCAA4kDGBMAhQOLAwD/AG4AjgMKAgB2AI8DBgsAlQCPAw0HAJYAjwMNAACZAI0DDAcApACMAwwDAKwAjAMNDgCvAIwDDAMAuACMAw4HAL4AjQMMBADJ" +
  "AIwDCwcAygCMAwwHANYAjQMLBgDaAI4DDwoA6QCNAwoYAPcAjgMGBgD/AIwDBAYAAQGPAwQOAAoBjAMDAwA6AYwDAwMAPwGMAwUUAEABjQMEBABPAYwDBAAA" +
  "UgGNAwQEAF8BjAMPBABhAY0DEQoAgwGOAwQBAIQBjQMEAwCMAY8DBggAlQGMAwYEAKkBjwMLAwCpAY0DCwkArgGPAw0PALEBjAMLBwDAAY0DDg8AyAGMAwwA" +
  "AMkBjgMKAgDdAYwDCxUA4wGPAxQKAPABjQMcFQDyAY4DERQA9wGNAwoIABoCjwMIAwAdAo4DBQkAIgKNAwcHADcCjQMSEgBUAowDCgcAWgKNAwgDAGQCjQMI" +
  "BABrAo4DCAcAcQKPAwcJAHQCjwMKDACHAowDEAMAoQKNAwkHAK4CjQMBAwCyAo8DAgMAtgKOAwEDALkCjgMCAwDBAowDAQAAwwKOAwADAMYCjQMDAwDVAo4D" +
  "CBUA2gKPAxAoAOICjgMdHgDvAowDIQwABgOOAxAFAAwDjQMRFQAQA4wDDgkAEwONAy9LADADjgMMAwAwA40DDAAAQQONAwsKAFADjgMLAwBdA48DCAMAYAON" +
  "AwcEAGgDjAMHBwBrA48DBwMAhgOOAwD/AGcAkQMYDwBqAJADDx0AbgCSAwoEAG4AkQMIBwB7AJIDCQMAgACQAwgJAIMAkAMICgCFAI8DBwUAngCRAwwDAKYA" +
  "kAMOEACqAJADDgwArgCPAw0DAK4AkgMMBACyAJADDAcAuQCQAwwHAMoAkAMMBgDOAJEDCwcA2gCPAw4IAP0AkwMGBwD+AJEDBgkAAwGQAwUDAA8BkgMEAQAa" +
  "AZADBAMAIQGSAwQAADQBkAMDAAA6AZEDCQ4APgGSAwUEAFUBkQMEDgBZAZEDGD4AXgGQAxcRAGQBjwMQEwBzAZIDAgAAegGQAwMHAH4BkwMEAACGAZADBQQA" +
  "jgGSAwgDAJIBkAMHBwCVAY8DBwkAmgGRAwgDAJ0BkAMIAwC9AZEDDg4AyAGRAxEMAM8BkgMMDADeAY8DCgAA5AGSAw4KAOoBkgMVBwDyAZIDEg8A8wGSAxMb" +
  "APcBkgMFBgD+AZADCAUADwKRAwoIABsCkAMIBwAsApIDEQcANwKRAxERAD0CkAMQBwA+ApIDEgQARAKSAw4HAEsCkAMMDwBQApADDAsAUQKSAwsEAFQCkAMK" +
  "CwBeApMDCgcAawKQAwoDAHACkgMIBwB9ApADCQsAiQKPAxIWAI4CkwMUCQCRApIDCQsAtQKQAwEDAL4CkAMCAADDApIDAQAAzAKSAwEAAOICkAMQJADnApAD" +
  "JjQA9AKSAyUHAPsCkAMXFAAJA5IDF0IADAOSAyMrABADjwMPHAAvA48DDAcAOgOQAwkRADwDkwMNBABAA5ADCwcARQORAwsAAEsDkgMLBwBNA5ADCwMAUQOS" +
  "AwsEAFIDkgMIAwBVA48DCAQAWQORAwkAAGMDkgMIAABmA5IDCAMAaQOQAwgHAH8DkgMTLgCHA5AD/xgAYwCVAwBTAGUAlgMYXABpAJMDGCAAawCUAwsTAG0A" +
  "kwMLDwB2AJQDBwMAggCVAwgDAJQAlQMMBgCeAJQDCQcAxACWAwsEAMcAlQMNAwDNAJYDDAMA0ACWAwoDANgAkwMOCQDkAJMDChQA8QCUAwULAPoAlQMGBAAR" +
  "AZYDBAMAEwGWAwUEACsBlQMDAAAzAZYDAQkANAGWAwEQADkBlAMIDgBBAZYDBAMARwGUAwUEAFgBkwMPPgBfAZUDERoAZgGVAwoSAG8BlQMCAACCAZQDAwsA" +
  "jAGUAwUIAJkBlAMIAwCvAZYDDgoAwAGWAw0RAMUBlgMREQDaAZUDCAsA4gGVAwYAAOgBkwMUFgDxAZQDEhUADwKVAwcDABMClQMIBwAdApMDCAAAIgKTAwwB" +
  "ACgClQMMDwAtApYDCw4AMQKTAxALADUClAMODgA4ApMDFBQAOQKWAw8IAFcClgMHCQBcApQDCAoAYAKVAwgEAGUClAMKAwBqApYDCwkAbgKVAwcDAHAClQMK" +
  "BAB4ApMDBwMAhAKWAxAEAI0CkwMRAACmApQDCQMAtQKTAwIEAMEClQMBAADTApYDAQMA3QKVAwIGAN8CkwMDBQDnApQDCxsA6gKTAxc5APMClAMkEgD1ApUD" +
  "IyQA+AKTAyUnAP0CkwMpRAADA5YDSHcABwOTAx08AA8DkwMlCwAiA5YDCwEALQOUAwwIAC4DlAMMCAA4A5YDDAMAQAOTAwsDAEIDkwMLAwBDA5UDCwAAWgOV" +
  "AwgDAF0DlAMIAAB7A5MDCwcAhgOTAwD/AGYAmQMoLgBvAJcDCgYAdwCXAwgEAH8AlwMIBwCGAJgDCAAAiACYAwgEAIkAlwMJAwCKAJcDBgMAkgCZAwwHAKIA" +
  "mAMKCQCpAJcDDAcAtQCYAw4JALsAlwMMAwDBAJkDCAgA0QCYAw4DANEAmQMNBADTAJgDCQQA3QCWAwwHAOAAmQMMBADpAJoDDQkAAQGWAwMBAAYBmgMGCgAM" +
  "AZYDBQYAGwGXAwQDADQBmQMJBAA2AZkDCAcARAGZAwQHAGgBmQMIAwCRAZkDCAkAlwGZAwcDAKIBlwMKBACuAZoDDAcAvgGZAwwMAMMBmAMNCgDFAZkDEBEA" +
  "xgGXAw4MAMgBmAMOBADUAZkDDgcA6wGZAwsDAPEBmAMTAADzAZcDCgoAAAKZAwsDAA8CmgMHBwAXApcDCgcAHwKZAwgEACAClgMMCgApApcDDgcALAKXAxEH" +
  "AD8CmQMMDgBFApcDDRMATAKaAwgHAFICmAMLBgBlApcDBQcAaQKXAwkAAIcClwMSBwCwApcDAQMAtwKXAwAEALsClgMBAADiApcDAQMA7AKXAwURAAEDlwNM" +
  "DgAEA5kDVDUABwOZA0ksABIDlgMsIgApA5cDDAcAKwOXAw4EAD4DlwMNAwBDA5kDCAcATQOXAwwDAFoDmQMIBABoA5cDBwcAcAOZAwkAAH4DlwMNCACCA5kD" +
  "OGkAgwOXAzYvAIUDmQMAEwBhAJoDBHUAZgCcAxxVAGwAnAMMRgBuAJoDCg4AdQCcAwgEAIgAnQMJAwCLAJsDBwcAjwCdAwsDAKUAmgMKDACtAJsDDQcAsgCd" +
  "AwwLALIAmgMLBwDEAJ0DDAQAxgCcAwsLAM0AmwMNAADUAJsDDAcA4ACaAwwDAOMAnAMMDADkAJsDChMA6ACbAw0VAOsAmwMLBgDvAJ0DCwQA/gCcAwUDAAsB" +
  "nAMGCgANAZoDBQAADwGdAwUAABUBmwMHBwAeAZoDBAMAJgGbAwQJACYBmgMDBgAqAZsDAgcALwGbAwIWADIBnAMJBQA8AZwDBwcAQwGcAwQEAEkBnQMEBwBZ" +
  "AZwDGQoAcQGdAwQEAHgBnQMFAwB5AZsDBAcAewGaAwYFAIUBmgMEBwCYAZwDBwMAmQGcAwgLAJ0BnQMLCgCiAZwDCAQAqgGcAwsJAMUBmgMRAwDMAZ0DDgwA" +
  "3QGcAw0OAPgBnQMz/wD8AZsDBAcABAKbAwkOAAsCnQMJCgASApsDCxYAGQKbAw0DABsCmgMNAwAlApsDEgQAJwKbAxMAADcCmgMUEgA8ApwDDgcAPgKcAw4H" +
  "AEcCnAMMEQBYApsDCwgAcQKdAwoLAHQCmwMIAwB0ApwDCA0AfQKaAwoHAIICnAMQAwCJApsDEwcAkwKaAwcGAMMCnAMGCADKApsDBQwAzQKdAwULANYCnQMH" +
  "GgDaApwDBRoA6QKcAwEDAO4CnAMDBQDxAp0DCA4A/AKbAxwSAP8CnAMsEgD/ApwDITIAAwOaA0NiAAgDnAM9OAALA5oDRzIADwObAzMiABADmgMyLQATA5sD" +
  "JhAAFgOcAwsJACYDnQMKAwAnA5wDDAMAKgOdAwoEADIDnQMNDgBBA50DCwMATAOcAwsCAFgDmgMIBABjA5sDBwAAZQOdAwkLAGYDnAMJCwBrA5oDBwMAfwOb" +
  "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" +
  "A6gDCgcAOQOpAwkDAEADqwMMBwBCA6kDCAQARAOpAwwAAFUDqQMFFgBYA6gDAwcAWgOpAwokAGoDqgMKAwB3A6kDDQUAfgOpAxUMAIkDqQMAAACKA6kDAP8A" +
  "WgCtA///AGIArQMaBwBlAK8DFgUAaQCuAw8HAHIArwMLBwB5AK0DCwcAfgCtAwwDAIAArgMNBACIAK4DBh4AjACsAwsLAJ4ArgMLAwCgAKwDDAQAtACtAwwR" +
  "AMsArAMMBwDRAK0DDgAA2ACvAwwAAOUArwMNBwDrAK0DCwsA7QCuAwgDAPEArgMKBwD3AKwDCgQA/QCvAwcLAAMBrQMIBwANAawDBQMADwGsAwYEABIBrwMF" +
  "BQAXAa0DBQMAHAGsAwUEADMBrgMHBwA6Aa4DCBEASgGsAwgOAEsBrQMFDABWAa4DEzwAWAGtAxQKAFsBrwMUCABjAa4DDQgAZgGuAwsHAGsBrQMLCABtAa0D" +
  "CQQAcAGsAwgLAHYBrgMFBAB5AawDBQMAkAGvAwsNAJIBrwMLDQCXAawDDAwAmQGuAwwKAKQBrwMSBwClAawDEA4ArgGsAwwPALcBrAMPAwC4Aa0DDxAAvAGt" +
  "AxIKAMABrwMOCQDGAawDDxUA3AGsAxQXAN0BrQMPFQDmAa0DHCsA6QGtAyEHAPABrgMMAwD0Aa0DAx0A9wGuAwgwAPsBrgMHEQD8AawDGDgAAwKtAzT/AAkC" +
  "rQMWCgAZAq4DFwwAGgKtAxQHACICrAMQCQAoAq0DEAsAKgKtAw4OAEQCrAMMFQBHAqwDExEATAKtAw4LAE0CrQMQCwBYAqwDEg4AXAKtAxERAF4CrQMOEgBg" +
  "Aq4DDQMAcAKuAw4JAHICrgMTEgB2AqwDFxIAgQKsAxAUAIMCrAMSCwCHAq8DFQ4AigKuAwoKAKMCrAMKIgCoAq8DCQwAqgKtAwcEAMICrAMMDADRAqwDDBEA" +
  "1gKtAxQZANsCrAMVHQDdAq0DHxYA3gKuAyAJAOoCrAMjEQDsAqwDICQA8AKtAx8dAPUCrAMnCgD+Aq4DDQgAAAOtAxcOAA8DqwMYKgAPA6wDGCoAJQOtAwoH" +
  "ACgDrAMKBgA0A6wDDAgANQOvAwoEADgDrQMLBwBNA6wDCBIAUAOsAwwqAFIDrQMSBABYA60DEBoAXAOsAwgdAGUDrwMKBABtA6wDCgQAcQOvAwkDAH0DrAMS" +
  "EgBdALADDGQAZQCxAxcNAJYAsgMLCwCZALEDDQMAnwCwAwsHAKEAsQMMDgCkALIDCwcAqgCyAw0HALkArwMNCgC6ALEDDAcAvACyAwoLAMMAsQMNAwDYAK8D" +
  "DAAA3wCxAxAOAOsAsQMIAwD5ALIDCAkABAGxAwcHAAsBsgMHAwAVAbIDBQQAIgGxAwUAAD8BsgMNDgBQAbEDBQUAVAGvAwQNAFgBsQMaGQBbAbIDFBMAXgGw" +
  "AxIdAGEBsgMVDgBkAbIDEBYAagGwAw0KAG8BrwMICgByAbADCAcAfAGwAwYAAI0BsAMICQCPAbADCgcAlAGwAwoJAJkBsgMRAwCcAbIDEBQAnwGwAxAfAKAB" +
  "rwMLBwCpAbADDhQAqgGvAxEEALIBsgMNBwC0Aa8DFwoAvgGyAxQTAMQBsQMVEQDMAbIDFgMA0gGyAxUOANgBsAMYDgDdAbEDFwcA4AGvAxsHAOUBsgMcFQDx" +
  "Aa8DEBkA9wGwAwg3AP8BsgMylQABAq8DGv8ABAKwAwf/AAUCrwMNSgAaArIDGxQAGwKvAxAOAB4CsAMSHAAiArEDEg8ALAKwAw8ZADMCsQMSHQA2ArIDExYA" +
  "OAKwAxMIAD8CrwMRBwBCArEDEAcARQKwAxMDAEYCsAMSBgBPArADERQAVgKxAxARAF8CsgMRDABiAq8DDQ4AZAKvAwwWAGcCsAMOCwBsArADDgwAcQKxAxAT" +
  "AHQCsAMTDgB5ArEDDwkAfwKwAxcbAI8CsgMECACoArADCgQAsQKwAwQFALICsQMIBwDBArEDFRsAxAKwAxIeAM8CsQMSBwDRArADGQQA0gKvAxUHANUCsQMX" +
  "FADdArEDGgsA5wKwAx8HAOkCsAMhFgDwArEDIxEA9QKyAw8WAPoCrwMLBAD9ArEDCwEABAOyAxELAAcDsQMMAAAQA7IDFyMAGAOxAwoEACADrwMKBAAnA7ID" +
  "CgMALQOxAwoEAD0DsgMKAwBGA68DDAQASQOxAw4IAE8DsQMKDwBoA7EDCRMAcwOyAwwDAHUDsgMLCgCEA7ADIQIAjAOwA///AFwAtAMAEABqALMDEA8AcQC2" +
  "AwwOAHYAtAMLBwB5ALYDDQkAfAC2AwgRAIIAtAMLDwCGALQDDgMAkQC0AxIZAJQAtgMTIwCiALQDCBMAvwCzAwkOAMQAtQMMAADKALYDCgUA1gC0AwwAANoA" +
  "tAMMBwDkALUDDQMA5wC2AwgOAOkAtAMKCgDyALYDCAsA+AC2AwYHABEBtgMFAwAVAbMDBAMAGQG0AwQAADMBtgMFAwA+AbYDBQcAQQG2AwoDAEgBtAMICgBL" +
  "AbQDBAYAUQG0AwYHAFcBtQMZFQBYAbQDEQMAWgG0AxIOAF0BtAMTAwBgAbUDEAsAYgG1Aw0XAHEBtQMICQB/AbYDCQMAgAGzAwgOAIIBswMIBgCJAbMDCgQA" +
  "kQGzAwoMAJMBtAMLBACfAbUDEQMAoQGzAwwXAKUBtAMQCgCvAbUDEAsAsgG0AxEPAMIBswMRFADFAbQDFQQAzgG0Aw8MANQBswMaEQDZAbQDGwwA2wG1AxQD" +
  "AN4BtQMWGQDjAbYDICwA5wGzAx0OAOwBtQMaEgDuAbQDDRQA9wG0AwUuAPgBswMFGQD5AbUDAxUA/QG2AwErAP4BswMPRgAFArMDHCYADQKzAyEPABMCtQMf" +
  "DgAYArMDHggAHgK0AxYDACwCtAMQIgAzArQDEgsAOgK1AxQUAFUCtQMODABgArMDEBEAZAK1Aw4DAHECtgMSGgB2ArYDEgsAdwK0AxYDAIICtAMREACEArQD" +
  "Eg4AiQK0Aw0OAIwCswMHDACUArUDBwMAnwK1AwoHAKcCtgMHAACzArYDBgkAtwKzAw0OALsCtgMPCgC+ArYDDQwAzAK1AxQHAM4CtgMXBwDRArYDFxcA2wKz" +
  "AxgcAOACswMfGgDiArUDKREA4wK1AyMRAOkCtQMnFgDtArMDJRwA7wK1AxkzAPICtgMGHwD9ArYDDggAAwO1Aw4GABYDtAMKBAAdA7UDCwYAIgOzAwsDACgD" +
  "tAMKAAAvA7UDCwMAMwO0AwsAAEEDtAMKCgBNA7YDFAoAUgO1AwsFAFUDtAMNFgBcA7UDCQwAbgO0AwoIAHEDswMKBABzA7UDCwMAeQO2Aw8AAHoDtAMNCQCA" +
  "A7MDGBkAgwO1Ax0FAGMAuAMTAwBnALgDFgYAeQC5AwkKAHwAtgMKCACIALgDDAQAnQC5AwwOAKEAuQMLAwCnALkDDQMArgC4AwwHALUAtwMIBwC8ALcDDAUA" +
  "xgC4AwwRANoAugMLAADmALgDCwYA7QC5AwoEAO4AuAMIBAD+ALkDBwMABwG5AwcDAAkBuAMHBAAJAbkDBwQADwG3AwYEABEBtwMFBAAVAbYDBgQAHwG5AwQH" +
  "ACIBuAMEAABBAbgDCAMAVwG5AxsrAF8BuQMREQBpAbYDDgsAbwG5AwsKAHsBuAMIBQB/AbYDCQQAhQG5AwoSAI0BuAMLBwCTAbgDDAkAlAG2AwgEAJ8BuAMN" +
  "BACuAbgDEgcArgG4AxIRALABuAMOCgC0AbYDDhIAvgG4AxEZAMMBtgMPFwDEAbgDFxYA4gG2AyAsAOcBuQMbFwANArYDHxoAFwK3AxsIABsCtwMXDgArArcD" +
  "FhIAMwK2AxAIADcCuQMRCgA9ArgDFAcARAK5AxEWAEkCtgMRDwBSArkDDQkAYAK5AwwDAGICtwMOCQBkArcDDgcAaQK5AxEJAGwCuQMUCQCGArkDCw0AiAK3" +
  "AwcNAJQCtgMGBACgArcDDQgAowK3AwIZAKkCuQMDCACuArYDBQMAtAK4AwYRALcCtwMPDQC5ArYDERUAxAK5AxMLANsCuAMmIQDjArkDHScA6gK5AxAhAO0C" +
  "tgMVJgDyArcDBwMABgO5Ax4lAA0DtwMSEgAQA7cDIh4AGAO4AwoMABoDtwMKCAAhA7gDCgYAKgO5AwsDADwDuAMKDABTA7kDCwcAWwO2AwoDAHwDtwMSCgB/" +
  "A7kDExkAgQO3Ax0dAIkDuQMhCACMA7YDAP8AXQC8AxwpAGIAugMVAwCCALsDCwAAhQC6AwwHAIcAuwMMDQCUAL0DCAkAnwC8Aw4PAKMAuwMMDgCoALsDCwYA" +
  "qwC7AwwEAMAAvQMKCwDDALsDCwkAyAC9AwsEAMsAvQMLBwDPALsDCwAA0gC6AwwLANMAvAMLDADdALoDCwsA4AC6AwwDAPYAuwMKBgD3ALoDCwYA/QC7AwgD" +
  "AAIBugMIAwAFAb0DBgMAEAG6AwYAABEBuwMGAAAYAboDBAMAMAG8AwUHAD0BugMDGAA+AboDAg8AUwG9AwUPAFgBugMXIQBZAbwDDw4AdgG8AwcJAIMBvAMH" +
  "CwCEAbsDBwsAiQG8AwoFAI8BvAMKDgCQAbwDCgQApQG6Aw4LALkBugMVIQC9AbsDEhQAwAG8Aw4SAMkBugMVIADTAboDFxAA3wG7AxYcAOUBvAMkGADtAboD" +
  "DgcA8gG7Aw4UAPkBugMTFAD+AbsDGygAAQK8AyMSAAQCugMiDwAGAroDIhkACQK9Ax4UABsCvAMXIwAjArwDFBEAJAK7AxEbADECvAMTFgBKArsDDwcAUQK8" +
  "AxAOAFUCugMOBwBeAroDDwcAaQK7AxEHAHACugMSDABzArsDERgAdQK9AxoWAHcCuwMbDwB5ArsDFgkAhAK7AwwAAJMCvAMHAwCYArsDCAAAuQK8Aw4XANAC" +
  "vAMhDgDTArsDHSQA4gK6AyNAAOUCvAMNDADtAr0DCgcA7gK8AwoMAPwCvQMNBwAFA7sDLUAABgO6Ayo5ABMDvAMobQAoA7oDCgMAOQO8AwoHAFcDuwMJBwBj" +
  "A7sDCAQAawO7AwkBAG0DuwMJAwBwA70DCQcAdAO8Aw4GAIADvAMYGQCIA7oDHxoAWwC9AwAIAGUAvgMYBgBuAL4DDQcAdgC+AwwDAHkAwAMKBwCMAMEDDQsA" +
  "lwDAAxARAKoAvgMLBACyAL0DDAIAtAC/AwsHALYAvgMLAgC6AMADCwMAvQDAAwoEAM0AvgMKAwDUAL8DDQQA3QC/AwoaAOUAvQMPAwDrAMADCw8A+QC/AwgD" +
  "AAcBvgMHAwAOAcADBQcAIgHAAwMAADIBvgMHBwBEAb4DBQYASQHAAwYHAFsBwAMTBgBdAb8DDyIAYAG+Aw4OAGEBvgMSDgBnAb0DEBQAbQG/AwwLAHEBvwML" +
  "EAB/AcADCgMAjQG9AwwRAJABwAMLCACUAcADDQgAlwHAAwwLAJkBvQMKCgCdAb8DDQMAoQG+Aw0HAKUBwAMOCwCoAcEDDg8AsQG/AxcHALQBwAMSGQDPAb8D" +
  "HBYA2QG9AyAJANsBvgMgGQDhAb4DHCUA4wG/Ax4tAOYBvQMdFwDtAcADDA8A8AG+Aw0gAPUBvgMQEQD4Ab8DFBcACgK+Ax4eABYCvwMjGwAZAr8DHAQAGwK9" +
  "Ax4lAC8CvwMUEQA5Ar0DCxEARwK+AxIKAEoCwAMMBwBZAr4DEQcAWwK/Aw8KAGMCvgMRDgBrAsADEwYAcQLAAw4OAHICvgMWDAB1AsADEgoAfALAAxQHAH4C" +
  "vwMSCQCGAr8DCxEAjwLAAwQHAJICvwMIAACXAsADCAcAnALAAwQHALACvQMDAwC+Ar4DEw0AxwK/AxcDANYCwAMhIQDeAr8DEQMA4QK+AxIHAOQCvgMNFADn" +
  "Ar4DDgsA6gK9Aw0OAO4CwAMMBQD4Ar4DDhIA/wK+Aw0NAAUDvgMnQQAIA8ADJhgAGwO/AwkIACQDvgMKAwAlA8ADCwcAKAPAAwgMAC4DvgMIBgAyA74DCwcA" +
  "NgO/AwwAAEkDwAMJCABMA8ADBwcATQO/AwcWAFMDvwMJAwBVA70DCQoAXQO/AwoDAGYDwQMJAwB1A8EDDQ4AeQO+AxQFAHsDvwMRCACNA74DAP8AYADEAxYH" +
  "AGkAxAMTDgB4AMEDDwYAfgDDAwsAAIAAwQMIBwCTAMEDDBkAnwDEAw0FAK4AwgMLBACuAMIDCgQAwwDDAwoUANQAxAMLAADdAMQDATIA8ADCAwgAAPcAwgMK" +
  "BAAAAcMDBxEAAwHCAwUNAAYBwwMKCQAPAcQDBgcAHAHDAwMDACQBwwMDAAAuAcMDBAMAMQHEAwUEADoBxAMEAABPAcQDBQcAUgHDAwYPAFwBwQMSDwBjAcID" +
  "DwkAZAHCAwoHAHQBwgMJBAB2AcMDCg4AeQHCAwoHAHoBwgMFBgB9AcMDCAQAgwHDAwsKAIcBwgMLBgCRAcIDCgsAmgHDAw0HAJsBwgMRBwCfAcEDEA0AoAHB" +
  "AxALAKMBwwMMDgCpAcMDDg8AsgHBAxgHALoBwQMSBwC+AcQDFRkAxwHEAxIJAMsBwgMPFgDQAcIDGxEA1QHBAyAYANcBwQMSIQDhAcIDJAwA6QHEAw8EAOsB" +
  "wgMNEgDvAcMDDBgA8QHEAxMRAPQBwwMRCwD9AcEDFx4AAQLEAxYJAAQCwwMbBwAFAsQDGhEAFQLBAyQMACcCwgMYDQAuAsIDFBgANALCAxEUAEoCwQMMBwBQ" +
  "AsEDFyYAUQLBAxAXAFQCwwMSFgBWAsMDBxEAYALEAw4WAGUCwgMVBABsAsIDFBIAbQLBAxILAH8CwgMPCQCDAsIDDQsAhgLCAwgRAJQCwgMIBACVAsIDBwsA" +
  "nQLDAwUBAKwCwwMDAACyAsIDAwMAtQLDAwMDANQCxAMZFwDVAsMDGAkA3wLCAwwOAO8CwQMHDQD4AsIDCxEA/ALDAwkEAAQDwwMOQAAHA8MDLD0ACgPBAzY4" +
  "AA0DwQMjYQAPA8MDKiwAEgPDAykOABgDwgMICgAbA8QDCgkAIAPCAwcGACkDwQMIBwAzA8QDCgAATwPCAwwYAFYDwwMKAwBaA8IDCgcAXgPCAwoHAF8DwQMJ" +
  "AwBpA8QDCg4AbQPEAwkHAHUDxAMNBgB5A8MDFQoAgQPEAxcOAF8AxwMhHQBiAMcDGxEAaADFAxQRAGoAxQMTCgB3AMcDEBAAfwDHAwsEAIMAxwMKAwCEAMYD" +
  "CAAAiQDGAwwHAI0AxwMNBwCeAMUDDAcAqADFAwwEALYAxQMKBwC7AMcDCwcAvQDHAwoMAL8AxQMLAwDJAMUDDAMA1ADHAwsHAN0AxwMEDgDqAMcDAhQA8wDE" +
  "AwcHAPcAxQMMCgABAcUDBxIAFgHGAwQDABwBxQMEAwAiAccDBAAAKgHGAwQEAD8BxgMBAwBEAcUDBwcATwHGAwQEAFIBxQMFGgBXAccDDR8AZgHFAwwKAGsB" +
  "xgMNAwB5AcUDCAQAjgHHAwwPAJkBxQMOBwCZAcUDDgcAsAHEAw4LALQBxwMTFwC3AcYDEgoAvQHGAxIPAMEBxwMRCwDEAccDEhEA1gHFAxgKANcBxwMaEwDg" +
  "AcUDHREA6QHFAw8EAPgBxQMTGAAFAsUDGA4ACALHAyEZAAoCxwMWGQARAscDIgoAFALEAx0MABkCxQMeHAAfAscDGBcAIALHAyQgACMCxAMgEQAtAsUDGgoA" +
  "LwLFAw8VADECxQMRBwA2AscDFQsAPgLHAw4KAE4CxgMXCwBVAsUDFhYAYALHAw4OAG0CxwMWCwBuAscDEwoAdgLHAxURAIUCxwMLDgCVAsYDDQcApALFAwEA" +
  "AKoCxQMDAACxAsYDAwAAtALEAwMAAMcCxQMPGADMAsUDFQ4A0ALGAxsDANMCxQMXCQDVAsUDHxYA1wLHAxgpANwCxwMRCgDmAsUDCwsA6ALGAwwDAOsCxgMM" +
  "AwD5AscDBwoAAAPFAwcJAAcDxQMdLwANA8cDQiYADgPGAzEZABEDxwMnJAATA8YDLUcAIAPFAwsKAD4DxQMKAwBBA8YDCAMARQPFAwoKAE4DxgMEEQBSA8cD" +
  "CQcAcAPHAwoIAHQDxwMODgB4A8gDEwMAfQPEAxYKAH8DxQMYCQBbAMkDAP8AXgDKAw9NAGIAygMVFABkAMsDFhIAaQDKAxQEAG0AygMOBQBwAMsDFQMAdQDI" +
  "AxEQAI8AygMMAACVAMoDBQcApQDIAwwFAOoAyQMCFQD8AMoDBwcAAAHLAwYKAAIBygMIBAAMAcoDBgQADwHIAwUDABQByQMEBgAaAcgDAwAAIwHLAwQDACoB" +
  "ywMEBAAvAcoDBAUATgHJAwUDAFEBygMGHABUAcsDGhUAYwHIAw8HAGkByAMPCwBvAcoDEwsAdAHJAwoCAHkBywMKCAB9AcsDCAEAhgHLAwoGAIsByQMIAgCd" +
  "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" +
  "0gMKBgBFA9EDCgoASAPPAwkHAE0D0AMGCwBeA9ADDQsAfQPRAw8KAIYD0QMcEwCIA9EDFlcAigPRAwD/AGEA0wMIHgBtANUDDSIAdgDTAw0RAHoA1AMKAwCL" +
  "ANQDDAcAkQDUAwwOAKoA1gMLAADAANQDDAAAzgDTAwsJANQA0wMKDQDfANQDBRIA4wDUAwsJAOoA1AMhigD0ANMDBwkA+gDTAwgKAPsA1QMJCgD/ANQDCAMA" +
  "EAHWAwQEABMB0wMHBwAgAdYDAwMALwHVAwMAAEsB1QMFAQBPAdMDBRcAUQHTAxgdAFkB1AMPDABcAdQDFAsAYAHUAxALAHkB1gMNBACFAdUDDAoAiAHUAw0L" +
  "AJQB0wMOBwCaAdUDEBYAnAHUAxIMAJ4B1QMNBwC0AdMDEQwAtwHVAxYMAMkB1AMXHwDQAdUDFQQA0gHUAxoOAOAB1AMRAwDoAdMDEhAA8AHVAwolAPEB1AMK" +
  "JQDzAdUDExkA9QHUAw8NAAcC0wMUGAAMAtQDExoAGALVAxggABwC0wMbEgAgAtMDFxIAIgLTAxYgACwC1AMcJwA9AtQDEg4AUALVAxAHAFMC1QMOBABiAtUD" +
  "EDQAZwLVAxoMAGoC1AMbFQBrAtUDEhYAdQLUAxQZAHYC0wMSBAB8AtIDDAsAjQLVAwsKAJEC1QMQCQCVAtQDDAcAnwLVAwYJAK4C1AMDBACxAtYDBAMAswLU" +
  "AwcEALsC1AMAAQDBAtMDBAUAxQLVAwUGAMcC0wMEBADQAtMDBw4A1ALUAxQdANgC0wMkDADaAtQDJBYA3wLTAyEVAOAC0wMhBwDwAtQDJCYAAgPTAxQMAA4D" +
  "1AMaIgAQA9YDKiEAHwPUAwgJACID1AMKAwAlA9UDCgMALwPUAwgDADID1AMMBwA/A9QDCAQAQgPTAwsDAEUD1QMKBwBHA9YDCAIASAPUAwgHAE0D0gMGCwBQ" +
  "A9MDDAwAWAPTAwoHAFsD1gMLBABfA9YDCQAAbQPVAw4GAG0D1QMQDAB1A9IDDwoAegPUAwgkAH8D1QMNIQCEA9MDFicAigPTAwD/AF8A1wMbDQByANcDChMA" +
  "eADZAwkLAH8A2QMMFACCANgDEQMAiQDWAwwEAJIA2QMEAwCVANcDCAcAmwDWAwsAAKkA2AMNBwCwANcDCwYAuADZAwwDAL8A1wMKAwDKANgDDAkA1QDXAwoT" +
  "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";
export const HERO_PARTICLES_JS =
  "const B64=" + JSON.stringify(HERO_PARTICLES_B64) + ";" + `
(function(){
var cv=document.querySelector('.hero__trio');if(!cv)return;
var hero=cv.closest('.hero')||cv.parentElement;
var raw=Uint8Array.from(atob(B64),function(c){return c.charCodeAt(0);});
var N=raw.length/7,px=new Float32Array(N),py=new Float32Array(N),pb=new Float32Array(N),pe=new Float32Array(N);
var dv=new DataView(raw.buffer);
for(var i=0;i<N;i++){var o=i*7;px[i]=dv.getUint16(o,true)/1000;py[i]=dv.getUint16(o+2,true)/1000;pb[i]=raw[o+4]/255;pe[i]=raw[o+5]/255;}
var STOPS=[[0,[70,26,6]],[.45,[217,106,53]],[.75,[241,127,33]],[.92,[255,184,119]],[1,[255,241,221]]];
function ramp(t){for(var i=0;i<STOPS.length-1;i++){if(t<=STOPS[i+1][0]){var f=(t-STOPS[i][0])/(STOPS[i+1][0]-STOPS[i][0]),a=STOPS[i][1],b=STOPS[i+1][1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];}}return STOPS[4][1];}
var baseCol=new Array(N),litCol=new Array(N),jx=new Float32Array(N),jy=new Float32Array(N),sd=99;
function rnd(){sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff;}
for(var i=0;i<N;i++){jx[i]=(rnd()-.5)*0.0016;jy[i]=(rnd()-.5)*0.0016;
 var t=Math.min(1,Math.pow(pb[i]/1.7,.75)*1.25+pe[i]*.55),c=ramp(t);
 baseCol[i]='rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+(.35+.65*t).toFixed(2)+')';
 var l=ramp(Math.min(1,t+.38));litCol[i]='rgb('+(l[0]|0)+','+(l[1]|0)+','+(l[2]|0)+')';}
var ctx=cv.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
var W=0,H=0,step=1,base=document.createElement('canvas');
function layout(){var r=cv.getBoundingClientRect();W=r.width;H=r.height;if(!W||!H)return;
 var dpr=Math.min(devicePixelRatio||1,innerWidth<820?2:1.5);
 cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 step=innerWidth<820?2:1;base.width=W*dpr;base.height=H*dpr;
 var b=base.getContext('2d');b.setTransform(dpr,0,0,dpr,0,0);
 var s=Math.max(.55,W/430*0.42);
 for(var i=0;i<N;i+=step){b.fillStyle=baseCol[i];b.beginPath();b.arc((px[i]+jx[i])*W,(py[i]+jy[i])*H,s,0,7);b.fill();}}
var tx=null,ty=null,lx=0,ly=0,hasPointer=false,seed=7,raf=0;
hero.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top;hasPointer=true;},{passive:true});
hero.addEventListener('pointerleave',function(){hasPointer=false;});
function frame(t){raf=0;if(!W)layout();if(!W)return;
 ctx.clearRect(0,0,W,H);ctx.globalAlpha=0.60;ctx.drawImage(base,0,0,W,H);ctx.globalAlpha=1;
 if(!hasPointer||reduced){tx=W*(0.5+0.30*Math.sin(t*0.00045));ty=H*(0.32+0.20*Math.sin(t*0.00033+1.3));if(reduced){tx=W*0.5;ty=H*0.3;}}
 lx+=(tx-lx)*0.085;ly+=(ty-ly)*0.085;
 var R=innerWidth<820?230:420,R2=R*R;
 ctx.globalCompositeOperation='lighter';
 var hg=ctx.createRadialGradient(lx,ly,0,lx,ly,R);
 hg.addColorStop(0,'rgba(255,150,60,.20)');hg.addColorStop(.45,'rgba(241,127,33,.08)');hg.addColorStop(1,'rgba(241,127,33,0)');
 ctx.fillStyle=hg;ctx.beginPath();ctx.arc(lx,ly,R,0,7);ctx.fill();
 var s=Math.max(.7,W/430*0.5);
 for(var i=0;i<N;i+=step){var X=(px[i]+jx[i])*W,Y=(py[i]+jy[i])*H,dx=X-lx,dy=Y-ly,d2=dx*dx+dy*dy;
  if(d2<R2){var d=Math.sqrt(d2),f=1-d/R,facing=0.55+0.45*Math.max(0,1-d/(R*0.55)),edge=0.45+0.95*pe[i]+0.55*pb[i];
   ctx.globalAlpha=Math.min(1,Math.pow(f,1.35)*edge*facing*1.15);ctx.fillStyle=litCol[i];
   ctx.beginPath();ctx.arc(X,Y,s*(1+f*1.4),0,7);ctx.fill();}}
 for(var k=0;k<900;k++){seed=(seed*1103515245+12345)&0x7fffffff;var i2=seed%N;if(i2%step)continue;
  ctx.globalAlpha=0.35+0.6*Math.max(pb[i2],pe[i2]);ctx.fillStyle=litCol[i2];
  ctx.beginPath();ctx.arc((px[i2]+jx[i2])*W,(py[i2]+jy[i2])*H,s*1.25,0,7);ctx.fill();}
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 var g=ctx.createRadialGradient(lx,ly,0,lx,ly,54);
 g.addColorStop(0,'rgba(255,252,245,1)');g.addColorStop(.14,'rgba(255,241,221,.95)');g.addColorStop(.4,'rgba(255,170,80,.45)');g.addColorStop(1,'rgba(255,138,38,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(lx,ly,54,0,7);ctx.fill();
 ctx.fillStyle='#fffdf8';ctx.beginPath();ctx.arc(lx,ly,3.2,0,7);ctx.fill();
 if(!reduced&&!document.hidden)raf=requestAnimationFrame(frame);}
layout();lx=tx=W*0.5;ly=ty=H*0.3;raf=requestAnimationFrame(frame);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&!reduced&&!raf)raf=requestAnimationFrame(frame);});
var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){layout();if(reduced)requestAnimationFrame(frame);},160);});
window.__trioParticles={total:N,drawn:function(){return Math.ceil(N/step);}};
})();
`;
const HERO_PARTICLES_CSS =
  "<style data-trio-hero-particles>" +
  ".hero__trio{display:block;pointer-events:none;width:min(100%,430px);aspect-ratio:1.502;margin:30px auto 0;" +
  "-webkit-mask-image:radial-gradient(ellipse 54% 64% at 50% 46%,#000 48%,transparent 94%);" +
  "mask-image:radial-gradient(ellipse 54% 64% at 50% 46%,#000 48%,transparent 94%)}" +
  "@media(min-width:900px){.hero--trio .hero__in{padding-inline-end:min(43vw,640px)}" +
  ".hero--trio .hero__foot{grid-template-columns:1fr}" +
  ".hero--trio .hero__trio{position:absolute;inset-inline-end:0;top:50%;transform:translateY(-50%);width:min(46vw,680px);margin:0;z-index:0}}" +
  "</style>";
export function swapHeroParticlesText(text: string, pathname: string): string {
  if (pathname !== "/" && pathname !== "/ar/") return text;
  if (!text.includes('<section class="hero"') || text.includes("hero__trio")) return text;
  let out = text.replace('<section class="hero"', '<section class="hero hero--trio"');
  out = out.replace(
    '<div class="hero__trust"',
    '<canvas class="hero__trio" aria-hidden="true"></canvas><div class="hero__trust"',
  );
  if (out.includes("</head>"))
    out = out.replace("</head>", `${HERO_PARTICLES_CSS}</head>`);
  if (out.includes("</body>"))
    out = out.replace(
      "</body>",
      '<script src="/assets/js/trio-hero-particles.js?v=trio-particles-20261225" defer></script></body>',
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

  if (pathname === "/assets/js/trio-hero-particles.js") {
    const headers = previewHeaders("text/javascript; charset=utf-8");
    headers.set("cache-control", "public, max-age=86400, stale-while-revalidate=604800");
    return new Response(head ? null : HERO_PARTICLES_JS, { headers });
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
    const rewritten = swapHeroParticlesText(
      swapSloganLangText(
        swapTypographyText(
          swapArticlesText(
            swapAuthorNameText(
              swapAboutText(
                swapCopyText(
                  swapServicesText(
                    swapHomeCtaText(swapAuditFixesText(baseRewritten), pathname),
                    pathname,
                  ),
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
    ).replace(/(\/[^"#\s]+\.css)(\?v=[^"#\s]*)?/g, "$1?v=trio-outline-orange-v2-20261222");
    return new Response(request.method === "HEAD" ? null : rewritten, { headers });
  }
  headers.set("content-length", String(object.size));
  if (pathname.endsWith(".mp4")) headers.set("accept-ranges", "bytes");
  return new Response(request.method === "HEAD" ? null : object.body, { headers });
}
