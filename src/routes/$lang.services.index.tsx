import { createFileRoute } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { Cta } from "@/components/ui/cta";
import { ServiceIndex } from "@/components/sections/service-index";
import { BrandBook } from "@/components/sections/brand-book";
import { BrandCharacter } from "@/components/ui/brand-character";

// Services index: the three disciplines (identity / content / growth), each
// with its real capabilities, linking to its own service page. Replaces the
// old /services 404.
export const Route = createFileRoute("/$lang/services/")({
  loader: ({ params }) => getHomeContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}/services`,
      title: lang === "en" ? "Branding, Content & Media Buying Services in Egypt & Saudi Arabia — Trio Vibe" : "خدمات الهوية والمحتوى وشراء الإعلانات في مصر والسعودية — Trio Vibe",
      description: lang === "en"
        ? "Brand identity, social media design and management, video, paid advertising and media buying in Egypt and Saudi Arabia. Published ranges from $250 per project."
        : "الهوية البصرية وتصميم وإدارة السوشيال ميديا والفيديو والإعلانات المدفوعة وشراء الإعلانات في مصر والسعودية. نطاقات منشورة تبدأ من 250 دولارًا للمشروع.",
      ...(loaderData?.ogUrl ? { image: loaderData.ogUrl } : {}),
    });
    return { ...head, scripts: [breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [["Trio Vibe", `/${lang}`], [lang === "ar" ? "الخدمات" : "Services", ""]])] };
  },
  component: ServicesRoute,
});

function ServicesRoute() {
  const content = Route.useLoaderData();
  const { lang } = content;
  const ar = lang === "ar";
  return (
    <main className="container-site pb-24 pt-32 md:pt-40">
      <p className="eyebrow">{ar ? "الخدمات" : "Services"}</p>
      <h1 className="mt-4 max-w-4xl font-display text-[clamp(2rem,5vw,3.4rem)] font-bold leading-tight">
        {ar ? "خدماتنا" : "Our services"}
      </h1>
      <div className="relative">
        <BrandCharacter src="/brand/chess-queen.svg" tag={ar ? "كل حركة محسوبة" : "Every move counted"} className="pointer-events-none absolute -top-36 end-0 hidden w-48 lg:block" />
        <BrandCharacter src="/brand/detective-thinking.svg" className="pointer-events-none absolute -top-28 end-56 hidden w-40 opacity-90 xl:block" />
      </div>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
        {ar
          ? "هوية ومحتوى وأداء، بفريق واحد مسؤول عن النتيجة."
          : "Identity, content and performance, with one team accountable for the result."}
      </p>
      <div className="mt-12"><ServiceIndex capabilities={content.capabilities} services={content.services} lang={lang} /><BrandBook lang={lang} /></div>
      <div className="mt-16 rounded-2xl border border-primary/30 p-8 md:flex md:items-center md:justify-between">
        <h2 className="font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">
          {ar ? "غير متأكد من أين تبدأ؟" : "Not sure where to start?"}
        </h2>
        <div className="mt-6 md:mt-0">
          <Cta href={`/${lang}/contact`}>{ar ? "ابدأ مشروعك" : "Start a project"}</Cta>
        </div>
      </div>
    </main>
  );
}
