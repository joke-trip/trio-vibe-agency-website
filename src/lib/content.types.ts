import type { Tables } from "@/integrations/supabase/types";
import type { Testimonial } from "@/lib/testimonials";
import type { ClientLogo } from "@/lib/og-client-logos";

export type Lang = "en" | "ar";
export type MediaRow = Tables<"media">;
export type Media = MediaRow & {
  src: string;
  webpSrcSet: string;
  avifSrcSet: string;
};
export type SettingsRow = Tables<"site_settings">;
export type BrandSettings = {
  name_en: string;
  name_ar: string;
  tagline_en: string;
  tagline_ar: string;
  logo_path: string;
  og_path: string;
};
export type ContactSettings = {
  phone: string;
  phone_display: string;
  whatsapp: string;
  email: string;
  instagram_handle: string;
  instagram_url: string;
  markets_en: string[];
  markets_ar: string[];
  notification_webhook?: string;
};
export type SeoSettings = {
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
};
export type AnalyticsSettings = { ga4_id: string; meta_pixel_id: string };
export type ShellSector = { slug: string; name_en: string; name_ar: string };
export type ShellContent = {
  sectors?: ShellSector[];
  lang: Lang;
  siteUrl: string;
  logoUrl: string;
  ogUrl: string;
  brand: BrandSettings;
  contact: ContactSettings;
  seo: SeoSettings;
  analytics: AnalyticsSettings;
};
export type HomeContent = ShellContent & {
  // Phase B content, read from Supabase with the built-in copy as the fallback.
  // Optional so older fixtures and tests keep working; a missing list renders
  // the constant instead.
  testimonials?: Testimonial[];
  clientLogos?: ClientLogo[];
  sections: Tables<"sections">[];
  stats: Tables<"stats">[];
  cases: Tables<"cases">[];
  portfolio: Tables<"portfolio_items">[];
  capabilities: Tables<"capabilities">[];
  channels: Tables<"channels">[];
  pillars: Tables<"pillars">[];
  steps: Tables<"process_steps">[];
  toolGroups: Tables<"tool_groups">[];
  tools: Tables<"tools">[];
  documents: Tables<"documents">[];
  documentUrls: Record<string, string>;
  services: Tables<"services">[];
  sectors: Tables<"sectors">[];
  sectorCounts: Record<string, number>;
  sectorCovers: Record<string, Media>;
  caseCovers: Record<string, Media>;
  sectorWall: Media[];
  articles: Tables<"articles">[];
  categories: Tables<"article_categories">[];
  media: Record<string, Media>;
};
export type SectorContent = ShellContent & {
  sector: Tables<"sectors">;
  sectors: Tables<"sectors">[];
  sectorCounts: Record<string, number>;
  items: Media[];
  total: number;
  page: number;
  services: Tables<"services">[];
  articles: Tables<"articles">[];
};
export type ServiceContent = ShellContent & {
  service: Tables<"services">;
  capabilities: Tables<"capabilities">[];
  steps: Tables<"process_steps">[];
  sectors: Tables<"sectors">[];
  articles: Tables<"articles">[];
  faqs: Tables<"faqs">[];
  media: Record<string, Media>;
};
export type InsightsContent = ShellContent & {
  articles: Tables<"articles">[];
  featured: Tables<"articles"> | null;
  categories: Tables<"article_categories">[];
  media: Record<string, Media>;
  total: number;
  page: number;
  query: string;
  category: string;
};
export type ArticleContent = ShellContent & {
  article: Tables<"articles">;
  category: Tables<"article_categories"> | null;
  cover: Media | null;
  services: Tables<"services">[];
  sectors: Tables<"sectors">[];
  related: Tables<"articles">[];
  documents: Tables<"documents">[];
  documentUrls: Record<string, string>;
  downloadSection: Tables<"sections"> | null;
};

const SPELLING: [RegExp, string][] = [
  // Unproven claims stripped at render time until evidence exists in DB.
  [/ with no additional input required from the client\.?/gi, "."],
  [/ دون أي مجهود إضافي من العميل\.?/g, "."],
  [/\b300\+\s*(clients?|brands?|projects?|عميل|علامة|مشروع)?/gi, ""],
  [/الأكثر اختيارًا|Most chosen/gi, ""],
  [/ايجنسي/g, "الوكالات"], [/الطبي والعيادات/g, "العيادات والرعاية الصحية"], [/ادارة اعمال/g, "إدارة الأعمال"], [/إدارة اعمال/g, "إدارة الأعمال"],
[/عربيات/g, "السيارات"],
  [/انشاءات/g, "إنشاءات"], [/الانطلاق/g, "الانطلاق"], [/ادارة/g, "إدارة"], [/اعمال/g, "أعمال"],
  [/شغلنا/g, "أعمالنا"], [/حجم الشغل/g, "حجم العمل"],
  // One Egypt+Gulf register: no phonetic transliteration in DB copy either.
  [/الكيس ستاديز/g, "دراسات الحالة"], [/البورتفليو/g, "معرض الأعمال"], [/بورتفليو/g, "معرض الأعمال"], [/\bCase studies\b/g, "دراسات الحالة"], [/\bPortfolio\b/g, "معرض الأعمال"],
  [/الأوت دور/g, "الإعلانات الخارجية"], [/حملة اشتغلناها/g, "حملة نفّذناها"], [/عميل خدمناه/g, "عميل عملنا معه"],
  [/ليست كريتيف العميل/g, "ليست تصميم العميل نفسه"], [/استراتيجية الكريتيف/g, "استراتيجية المحتوى الإعلاني"],
  [/الكريتيف/g, "المحتوى الإعلاني"], [/كريتيف/g, "محتوى إعلاني"], [/الميديا باينج/g, "شراء الإعلانات"],
  [/(\d)(صورة|صور|images?\b)/g, "$1 $2"], [/©\s*(\d{4})\s*TRIO/gi, "© $1 TRIO"],
  // Collapse horizontal spaces only. Collapsing \s+ also ate the newlines
  // in article/service markdown, turning every heading into a giant block
  // that swallowed the following paragraph (and broke the table of contents).
  [/[ \t]+([،.؟!])/g, "$1"], [/[ \t]{2,}/g, " "], [/[ \t]+\n/g, "\n"],
];
export function imagesWord(count: number, lang: Lang): string {
  if (lang === "en") return count === 1 ? "image" : "images";
  return count >= 3 && count <= 10 ? "صور" : "صورة";
}
/** Legacy sector spellings inside free text (alt text, captions) that never
 * passes through localized(): ايجنسي / عربيات / ادارة اعمال. */
export function cleanLegacyArabic(value: string): string {
  return value
    .replace(/ايجنسي/g, "الوكالات")
    .replace(/عربيات/g, "السيارات")
    .replace(/ادارة اعمال|إدارة اعمال/g, "إدارة الأعمال")
    .replace(/انشاءات/g, "إنشاءات")
    .replace(/الطبي والعيادات/g, "العيادات والرعاية الصحية")
    .replace(/الكيس ستاديز/g, "دراسات الحالة").replace(/البورتفليو|بورتفليو/g, "معرض الأعمال").replace(/\bCase studies\b/g, "دراسات الحالة").replace(/\bPortfolio\b/g, "معرض الأعمال")
    .replace(/ليست كريتيف العميل/g, "ليست تصميم العميل نفسه")
    .replace(/الكريتيف/g, "المحتوى الإعلاني").replace(/كريتيف/g, "محتوى إعلاني");
}
export function localized(row: object, field: string, lang: Lang): string {
  const value = (row as Record<string, unknown>)[`${field}_${lang}`];
  if (typeof value !== "string") return "";
  return lang === "ar" ? SPELLING.reduce((v, [re, to]) => v.replace(re, to), value).trim() : value;
}

export function otherLang(lang: Lang): Lang {
  return lang === "en" ? "ar" : "en";
}
