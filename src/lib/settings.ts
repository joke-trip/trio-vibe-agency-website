import type {
  AnalyticsSettings,
  BrandSettings,
  ContactSettings,
  Lang,
  SeoSettings,
  SettingsRow,
} from "./content.types";

const brandFallback: BrandSettings = {
  name_en: "Trio Vibe",
  name_ar: "Trio Vibe",
  tagline_en: "You imagine. We create.",
  tagline_ar: "أنت تتخيّل. نحن نصنع.",
  logo_path: "",
  og_path: "",
};
const contactFallback: ContactSettings = {
  phone: "",
  phone_display: "",
  whatsapp: "",
  email: "",
  instagram_handle: "",
  instagram_url: "",
  markets_en: [],
  markets_ar: [],
};

// Only keys parseSettings reads; filtering site_settings to these keeps
// hero/social/etc. rows out of every public query (egress).
export const SETTINGS_KEYS = ["brand", "contact", "seo", "analytics"] as const;

function setting<T>(rows: SettingsRow[], key: string, fallback: T): T {
  const row = rows.find((item) => item.key === key);
  return row ? ({ ...fallback, ...(row.value as unknown as T) } as T) : fallback;
}

export function parseSettings(rows: SettingsRow[], lang: Lang, siteUrl: string) {
  const brand = setting(rows, "brand", brandFallback);
  const contact = setting(rows, "contact", contactFallback);
  const seo = setting(rows, "seo", {
    title_en: "Trio Vibe — Marketing Agency in Egypt, Saudi Arabia & the UAE",
    title_ar: "وكالة تسويق وتصميم في مصر والسعودية والإمارات — Trio Vibe",
    description_en: "",
    description_ar: "",
  } satisfies SeoSettings);
  const analytics = setting(rows, "analytics", {
    ga4_id: "",
    meta_pixel_id: "",
  } satisfies AnalyticsSettings);
  return { lang, siteUrl, brand, contact, seo, analytics };
}

export function localePath(lang: Lang, path = "") {
  return `/${lang}${path ? (path.startsWith("/") ? path : `/${path}`) : ""}`;
}

export function absoluteUrl(siteUrl: string, path: string) {
  return new URL(path, siteUrl.endsWith("/") ? siteUrl : `${siteUrl}/`).toString();
}
