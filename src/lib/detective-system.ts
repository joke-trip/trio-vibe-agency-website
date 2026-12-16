import type { ServiceAreaId } from "./case-studies";

// Trio Vibe Don's-men character system: one recognisable character in a
// black overcoat, one role, one prop and one ledger-of-influence label per
// use. The character, wardrobe, props and language are Trio Vibe's own
// Italian-mafia luxury identity; no OG gorilla artwork or pose is copied.
export type DetectiveRoleId =
  | "market-strategist" | "brand-architect" | "content-producer"
  | "digital-engineer" | "media-planner" | "community-builder"
  | "experience-designer" | "account-lead";

export type DetectiveRole = {
  id: DetectiveRoleId;
  serviceArea: ServiceAreaId;
  title_en: string; title_ar: string;
  job_en: string; job_ar: string;
  tag_en: string; tag_ar: string;
  detective: string;
  prop: string;
  propAlt_en: string; propAlt_ar: string;
};

export const detectiveRoles: DetectiveRole[] = [
  { id: "market-strategist", serviceArea: "marketing-strategy", title_en: "The Market Strategist", title_ar: "رجل السوق", job_en: "Reads the market in silence, finds competitor gaps and settles the commercial move before money moves.", job_ar: "يقرأ السوق بصمت، ويلاقي ثغرات المنافسين، ويحسم الحركة التجارية قبل ما الفلوس تتحرك.", tag_en: "The Don decides before spend", tag_ar: "الدون يقرر قبل الصرف", detective: "https://media.triovibe.agency/site/v2/brand/detective-magnifier.webp", prop: "https://media.triovibe.agency/site/v2/brand/prop-magnifier.webp", propAlt_en: "Chess queen prop", propAlt_ar: "قطعة شطرنج" },
  { id: "brand-architect", serviceArea: "branding-design", title_en: "The Brand Architect", title_ar: "مهندس العلامة", job_en: "Cuts naming, identity, packaging and profiles to measure, like an overcoat no one mistakes for another.", job_ar: "يفصّل التسمية والهوية والعبوات والبروفايل على المقاس، كبالطو لا يخطئه أحد.", tag_en: "Recognised before a word", tag_ar: "يتعرف قبل ما يتكلم", detective: "https://media.triovibe.agency/site/v2/brand/detective-lapel.webp", prop: "https://media.triovibe.agency/site/v2/brand/prop-fedora.webp", propAlt_en: "Don's wax seal prop", propAlt_ar: "ختم الدون الشمعي" },
  { id: "content-producer", serviceArea: "content-digital", title_en: "The Content Producer", title_ar: "منتج المحتوى", job_en: "Turns the plan of influence into photo, video, reels and posts that linger like cigar smoke.", job_ar: "يحوّل خطة النفوذ لتصوير وفيديو وريلز وبوستات تفضل عالقة كدخان السيجار.", tag_en: "Impossible to ignore", tag_ar: "حضور لا يُتجاهل", detective: "https://media.triovibe.agency/site/v2/brand/detective-notes.webp", prop: "https://media.triovibe.agency/site/v2/brand/prop-camera.webp", propAlt_en: "Bullet and target prop", propAlt_ar: "رصاصة وهدف" },
  { id: "digital-engineer", serviceArea: "content-digital", title_en: "The Digital Engineer", title_ar: "مهندس النمو الرقمي", job_en: "Keeps the ledger: channels, tracking and numbers recorded so every move answers to a result.", job_ar: "يمسك الدفتر: قنوات وتتبع وأرقام مسجلة عشان كل حركة تتحاسب بنتيجة.", tag_en: "The number judges", tag_ar: "الرقم يحكم", detective: "https://media.triovibe.agency/site/v2/brand/detective-inspecting.webp", prop: "https://media.triovibe.agency/site/v2/brand/prop-stopwatch.webp", propAlt_en: "Ledger of influence prop", propAlt_ar: "دفتر النفوذ" },
  { id: "media-planner", serviceArea: "content-digital", title_en: "The Media Planner", title_ar: "مخطط الإعلانات", job_en: "Decides where attention is worth buying and makes every pound of budget obey the goal.", job_ar: "يقرر فين الانتباه يستاهل يتشري، ويخلي كل جنيه في الميزانية يطيع الهدف.", tag_en: "Every pound obeys", tag_ar: "كل جنيه له أمر", detective: "https://media.triovibe.agency/site/v2/brand/detective-presenting.webp", prop: "https://media.triovibe.agency/site/v2/brand/prop-telephone.webp", propAlt_en: "Target prop", propAlt_ar: "هدف" },
  { id: "community-builder", serviceArea: "content-digital", title_en: "The Community Builder", title_ar: "باني المجتمع", job_en: "Builds a following that speaks of the brand with respect, shaped around how audiences truly respond.", job_ar: "يبني جمهورًا يتكلم عن العلامة باحترام، على إيقاع رد فعله الحقيقي.", tag_en: "Respect, spoken aloud", tag_ar: "احترام يتقال بصوت عالٍ", detective: "https://media.triovibe.agency/site/v2/brand/detective-mobile.webp", prop: "https://media.triovibe.agency/site/v2/brand/prop-microphone.webp", propAlt_en: "Don's wax seal prop", propAlt_ar: "ختم الدون الشمعي" },
  { id: "experience-designer", serviceArea: "websites-apps", title_en: "The Experience Designer", title_ar: "مصمم التجربة", job_en: "Designs websites and apps like a luxury door: no friction, every screen leading toward the deal.", job_ar: "يصمم المواقع والتطبيقات كباب فاخر: بلا احتكاك، وكل شاشة تقرّب من الصفقة.", tag_en: "Every screen toward the deal", tag_ar: "كل شاشة نحو الصفقة", detective: "https://media.triovibe.agency/site/v2/brand/detective-approaching.webp", prop: "https://media.triovibe.agency/site/v2/brand/prop-exhibit-tag.webp", propAlt_en: "Ledger of influence prop", propAlt_ar: "دفتر النفوذ" },
  { id: "account-lead", serviceArea: "marketing-strategy", title_en: "The Don's Right Hand", title_ar: "يد الدون اليمنى", job_en: "Holds the pact with the client: context, priorities and delivery guarded from brief to handover.", job_ar: "يمسك عهد العميل: السياق والأولويات والتسليم محروسة من البريف للتسليم النهائي.", tag_en: "One pact, one word, one owner", tag_ar: "عهد واحد، كلمة واحدة، مسؤول واحد", detective: "https://media.triovibe.agency/site/v2/brand/detective-folder.webp", prop: "https://media.triovibe.agency/site/v2/brand/prop-briefcase.webp", propAlt_en: "Growth briefcase prop", propAlt_ar: "حقيبة نمو" },
];

export const detectiveRoleById = (id: DetectiveRoleId) =>
  detectiveRoles.find((role) => role.id === id) ?? detectiveRoles[0]!;

export function detectiveRoleForCategory(category: string): DetectiveRole {
  if (category === "brand-identity") return detectiveRoleById("brand-architect");
  if (category === "seo") return detectiveRoleById("digital-engineer");
  if (category === "performance-media-buying") return detectiveRoleById("media-planner");
  if (category === "ai-marketing") return detectiveRoleById("content-producer");
  if (category === "sector-guides") return detectiveRoleById("account-lead");
  return detectiveRoleById("market-strategist");
}

export function detectiveRoleForServiceArea(area: ServiceAreaId): DetectiveRole {
  return detectiveRoles.find((role) => role.serviceArea === area) ?? detectiveRoles[0]!;
}
