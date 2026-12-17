import type { ServiceAreaId } from "./case-studies";

// Trio Vibe detective character system. The method is inspired by specialist
// mascots: one recognisable character, one role, one prop and one evidence
// label per use. The character, wardrobe, props and language are Trio Vibe's
// own mafia/detective identity; no OG gorilla artwork or pose is copied.
export type DetectiveRoleId =
  | "market-strategist"
  | "brand-architect"
  | "content-producer"
  | "digital-engineer"
  | "media-planner"
  | "community-builder"
  | "experience-designer"
  | "account-lead";

export type DetectiveRole = {
  id: DetectiveRoleId;
  serviceArea: ServiceAreaId;
  title_en: string;
  title_ar: string;
  job_en: string;
  job_ar: string;
  tag_en: string;
  tag_ar: string;
  detective: string;
  prop: string;
  propAlt_en: string;
  propAlt_ar: string;
};

export const detectiveRoles: DetectiveRole[] = [
  {
    id: "market-strategist",
    serviceArea: "marketing-strategy",
    title_en: "The Market Strategist",
    title_ar: "محقق السوق",
    job_en: "Finds customer signals, competitor gaps and the commercial move.",
    job_ar: "يلاقي إشارات العميل وفجوات المنافسين والحركة التجارية الصح.",
    tag_en: "Evidence before spend",
    tag_ar: "الدليل قبل الإنفاق",
    detective: "https://media.triovibe.agency/site/v2/brand/detective-magnifier.webp",
    prop: "https://media.triovibe.agency/site/v2/brand/prop-magnifier.webp",
    propAlt_en: "Chess queen prop",
    propAlt_ar: "قطعة شطرنج",
  },
  {
    id: "brand-architect",
    serviceArea: "branding-design",
    title_en: "The Brand Architect",
    title_ar: "مهندس العلامة",
    job_en: "Builds naming, identity, packaging and profiles into one system.",
    job_ar: "يبني التسمية والهوية والعبوات والبروفايل كنظام واحد.",
    tag_en: "One recognisable system",
    tag_ar: "نظام واحد يتعرف",
    detective: "https://media.triovibe.agency/site/v2/brand/detective-lapel.webp",
    prop: "https://media.triovibe.agency/site/v2/brand/prop-fedora.webp",
    propAlt_en: "Fingerprint evidence prop",
    propAlt_ar: "بصمة دليل",
  },
  {
    id: "content-producer",
    serviceArea: "content-digital",
    title_en: "The Content Producer",
    title_ar: "منتج المحتوى",
    job_en: "Turns the case into photo, video, reels and posts people remember.",
    job_ar: "يحوّل القضية لتصوير وفيديو وريلز وبوستات تتفتكر.",
    tag_en: "Make the evidence visible",
    tag_ar: "خلّي الدليل يتشاف",
    detective: "https://media.triovibe.agency/site/v2/brand/detective-notes.webp",
    prop: "https://media.triovibe.agency/site/v2/brand/prop-camera.webp",
    propAlt_en: "Bullet and target prop",
    propAlt_ar: "رصاصة وهدف",
  },
  {
    id: "digital-engineer",
    serviceArea: "content-digital",
    title_en: "The Digital Engineer",
    title_ar: "مهندس النمو الرقمي",
    job_en: "Connects channels, tracking and numbers so activity can improve.",
    job_ar: "يربط القنوات والتتبع والأرقام عشان النشاط يتحسن.",
    tag_en: "Measure the trail",
    tag_ar: "قِس أثر الخيط",
    detective: "https://media.triovibe.agency/site/v2/brand/detective-inspecting.webp",
    prop: "https://media.triovibe.agency/site/v2/brand/prop-stopwatch.webp",
    propAlt_en: "Evidence board prop",
    propAlt_ar: "لوحة أدلة",
  },
  {
    id: "media-planner",
    serviceArea: "content-digital",
    title_en: "The Media Planner",
    title_ar: "مخطط الإعلانات",
    job_en: "Decides where attention matters and how budget follows the goal.",
    job_ar: "يقرر فين الانتباه مهم وإزاي الميزانية تمشي ورا الهدف.",
    tag_en: "Budget with a job",
    tag_ar: "ميزانية ليها مهمة",
    detective: "https://media.triovibe.agency/site/v2/brand/detective-presenting.webp",
    prop: "https://media.triovibe.agency/site/v2/brand/prop-telephone.webp",
    propAlt_en: "Target prop",
    propAlt_ar: "هدف",
  },
  {
    id: "community-builder",
    serviceArea: "content-digital",
    title_en: "The Community Builder",
    title_ar: "باني المجتمع",
    job_en: "Shapes social rhythm around how audiences actually respond.",
    job_ar: "يشكل إيقاع السوشيال حول رد فعل الجمهور الحقيقي.",
    tag_en: "Conversations, not noise",
    tag_ar: "محادثات مش ضوضاء",
    detective: "https://media.triovibe.agency/site/v2/brand/detective-mobile.webp",
    prop: "https://media.triovibe.agency/site/v2/brand/prop-microphone.webp",
    propAlt_en: "Fingerprint prop",
    propAlt_ar: "بصمة",
  },
  {
    id: "experience-designer",
    serviceArea: "websites-apps",
    title_en: "The Experience Designer",
    title_ar: "مصمم التجربة",
    job_en: "Designs websites and apps around the visitor's next step.",
    job_ar: "يصمم المواقع والتطبيقات حول خطوة الزائر التالية.",
    tag_en: "Every screen leads somewhere",
    tag_ar: "كل شاشة بتودي لمكان",
    detective: "https://media.triovibe.agency/site/v2/brand/detective-approaching.webp",
    prop: "https://media.triovibe.agency/site/v2/brand/prop-exhibit-tag.webp",
    propAlt_en: "Evidence board prop",
    propAlt_ar: "لوحة أدلة",
  },
  {
    id: "account-lead",
    serviceArea: "marketing-strategy",
    title_en: "The Account Lead",
    title_ar: "قائد ملف العميل",
    job_en: "Keeps context, priorities and delivery moving from brief to handover.",
    job_ar: "يحافظ على السياق والأولويات والتسليم من البريف للتسليم النهائي.",
    tag_en: "One file, one owner",
    tag_ar: "ملف واحد ومسؤول واحد",
    detective: "https://media.triovibe.agency/site/v2/brand/detective-folder.webp",
    prop: "https://media.triovibe.agency/site/v2/brand/prop-briefcase.webp",
    propAlt_en: "Growth briefcase prop",
    propAlt_ar: "حقيبة نمو",
  },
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
