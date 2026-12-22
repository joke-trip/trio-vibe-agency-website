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
  ".sky{background:radial-gradient(120% 90% at 50% 0%,rgba(241,127,33,.07),transparent 55%)}" +
  ".orion__l,.ly__l{stroke:rgba(241,127,33,.45)!important}" +
  ".orion__l--sword{stroke:rgba(217,106,53,.55)!important}" +
  ".orion__dot,.ly__dot{fill:#f17f21!important}" +
  ".orion__spk,.ly__spk{stroke:#f17f21!important;fill:none!important}" +
  ".cs__spark{fill:#f17f21!important;filter:drop-shadow(0 0 6px rgba(241,127,33,.65))}" +
  ".eco__comet{stroke:#f17f21!important;filter:drop-shadow(0 0 6px rgba(241,127,33,.8))!important}" +
  
  ".stars{color:#f17f21!important}" +
  ".mafia-warmap{overflow:visible}.mafia-warmap .wm-grid{stroke:rgba(241,127,33,.035);stroke-width:1}" +
  ".mafia-warmap .wm-contour{fill:none;stroke:rgba(245,161,92,.13);stroke-width:1}" +
  ".mafia-warmap .wm-territory{fill:rgba(241,127,33,.025);stroke:rgba(241,127,33,.68);stroke-width:1.25;stroke-dasharray:2 7;animation:wm-dash 7s linear infinite,wm-in 1.1s ease both}" +
  ".mafia-warmap .orion__l,.mafia-warmap .ly__l{stroke:#f17f21!important;stroke-width:1.45;stroke-linecap:round;stroke-dasharray:1 8!important;filter:drop-shadow(0 0 5px rgba(241,127,33,.6));animation:wm-in 1s ease .35s both}" +
  ".mafia-warmap .wm-pin{fill:#080605;stroke:#e8a06a;stroke-width:1.2}" +
  ".mafia-warmap .wm-ring{fill:none;stroke:rgba(241,127,33,.52);transform-box:fill-box;transform-origin:center;animation:wm-pulse 3.2s ease-in-out infinite}" +
  ".mafia-warmap .wm-core{fill:#f17f21;filter:drop-shadow(0 0 6px #f17f21)}" +
  ".mafia-warmap .wm-crown,.mafia-warmap .wm-figure{fill:none;stroke:#f5c39a;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 9px rgba(241,127,33,.5));animation:wm-in 1s ease .8s both}" +
  ".mafia-warmap .wm-figure{stroke:rgba(245,195,154,.55);stroke-width:1.1}" +
  ".mafia-warmap .wm-pinwrap{transform-box:fill-box;transform-origin:center;animation:wm-pop .8s cubic-bezier(.2,.9,.2,1) both}" +
  ".mafia-warmap .wm-ember{fill:#ffb37a;filter:drop-shadow(0 0 7px #f17f21)}" +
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
  "function ring(cx,cy,r){var k=r*.34;return 'M'+(cx-r)+' '+cy+'a'+r+' '+r+' 0 1 1 '+(r*1.55)+' '+(-r*.72)+'M'+cx+' '+(cy-k*1.7)+'v'+(k*.9)+'M'+(cx-k*.55)+' '+(cy-k*1.25)+'h'+(k*1.1)+'M'+(cx-k*.8)+' '+(cy+k*1.15)+'c'+(k*.25)+' '+(-k*1.15)+' '+(k*.55)+' '+(-k*1.5)+' '+(k*.8)+' '+(-k*1.85)+'c'+(k*.25)+' '+(k*.35)+' '+(k*.55)+' '+(k*.7)+' '+(k*.8)+' '+(k*1.85)+'Z M'+(cx-k*1.05)+' '+(cy+k*1.45)+'h'+(k*2.1);}" +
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
  "document.querySelectorAll('.cs__spark').forEach(function(p){try{var b=p.getBBox();if(b.width)p.setAttribute('d',ring(b.x+b.width/2,b.y+b.height/2,Math.max(3,b.width/2)));}catch(e){}});" +
  "document.querySelectorAll('.eco__comet').forEach(function(p){p.classList.add('mafia-coin-trail');});" +
  "var ms=document.querySelector('.mafia-scene');if(ms&&!ms.dataset.msOn){ms.dataset.msOn='1';var mcv=ms.querySelector('.ms-embers'),mctx=mcv.getContext('2d'),mred=matchMedia('(prefers-reduced-motion: reduce)').matches,MW=0,MH=0,mparts=[],mrun=true,MDPR=Math.min(devicePixelRatio||1,1.5),mtx=0,mty=0,mcx=0,mcy=0,mlayers=[].slice.call(ms.querySelectorAll('[data-depth]'));" +
  "function mspawn(any){return{x:Math.random()*MW,y:any?Math.random()*MH:MH+8,r:.9+Math.random()*2.4,s:.28+Math.random()*.75,sw:Math.random()*6.28,a:.35+Math.random()*.6};}" +
  "function mresize(){MW=ms.clientWidth;MH=ms.clientHeight;mcv.width=MW*MDPR;mcv.height=MH*MDPR;mctx.setTransform(MDPR,0,0,MDPR,0,0);var n=mred?0:Math.min(80,Math.round(MW*MH/7000));mparts=[];for(var i=0;i<n;i++)mparts.push(mspawn(true));}" +
  "if(!mred){ms.parentNode.addEventListener('pointermove',function(e){var r=ms.getBoundingClientRect();mtx=((e.clientX-r.left)/r.width-.5);mty=((e.clientY-r.top)/r.height-.5);},{passive:true});}" +
  "function mtick(){if(mrun&&!document.hidden){mcx+=(mtx-mcx)*.04;mcy+=(mty-mcy)*.04;mlayers.forEach(function(l){var d=+l.getAttribute('data-depth');l.style.transform='translate3d('+(-mcx*d)+'px,'+(-mcy*d*.6)+'px,0)';});mctx.clearRect(0,0,MW,MH);for(var i=0;i<mparts.length;i++){var q=mparts[i];q.y-=q.s;q.sw+=.012;q.x+=Math.sin(q.sw)*.35;if(q.y<-10)mparts[i]=mspawn(false);var fd=Math.min(1,Math.max(0,q.y/(MH*.3)));mctx.beginPath();mctx.arc(q.x,q.y,q.r,0,6.283);mctx.fillStyle='rgba(255,167,92,'+(q.a*fd)+')';mctx.shadowColor='#f17f21';mctx.shadowBlur=10;mctx.fill();}}requestAnimationFrame(mtick);}" +
  "new IntersectionObserver(function(en){mrun=en[0].isIntersecting}).observe(ms);addEventListener('resize',mresize);mresize();mtick();}" +
  "}catch(e){}})();</script>";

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
  const kingSvg =
    '<svg class="ms-king" viewBox="0 0 200 260" aria-hidden="true">' +
    '<path d="M100 8v34M83 25h34" />' +
    '<path d="M100 42c16 0 26 12 26 27 0 10-5 18-12 23 20 5 34 18 40 38l8 28H38l8-28c6-20 20-33 40-38-7-5-12-13-12-23 0-15 10-27 26-27Z" />' +
    '<path d="M30 182h140l10 34H20Z M16 232h168v14H16Z" /></svg>';
  out = out.replace(
    /<canvas class="bhole__c"[^>]*><\/canvas><svg class="(?:gangseal|bhole)__fb"[\s\S]*?<\/svg>(?:\s*<p class="(?:orion|tmap)__cap">[\s\S]*?<\/p>)?/,
    '<div class="mafia-scene" aria-hidden="true">' +
      '<div class="ms-glow" data-depth="6"></div><div class="ms-grid"></div>' +
      '<svg class="ms-map" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<polygon class="ms-territory" points="8,52 20,18 50,8 82,20 92,52 80,84 50,94 18,82"/>' +
      '<path class="ms-contour" d="M4 78 C28 64 44 86 66 72 S94 62 100 66"/><path class="ms-contour" d="M0 88 C26 76 48 96 72 84 S96 76 102 80"/>' +
      '<path class="ms-route" d="M50 52 C62 42 70 36 78 30"/><path class="ms-route" d="M50 52 C40 62 30 68 22 72"/>' +
      '<path class="ms-route ms-route--soft" d="M78 30 C72 56 46 80 22 72"/>' +
      '<circle class="ms-traveller" r="0.9"><animateMotion dur="6s" repeatCount="indefinite" path="M50 52 C62 42 70 36 78 30"/></circle>' +
      '<circle class="ms-traveller" r="0.7"><animateMotion dur="8s" begin="1.6s" repeatCount="indefinite" path="M50 52 C40 62 30 68 22 72"/></circle>' +
      '<circle class="ms-traveller" r="0.6"><animateMotion dur="10s" begin="3s" repeatCount="indefinite" path="M78 30 C72 56 46 80 22 72"/></circle></svg>' +
      '<div class="ms-rings" data-depth="10"><i></i><i></i><i></i></div>' +
      '<div class="ms-kingwrap" data-depth="14">' + kingSvg + "</div>" +
      '<div class="ms-smoke ms-smoke--1" data-depth="22"></div><div class="ms-smoke ms-smoke--2" data-depth="30"></div><div class="ms-smoke ms-smoke--3" data-depth="18"></div>' +
      '<svg class="ms-curls" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M30 96 C22 76 40 66 32 48 C26 34 38 26 34 10"/><path d="M68 98 C60 78 78 68 70 50 C64 36 76 28 72 12"/></svg>' +
      '<canvas class="ms-embers"></canvas>' +
      `<div class="ms-pin ms-pin--heart" style="left:50%;top:52%"><i></i><span>${msLabels[0]}</span></div>` +
      `<div class="ms-pin" style="left:78%;top:30%"><i></i><span>${msLabels[1]}</span></div>` +
      `<div class="ms-pin" style="left:22%;top:72%"><i></i><span>${msLabels[2]}</span></div>` +
      "</div>",
  );
  if (out.includes('class="mafia-scene"')) {
    out = out
      .replace(/\sdata-bhole(\sdata-l[12]="[^"]*")*/g, "")
      .replace(/<text class="(?:hsky|hmap)__n"[^>]*>[\s\S]*?<\/text>/g, "");
  }
  if (out.includes("</body>") && !out.includes("<script data-trio-mafia-animation>"))
    out = out.replace("</body>", `${MAFIA_JS}</body>`);
  // fx.js: background sky/nebula/galaxy/meteors -> cigar smoke, embers,
  // influence-map nodes/lines and falling coin trails. Same particle
  // counts, parallax, twinkle timing and pointer interaction.
  if (out.includes("function nebula()")) {
    out = out
      .replace(
        /function nebula\(\) \{[\s\S]*?\n    \}\n    function size\(\)/,
        `function nebula() {
      // Cigar-smoke layer: warm smoke clouds, ember dust and a faint
      // influence-map (nodes + dashed routes) with one smoke ring ring.
      var o = d.createElement('canvas'); o.width = Math.round(w); o.height = Math.round(h);
      var x = o.getContext('2d'), cx = w * (.35 + rng() * .3), cy = h * (.4 + rng() * .2), sig = Math.min(w, h) * .18;
      for (var i = 0; i < 9; i++) {
        var px = cx + gauss() * sig * 1.6, py = cy + gauss() * sig, rr = sig * (1.1 + rng() * 1.5);
        var gr = x.createRadialGradient(px, py, 0, px, py, rr);
        gr.addColorStop(0, 'rgba(217,106,53,' + (i % 3 === 0 ? .05 : .035) + ')'); gr.addColorStop(1, 'rgba(217,106,53,0)');
        x.fillStyle = gr; x.fillRect(px - rr, py - rr, rr * 2, rr * 2);
      }
      var n = Math.round(Math.min(2600, w * h / 520));
      for (i = 0; i < n; i++) {
        var ex = cx + gauss() * sig * 2.4, ey = cy + gauss() * sig * 1.35;
        if (ex < 0 || ey < 0 || ex > w || ey > h) continue;
        x.fillStyle = 'rgba(255,190,140,' + (rng() * .20 + .03).toFixed(3) + ')';
        x.fillRect(ex, ey, rng() < .85 ? .7 : 1.2, rng() < .85 ? .7 : 1.2);
      }
      x.lineCap = 'round';
      for (i = 0; i < 7; i++) {
        var wx = rng() * w, wy = rng() * h, wl = sig * (1.4 + rng() * 1.8);
        x.strokeStyle = 'rgba(255,214,168,' + (.035 + rng() * .04).toFixed(3) + ')'; x.lineWidth = 1 + rng() * 1.6;
        x.beginPath(); x.moveTo(wx, wy);
        x.bezierCurveTo(wx + wl * .3, wy - wl * .22, wx + wl * .62, wy + wl * .18, wx + wl, wy - wl * .3);
        x.stroke();
      }
      var nodes = [];
      for (i = 0; i < 9; i++) nodes.push([rng() * w, rng() * h]);
      x.strokeStyle = 'rgba(241,127,33,.08)'; x.lineWidth = 1; x.setLineDash([1, 7]); x.lineCap = 'round';
      x.beginPath();
      for (i = 1; i < nodes.length; i++) { var mx2 = (nodes[i - 1][0] + nodes[i][0]) / 2, my2 = (nodes[i - 1][1] + nodes[i][1]) / 2 - 18; x.moveTo(nodes[i - 1][0], nodes[i - 1][1]); x.quadraticCurveTo(mx2, my2, nodes[i][0], nodes[i][1]); }
      x.stroke(); x.setLineDash([]);
      for (i = 0; i < nodes.length; i++) { x.fillStyle = 'rgba(241,127,33,.35)'; x.beginPath(); x.arc(nodes[i][0], nodes[i][1], 1.6, 0, 6.283); x.fill(); }
      var sx = rng() < .5 ? w * .08 : w * .92, sy = h * (.2 + rng() * .55), sr = Math.min(w, h) * .055;
      x.strokeStyle = 'rgba(241,127,33,.30)'; x.lineWidth = 1.4;
      x.beginPath(); x.arc(sx, sy, sr, 0, 6.283); x.stroke();
      x.beginPath(); x.arc(sx, sy, sr * .78, 0, 6.283); x.stroke();
      x.beginPath(); x.arc(sx, sy, sr * .62, .4, 4.4); x.stroke(); x.beginPath(); x.moveTo(sx - sr * .34, sy + sr * .42); x.quadraticCurveTo(sx, sy - sr * .55, sx + sr * .34, sy + sr * .42); x.stroke();
      return o;
    }
    function size()`,
      )
      // 4-point star spark -> ember coin spark.
      .replace(
        /function spark\(x, y, s, a, green\) \{[\s\S]*?\n    \}\n    function draw\(t\)/,
        `function spark(x, y, s, a, green) {
      g.save(); g.globalAlpha = a; g.strokeStyle = '#f17f21'; g.fillStyle = 'rgba(241,127,33,.85)';
      g.shadowColor = 'rgba(241,127,33,.7)'; g.shadowBlur = s * 1.6; g.lineWidth = Math.max(.7, s * .14);
      g.beginPath(); g.arc(x, y, s * .72, 0, 6.283); g.stroke();
      g.beginPath(); g.moveTo(x, y - s * .42); g.lineTo(x + s * .42, y); g.lineTo(x, y + s * .42); g.lineTo(x - s * .42, y); g.closePath(); g.fill(); g.restore();
    }
    function draw(t)`,
      )
      // Big-star cross spikes -> smoke ring ring.
      .replace(
        /g\.beginPath\(\); g\.moveTo\(p\.sx - sl, p\.sy\); g\.lineTo\(p\.sx \+ sl, p\.sy\); g\.moveTo\(p\.sx, p\.sy - sl\); g\.lineTo\(p\.sx, p\.sy \+ sl\); g\.stroke\(\);/,
        "g.beginPath(); g.arc(p.sx, p.sy, sl * .62, 0, 6.283); g.stroke(); g.beginPath(); g.arc(p.sx, p.sy, sl * .42, 0, 6.283); g.stroke();",
      )
      // Meteor streaks -> falling coin trails (orange, coin head).
      .replaceAll("rgba(240,255,248,", "rgba(255,190,140,")
      .replaceAll("rgba(220,230,225,", "rgba(241,127,33,")
      .replaceAll("meteors", "coinTrails")
      .replaceAll("nextMeteor", "nextCoinTrail")
      .replaceAll("nebula", "smokeLayer")
      .replaceAll("stars", "embers")
      .replaceAll("c.className = 'sky'", "c.className = 'sky mafia-smoke'");
  }
  // About hero: black-hole/accretion geometry removed entirely and
  // replaced with the luxury mafia war map (same canvas/presentation).
  if (out.includes("(function bhole()")) {
    // Mafia scene is driven by the injected mafia script; the old
    // black-hole/war-map canvas code must not draw a second scene.
    out = out.replace(/\(function bhole\(\) \{[\s\S]*?\}\)\(\);/, "/* trio mafia scene: see injected script */");
  }
  // About globe -> influence map: orange nodes/arcs, same motion.
  out = out
    .replaceAll("rgba(236,232,220,", "rgba(255,190,140,")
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
    .replace(/\/assets\/js\/fx\.js(\?v=[^"#\s]*)?/g, "/assets/js/fx.js?v=trio-mafia-scene-20261222")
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
  "html,body{overflow-x:clip!important;background:#050605!important}" +
  ".sky,.phero::before{display:none!important}" +
  ".hdr{background:rgba(5,6,5,.94)!important;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid rgba(255,255,255,.08)!important}" +
  ".ftr{background:#050605!important;color:#cfd6d2!important}" +
  "[data-reveal]{opacity:1!important;transform:none!important;animation:none!important;transition:none!important}" +
  ".phero{padding-block:calc(var(--hh) + 22px) 40px!important}" +
  ".phero__t,.sh__t,.cta-band__t{font-family:Cairo,Inter,system-ui,sans-serif!important;font-weight:800!important}.phero__t{font-size:clamp(36px,4.6vw,60px)!important;line-height:1.28!important;letter-spacing:0!important;overflow:visible!important;padding-block:.1em!important;margin-top:14px!important}.sh__t,.cta-band__t{line-height:1.34!important;letter-spacing:0!important;overflow:visible!important;padding-block:.08em!important}" +
  "html[lang=en] .phero__t,html[lang=en] .sh__t,html[lang=en] .cta-band__t{line-height:1.12!important}" +
  ".pl{display:block!important;overflow:visible!important;padding-bottom:.06em!important}" +
  ".pl>span{display:block!important;animation:none!important;transform:none!important;background:none!important;-webkit-background-clip:initial!important;background-clip:initial!important;color:inherit!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important}" +
  ".pl--2>span{color:#f17f21!important}.pl--3>span{color:#f3f5f4!important}" +
  ".phero__l{margin-top:16px!important;line-height:1.7!important}" +
  ".phero .btns{margin-top:22px!important}.phero .btn--primary{background:#f17f21!important;color:#140b04!important;box-shadow:0 14px 36px -12px rgba(241,127,33,.65)}.phero .btn--primary:hover{background:#d96a35!important}" +
  ".wrap{max-width:1280px!important;padding-inline:clamp(20px,5vw,64px)!important;box-sizing:border-box!important}" +
  ".stat dd{font-variant-numeric:tabular-nums!important;letter-spacing:0!important;unicode-bidi:isolate}" +
  ".bhole:has(.mafia-scene){position:relative!important;inset:auto!important;left:auto!important;right:auto!important;transform:none!important;width:100%!important;max-width:100%!important;margin:30px 0 0!important;overflow:visible!important}" +
  ".mafia-scene{position:relative;width:100%;height:clamp(400px,42vw,520px);overflow:hidden;pointer-events:none;background:transparent;-webkit-mask-image:radial-gradient(115% 108% at 50% 48%,#000 80%,transparent 99%);mask-image:radial-gradient(115% 108% at 50% 48%,#000 80%,transparent 99%)}" +
  ".ms-glow{position:absolute;inset:0;background:radial-gradient(52% 58% at 50% 52%,rgba(241,127,33,.20),rgba(217,106,53,.07) 55%,transparent 78%)}" +
  ".ms-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(241,127,33,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(241,127,33,.055) 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:radial-gradient(70% 70% at 50% 50%,#000 30%,transparent 92%);mask-image:radial-gradient(70% 70% at 50% 50%,#000 30%,transparent 92%)}" +
  ".ms-map,.ms-curls{position:absolute;inset:0;width:100%;height:100%}" +
  ".ms-territory{fill:rgba(241,127,33,.045);stroke:rgba(241,127,33,.75);stroke-width:.32;stroke-dasharray:1.1 1.7;animation:ms-dash 9s linear infinite}" +
  ".ms-contour{fill:none;stroke:rgba(245,161,92,.22);stroke-width:.22}" +
  ".ms-route{fill:none;stroke:#f17f21;stroke-width:.38;stroke-linecap:round;stroke-dasharray:.5 1.9;filter:drop-shadow(0 0 5px rgba(241,127,33,.85));animation:ms-flow 3.4s linear infinite}" +
  ".ms-route--soft{stroke:#ffb37a;opacity:.6;animation-duration:5.2s;animation-direction:reverse}" +
  "@keyframes ms-flow{to{stroke-dashoffset:-9.6}}@keyframes ms-dash{to{stroke-dashoffset:-28}}" +
  ".ms-traveller{fill:#ffd2a8;filter:drop-shadow(0 0 6px #f17f21)}" +
  ".ms-rings{position:absolute;left:50%;top:52%;width:min(52vw,380px);aspect-ratio:1;translate:-50% -50%}" +
  ".ms-rings i{position:absolute;inset:0;border-radius:50%;border:1.5px solid rgba(241,127,33,.55);box-shadow:0 0 34px rgba(241,127,33,.16) inset,0 0 24px rgba(241,127,33,.12);animation:ms-spin 46s linear infinite}" +
  ".ms-rings i:nth-child(2){inset:13%;border-color:rgba(217,106,53,.7);border-style:dashed;animation-duration:34s;animation-direction:reverse}" +
  ".ms-rings i:nth-child(3){inset:27%;border-color:rgba(255,179,122,.8);animation-duration:26s}" +
  "@keyframes ms-spin{to{rotate:360deg}}" +
  ".ms-kingwrap{position:absolute;left:50%;top:52%;translate:-50% -50%;height:82%;animation:ms-float 7s ease-in-out infinite alternate}" +
  ".ms-king{height:100%;width:auto;display:block;fill:rgba(20,11,4,.66);stroke:#f5c39a;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 18px rgba(241,127,33,.45))}" +
  "@keyframes ms-float{from{margin-top:6px}to{margin-top:-8px}}" +
  ".ms-smoke{position:absolute;border-radius:50%;background:radial-gradient(ellipse,rgba(255,196,150,.20),rgba(241,127,33,.06) 55%,transparent 72%);filter:blur(24px);mix-blend-mode:screen;animation:ms-drift 10s ease-in-out infinite alternate}" +
  ".ms-smoke--1{width:64%;height:44%;top:2%;right:4%}.ms-smoke--2{width:54%;height:38%;bottom:0;right:28%;animation-delay:2.6s;opacity:.8}.ms-smoke--3{width:44%;height:34%;top:32%;left:2%;animation-delay:4.8s;opacity:.65}" +
  "@keyframes ms-drift{0%{margin:0 0;scale:1;rotate:0deg}50%{margin:-26px -38px;scale:1.14;rotate:2deg;opacity:.85}100%{margin:-46px 24px;scale:1.24;rotate:-2deg;opacity:.6}}" +
  ".ms-curls path{fill:none;stroke:rgba(255,214,178,.34);stroke-width:.34;stroke-linecap:round;stroke-dasharray:2.4 3.2;filter:blur(.4px);animation:ms-flow 7s linear infinite}" +
  ".ms-embers{position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:screen}" +
  ".ms-pin{position:absolute;transform:translate(-50%,-50%);text-align:center;z-index:3}" +
  ".ms-pin i{display:block;width:12px;height:12px;margin:0 auto;border-radius:50%;background:#f17f21;box-shadow:0 0 0 6px rgba(241,127,33,.20),0 0 20px #f17f21;animation:ms-pulse 2.8s ease-in-out infinite}" +
  ".ms-pin span{display:inline-block;margin-top:10px;padding:4px 11px;border-radius:999px;background:rgba(8,5,3,.78);border:1px solid rgba(241,127,33,.4);font-size:12.5px;font-weight:800;color:#f6e9dc;white-space:nowrap}" +
  ".ms-pin--heart span{margin-top:64px}" +
  "@keyframes ms-pulse{50%{box-shadow:0 0 0 14px rgba(241,127,33,.05),0 0 28px #f17f21}}" +
  ".habits{grid-template-columns:1fr!important}.habits__sky{display:none!important}" +
  ".habit__g{display:none!important}" +
  ".tglobe{max-width:min(100%,560px)!important;overflow:visible!important}.tglobe__c{display:none!important}" +
  ".tglobe__core{position:relative!important;left:auto!important;top:auto!important;transform:none!important;width:auto!important;margin:0 auto!important}" +
  ".tglobe__orbit{position:relative!important;left:auto!important;top:auto!important;width:auto!important;height:auto!important;animation:none!important;display:flex!important;flex-wrap:wrap!important;justify-content:center!important;gap:8px!important;margin-top:16px!important}" +
  ".tglobe__chip{position:static!important;transform:none!important}.tglobe__chip>span{animation:none!important;white-space:normal!important;text-align:center}" +
  ".stack,.tools{flex-wrap:wrap!important;max-width:100%!important;box-sizing:border-box!important}" +
  "@media(max-width:640px){.mafia-scene{height:400px}.ms-rings{width:min(74vw,300px)}.ms-kingwrap{height:76%}.ms-pin span{font-size:11.5px;padding:3px 9px}.ms-pin--heart span{margin-top:52px}.phero__t{font-size:clamp(32px,9.2vw,42px)!important}.sh__t{font-size:clamp(27px,7.6vw,38px)!important}.phero{padding-block:calc(var(--hh) + 22px) 36px!important}}" +
  "@media(prefers-reduced-motion:reduce){.ms-smoke,.ms-pin i,.ms-route,.ms-territory,.ms-rings i,.ms-kingwrap,.ms-curls path{animation:none!important}}" +
  "</style>";

export function swapAboutCleanText(text: string, pathname: string): string {
  if (!/^\/(?:ar\/)?about\/?$/.test(pathname)) return text;
  let out = text;
  // Remove the habits constellation figure and team globe canvas: the
  // mafia hero is the only scene on About.
  out = out
    .replace(/<figure class="habits__sky"[\s\S]*?<\/figure>/, "")
    .replace(/<canvas class="tglobe__c"[^>]*><\/canvas>/, "")
    // Leaking star labels next to every habit row.
    .replace(/<span class="habit__g"[^>]*>[^<]*<\/span>/g, "")
    .replace(/[αβγδεζ]\s*Lyr/g, "");
  // Hero CTA (was missing on About): one primary action under the lead.
  if (!out.includes("about-hero-cta")) {
    const isAr = pathname.startsWith("/ar/");
    const cta =
      '<div class="btns about-hero-cta"><a class="btn btn--primary btn--lg" href="' +
      (isAr ? "/ar/contact/" : "/contact/") +
      '">' +
      (isAr ? "ابدأ مشروعك" : "Start your project") +
      "</a></div>";
    out = out.replace(/(<p class="phero__l"[^>]*>[\s\S]*?<\/p>)/, `$1${cta}`);
  }
  if (out.includes("</head>") && !out.includes("data-trio-about-clean"))
    out = out.replace("</head>", `${ABOUT_CLEAN_CSS}</head>`);
  // Remove the fixed sky canvas element if fx.js already added it in a
  // cached DOM snapshot; CSS above also hides it before paint settles.
  if (out.includes("</body>") && !out.includes("data-trio-about-clean-js"))
    out = out.replace(
      "</body>",
      "<script data-trio-about-clean-js>(function(){var s=document.querySelector('.sky');if(s)s.remove();})();</script></body>",
    );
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
    // Owner scope (2026-12-22): About AR/EN only reverts to the
    // checkpoint-before-mafia-animation-20261222 state (original
    // fonts/background/layout/animation). Every other preview page
    // keeps all later changes. About's checkpoint JS is already
    // distinguished by ?v=trio-online-20261222; its CSS gets a
    // checkpoint version below so the shared renamed CSS used by
    // other pages never breaks About's original class names.
    const isAboutPage = /^\/(?:ar\/)?about\/?$/.test(pathname);
    const isAboutCheckpointAsset =
      (pathname.endsWith(".css") &&
        url.searchParams.get("v") === "trio-about-checkpoint-20261222") ||
      ((pathname === "/assets/js/fx.js" || pathname === "/assets/js/intro.js") &&
        url.searchParams.get("v") === "trio-online-20261222");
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
            .replace(/\/assets\/js\/fx\.js(\?v=[^"#\s]*)?/g, "/assets/js/fx.js?v=trio-online-20261222")
            .replace(/\/assets\/js\/intro\.js(\?v=[^"#\s]*)?/g, "/assets/js/intro.js?v=trio-online-20261222"),
          ),
          url.origin,
        ),
      ),
      ),
    );
    const rewritten =
      isAboutPage || isAboutCheckpointAsset
        ? baseRewritten.replace(
            /(\/[^"#\s]+\.css)(\?v=[^"#\s]*)?/g,
            "$1?v=trio-about-checkpoint-20261222",
          )
        :
          swapAboutCleanText(swapMafiaAnimationText(baseRewritten), pathname).replace(
            /(\/[^"#\s]+\.css)(\?v=[^"#\s]*)?/g,
            "$1?v=trio-outline-orange-v2-20261222",
          );
    return new Response(request.method === "HEAD" ? null : rewritten, { headers });
  }
  headers.set("content-length", String(object.size));
  if (pathname.endsWith(".mp4")) headers.set("accept-ranges", "bytes");
  return new Response(request.method === "HEAD" ? null : object.body, { headers });
}
