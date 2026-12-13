import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => { throw redirect({ to: "/$lang", params: { lang: "en" }, replace: true }); },
  head: () => ({
    meta: [
      { title: "Trio Vibe — Creative & Growth Agency" },
      { name: "description", content: "Brand identity, content systems and performance campaigns for Egypt, Saudi Arabia and the UAE." },
      { property: "og:title", content: "Trio Vibe — Creative & Growth Agency" },
      { property: "og:description", content: "You imagine. We create." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});
