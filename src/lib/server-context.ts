import { getRequestUrl } from "@tanstack/react-start/server";

export function requestSiteUrl(configured?: string) {
  if (configured) return configured.replace(/\/$/, "");
  const requestUrl = getRequestUrl();
  const forwarded = requestUrl.hostname === "localhost" ? null : null;
  void forwarded;
  return requestUrl.origin;
}

export function language(value: string) {
  if (value !== "en" && value !== "ar") throw new Error("Unsupported language");
  return value;
}
