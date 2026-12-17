import { createFileRoute } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { HomePage } from "@/components/sections/home-page";
import { marketTitle, pageHead, jsonLd } from "@/components/seo/meta";
import { FACEBOOK_PAGE_URL } from "@/lib/social";

export const Route = createFileRoute("/$lang/")({
  // Loader data stays fresh for a minute on client navigation (the
  // server function caches the same window); sections themselves are
  // all in the initial DOM/SSR output.
  staleTime: 60_000,
  loader: ({ params }) =>
    getHomeContent({ data: { lang: params.lang as "en" | "ar", scope: "home" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const title =
      marketTitle(loaderData?.seo[`title_${lang}`] ?? "", lang) ||
      "Trio Vibe — Marketing Agency in Egypt, Saudi Arabia & the UAE";
    const rawDescription = loaderData?.seo[`description_${lang}`] ?? "";
    const description =
      rawDescription.length >= 110
        ? rawDescription
        : lang === "ar"
          ? "وكالة إبداع ونمو في مصر والسعودية والإمارات: هوية بصرية ومحتوى وإعلانات مدفوعة ومواقع، بأسعار منشورة ورد خلال يوم عمل واحد."
          : "Creative and growth agency in Egypt, Saudi Arabia and the UAE: brand identity, content, paid advertising and websites, with published pricing and a reply within one business day.";
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}`,
      title,
      description,
    });
    return {
      ...head,
      scripts: [
        jsonLd({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": `${loaderData?.siteUrl ?? ""}/#organization`,
              name: "Trio Vibe",
              url: `${loaderData?.siteUrl ?? ""}/${lang}`,
              logo: `${loaderData?.siteUrl ?? ""}/brand/trio-vibe-logo-v3.svg`,
              email: loaderData?.contact.email,
              areaServed: ["Egypt", "Saudi Arabia", "UAE"],
              sameAs: [
                ...(loaderData?.contact.instagram_url ? [loaderData.contact.instagram_url] : []),
                FACEBOOK_PAGE_URL,
              ],
            },
            {
              "@type": "WebSite",
              name: "Trio Vibe",
              url: `${loaderData?.siteUrl ?? ""}/${lang}`,
              inLanguage: lang,
            },
          ],
        }),
      ],
    };
  },
  component: HomeRoute,
});

function HomeRoute() {
  return <HomePage content={Route.useLoaderData()} />;
}
