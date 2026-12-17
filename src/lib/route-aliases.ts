// Legacy slug aliases used by route loaders (entry bundle) for
// canonical redirects. Kept out of fallback-content.ts: importing these
// two small maps from there pulled the whole 78 KB fallback catalogue
// into every page's modulepreload list. fallback-content re-exports
// them for existing server/component callers.
export const sectorAlias: Record<string, string> = {
  agency: "agency-b2b",
  charity: "nonprofit-charity",
  nonprofit: "nonprofit-charity",
  business: "business-management",
  medical: "medical-clinics",
  beauty: "beauty-aesthetics",
  products: "products-ecommerce",
};

// Legacy DB category slugs (brand12 / performance2026 style) map to the
// canonical category; old URLs redirect instead of duplicating categories.
export const categoryAlias: Record<string, string> = {
  brand12: "brand-identity",
  "brand-12": "brand-identity",
  brand: "brand-identity",
  performance2026: "performance-media-buying",
  "performance-2026": "performance-media-buying",
  performance: "performance-media-buying",
  tips: "e-marketing-tips",
  sectors: "sector-guides",
  "marketing-strategy": "e-marketing-tips",
  strategy: "e-marketing-tips",
};

// One transferred article was catalogued under SEO although its topic is
// the booking/ordering system decision (own site vs platform). The DB row
// inherited that category, so display surfaces canonicalise this slug to
// e-marketing-tips in code instead of rewriting production data.
export const articleCategoryOverride: Record<string, string> = {
  "online-booking-ordering-own-or-platform": "e-marketing-tips",
};
