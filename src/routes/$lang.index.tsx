import { createFileRoute } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { HomePage } from "@/components/sections/home-page";
import { pageHead, jsonLd } from "@/components/seo/meta";

export const Route = createFileRoute("/$lang/")({
  loader: ({ params }) => getHomeContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const title = loaderData?.seo[`title_${lang}`] ?? "Trio Vibe — Marketing Agency in Egypt, Saudi Arabia & the UAE";
    const description = loaderData?.seo[`description_${lang}`] ?? "You imagine. We create.";
    const head = pageHead({ lang, siteUrl: loaderData?.siteUrl ?? "", path: `/${lang}`, title, description, ...(loaderData?.ogUrl ? { image: loaderData.ogUrl } : {}) });
    return { ...head, scripts: [jsonLd({ "@context": "https://schema.org", "@graph": [
      { "@type": "Organization", name: "Trio Vibe", url: `${loaderData?.siteUrl ?? ""}/${lang}`, logo: loaderData?.logoUrl, email: loaderData?.contact.email, areaServed: ["Egypt", "Saudi Arabia", "UAE"] },
      { "@type": "WebSite", name: "Trio Vibe", url: `${loaderData?.siteUrl ?? ""}/${lang}`, inLanguage: lang },
    ] })] };
  },
  component: HomeRoute,
});

function HomeRoute() { return <HomePage content={Route.useLoaderData()} />; }
