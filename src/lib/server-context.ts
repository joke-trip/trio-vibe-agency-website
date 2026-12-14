import { configuredSiteUrl } from "./site-url";

// Only the configured SITE_URL may act as the absolute-URL base.
// Falling back to the request origin canonicalised every page to the
// temporary lovable.app host; with no SITE_URL the site stays
// relative + noindex until the final domain is connected.
export function requestSiteUrl(configured?: string) {
  return configuredSiteUrl(configured);
}

export function language(value: string) {
  if (value !== "en" && value !== "ar") throw new Error("Unsupported language");
  return value;
}
