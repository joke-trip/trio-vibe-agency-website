import { createFileRoute, redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { preferredLanguage } from "@/lib/url";

// Reads Accept-Language on the server; Arabic is the home default
// when the browser states no preference.
const detectPreferredLanguage = createServerFn({ method: "GET" }).handler(
  async (): Promise<"en" | "ar"> => {
    try {
      const { getRequestHeader } = await import("@tanstack/react-start/server");
      return preferredLanguage(getRequestHeader("accept-language"));
    } catch {
      return "ar";
    }
  },
);

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    let lang: "en" | "ar" = "ar";
    try {
      lang = await detectPreferredLanguage();
    } catch {
      // Client-side fallback if the server check is unavailable.
      if (typeof navigator !== "undefined")
        lang = navigator.language.toLowerCase().startsWith("en") ? "en" : "ar";
    }
    throw redirect({ to: "/$lang", params: { lang }, replace: true });
  },
  head: () => ({
    meta: [
      { title: "Trio Vibe — Marketing Agency in Egypt, Saudi Arabia & the UAE" },
      {
        name: "description",
        content:
          "Brand identity, content systems and performance campaigns for Egypt, Saudi Arabia and the UAE.",
      },
      {
        property: "og:title",
        content: "Trio Vibe — Marketing Agency in Egypt, Saudi Arabia & the UAE",
      },
      { property: "og:description", content: "You imagine. We create." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});
