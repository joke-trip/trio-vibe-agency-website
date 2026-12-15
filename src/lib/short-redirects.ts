export const SHORT_REDIRECTS: Record<string, string> = {
  "/about": "/en/about", "/contact": "/en/contact", "/insights": "/en/insights",
  "/pricing": "/en/pricing", "/privacy": "/en/privacy", "/services": "/en/services",
  "/terms": "/en/terms", "/work": "/en/work",
  // Broken market/category shapes seen live -> canonical existing routes.
  "/ar/marketing-agency-egypt": "/ar/markets/egypt",
  "/en/marketing-agency-egypt": "/en/markets/egypt",
  "/ar/marketing-agency-saudi-arabia": "/ar/markets/saudi-arabia",
  "/en/marketing-agency-saudi-arabia": "/en/markets/saudi-arabia",
  "/ar/marketing-agency-uae": "/ar/markets/uae",
  "/en/marketing-agency-uae": "/en/markets/uae",
  "/ar/insights/marketing-strategy": "/ar/insights/category/e-marketing-tips",
  "/en/insights/marketing-strategy": "/en/insights/category/e-marketing-tips",
  "/insights/marketing-strategy": "/ar/insights/category/e-marketing-tips",
};
