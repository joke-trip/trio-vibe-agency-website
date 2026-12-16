// Href parsing for SmartLink/RouteLink, kept out of the component
// file so Fast Refresh only sees components there.

export type ParsedInternalHref = {
  to: string;
  params: Record<string, string>;
  search?: Record<string, string | number>;
  hash?: string;
};

const STATIC_SEGMENTS = new Set(["about", "pricing", "contact", "privacy", "terms"]);

export function parseInternalHref(href: string): ParsedInternalHref | null {
  if (!href.startsWith("/")) return null;
  const [beforeHash, hash] = href.split("#", 2);
  const [pathname, query] = (beforeHash ?? "").split("?", 2);
  const segments = (pathname ?? "").split("/").filter(Boolean).map(decodeURIComponent);
  const [lang, ...rest] = segments;
  if (lang !== "ar" && lang !== "en") return null;
  // File-like targets (downloads, feeds) must keep native anchor behaviour.
  if (rest.some((segment) => segment.includes("."))) return null;

  let to: string | null = null;
  const params: Record<string, string> = { lang };
  if (rest.length === 0) to = "/$lang";
  else if (rest.length === 1 && STATIC_SEGMENTS.has(rest[0]!)) to = `/$lang/${rest[0]}`;
  else if (rest.length === 1 && rest[0] === "work") to = "/$lang/work";
  else if (rest.length === 1 && rest[0] === "services") to = "/$lang/services";
  else if (rest.length === 1 && rest[0] === "insights") to = "/$lang/insights";
  else if (rest.length === 2 && rest[0] === "work") {
    to = "/$lang/work/$sector";
    params["sector"] = rest[1]!;
  } else if (rest.length === 3 && rest[0] === "work" && rest[1] === "case") {
    to = "/$lang/work/case/$slug";
    params["slug"] = rest[2]!;
  } else if (rest.length === 2 && rest[0] === "services") {
    to = "/$lang/services/$slug";
    params["slug"] = rest[1]!;
  } else if (rest.length === 3 && rest[0] === "insights" && rest[1] === "category") {
    to = "/$lang/insights/category/$category";
    params["category"] = rest[2]!;
  } else if (rest.length === 2 && rest[0] === "insights") {
    to = "/$lang/insights/$slug";
    params["slug"] = rest[1]!;
  } else if (rest.length === 2 && rest[0] === "markets") {
    to = "/$lang/markets/$market";
    params["market"] = rest[1]!;
  }
  if (!to) return null;

  let search: Record<string, string | number> | undefined;
  if (query) {
    search = {};
    for (const [key, value] of new URLSearchParams(query)) {
      // Insights pagination validates `page` as a number; every other
      // public search param (contact prefill, insights q/category) is a
      // string and must round-trip exactly.
      search[key] = key === "page" && /^\d+$/.test(value) ? Number(value) : value;
    }
    if (!Object.keys(search).length) search = undefined;
  }
  return { to, params, ...(search ? { search } : {}), ...(hash ? { hash } : {}) };
}
