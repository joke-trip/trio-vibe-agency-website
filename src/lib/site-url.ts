// SITE_URL is the only absolute-URL base (project rule). Until the
// final domain is connected and SITE_URL points at it, the site is
// served from a temporary host (lovable.app) that must not be indexed
// or canonicalised: search signals would split between the temporary
// host and the real domain. Setting SITE_URL to the final https
// domain flips every guard below back to indexable in one place.
export function configuredSiteUrl(configured?: string | null): string {
  const value = (configured ?? "").trim().replace(/\/$/, "");
  if (!value) return "";
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname === "/" ? "" : url.pathname.replace(/\/$/, "")}`;
  } catch {
    return "";
  }
}

export function isIndexableSiteUrl(siteUrl: string): boolean {
  try {
    const url = new URL(siteUrl);
    if (url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".invalid")) return false;
    if (host === "lovable.app" || host.endsWith(".lovable.app")) return false;
    return true;
  } catch {
    return false;
  }
}
