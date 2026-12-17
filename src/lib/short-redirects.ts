export const SHORT_REDIRECTS: Record<string, string> = {
  "/about": "/en/about",
  "/contact": "/en/contact",
  "/insights": "/en/insights",
  "/pricing": "/en/pricing",
  "/privacy": "/en/privacy",
  "/services": "/en/services",
  "/terms": "/en/terms",
  "/work": "/en/work",
  // Broken market/category shapes seen live -> canonical existing routes.
  "/ar/marketing-agency-egypt": "/ar/markets/egypt",
  "/en/marketing-agency-egypt": "/en/markets/egypt",
  "/ar/marketing-agency-saudi-arabia": "/ar/markets/saudi-arabia",
  "/en/marketing-agency-saudi-arabia": "/en/markets/saudi-arabia",
  "/ar/marketing-agency-uae": "/ar/markets/uae",
  "/en/marketing-agency-uae": "/en/markets/uae",
  "/ar/insights/online-booking-vs-platform": "/ar/insights/online-booking-ordering-own-or-platform",
  "/en/insights/online-booking-vs-platform": "/en/insights/online-booking-ordering-own-or-platform",
  "/ar/insights/marketing-strategy": "/ar/insights/category/e-marketing-tips",
  "/en/insights/marketing-strategy": "/en/insights/category/e-marketing-tips",
  "/insights/marketing-strategy": "/ar/insights/category/e-marketing-tips",
};

const LANGUAGE_SECTIONS = new Set([
  "about",
  "contact",
  "insights",
  "pricing",
  "privacy",
  "services",
  "terms",
  "work",
  "markets",
]);
/** Deep links without a language prefix (/services/logo-design) go to
 * the English canonical, preserving depth. Markets index has no page
 * of its own, so it lands on the primary market in the same language. */
export function languageRedirect(pathname: string): string | null {
  const clean = pathname.replace(/\/$/, "") || "/";
  if (clean === "/ar/markets") return "/ar/markets/egypt";
  if (clean === "/en/markets") return "/en/markets/egypt";
  const first = clean.split("/")[1] ?? "";
  if (!LANGUAGE_SECTIONS.has(first)) return null;
  if (clean === "/markets") return "/en/markets/egypt";
  return `/en${clean}`;
}
