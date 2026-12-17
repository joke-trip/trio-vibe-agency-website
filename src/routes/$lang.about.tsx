import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/sections/about";
import { breadcrumbJsonLd, jsonLd, pageHead } from "@/components/seo/meta";
import { getShellContent } from "@/lib/shell.functions";
import { FACEBOOK_PAGE_URL } from "@/lib/social";

export const Route = createFileRoute("/$lang/about")({
  loader: async ({ params }) => {
    const lang = params.lang as "en" | "ar";
    const shell = await getShellContent({ data: { lang } });
    return { lang, shell };
  },
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const siteUrl = loaderData?.shell.siteUrl ?? "";
    const title =
      lang === "en"
        ? "About Trio Vibe — Creative & Growth Agency in Egypt, Saudi Arabia & UAE"
        : "من نحن — Trio Vibe، وكالة إبداع ونمو في مصر والسعودية والإمارات";
    const description =
      lang === "en"
        ? "Every brand has a case. Trio Vibe gathers evidence, connects identity, content and advertising, and measures the result in Egypt, Saudi Arabia and the UAE."
        : "كل براند عنده قضية. Trio Vibe تجمع الأدلة وتربط الهوية والمحتوى والإعلان وتقيس النتيجة في مصر والسعودية والإمارات.";
    const head = pageHead({
      lang,
      siteUrl,
      path: `/${lang}/about`,
      title,
      description,
    });
    return {
      ...head,
      scripts: [
        breadcrumbJsonLd(lang, siteUrl, [
          ["Trio Vibe", `/${lang}`],
          [lang === "ar" ? "من نحن" : "About us", ""],
        ]),
        jsonLd({
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: title,
          description,
          inLanguage: lang,
          mainEntity: {
            "@type": "Organization",
            "@id": `${siteUrl}/#organization`,
            name: "Trio Vibe",
            url: `${siteUrl}/${lang}`,
            sameAs: [
              ...(loaderData?.shell.contact.instagram_url
                ? [loaderData.shell.contact.instagram_url]
                : []),
              FACEBOOK_PAGE_URL,
            ],
            slogan: lang === "ar" ? "أنت تتخيل، وإحنا نصنع" : "You imagine. We create.",
            areaServed: ["Egypt", "Saudi Arabia", "United Arab Emirates"],
          },
        }),
      ],
    };
  },
  component: AboutRoute,
});

function AboutRoute() {
  const { lang } = Route.useLoaderData();
  return <AboutPage lang={lang} />;
}
