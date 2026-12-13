import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { getHomeContent } from "@/lib/home.functions";
import { localized } from "@/lib/content.types";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { Cta } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";
import { BrandCharacter } from "@/components/ui/brand-character";

const SERVICE_SLUG: Record<string, string> = {
  "Logo Design": "logo-design", "Brand Identity": "brand-identity", "Branding Strategy": "branding-strategy",
  "Social Media Design": "social-media-design", "Social Media Management": "social-media-management",
  "Content Creation": "content-creation", "Video Editing": "video-editing", "Reels / Short-form": "reels-short-form",
  "Paid Advertising": "paid-advertising", "Media Buying": "media-buying",
  "Creative Strategy": "creative-strategy", "Marketing Strategy": "marketing-strategy",
};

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
      title: lang === "en" ? "Branding, Content & Media Buying Services in Egypt & Saudi Arabia — Trio Vibe" : "خدمات الهوية والمحتوى والميديا باينج في مصر والسعودية — Trio Vibe",
      description: lang === "en"
        ? "Brand identity, social media design and management, video, paid advertising and media buying in Egypt and Saudi Arabia. Published ranges from $250 per project."
        : "الهوية البصرية وتصميم وإدارة السوشيال ميديا والفيديو والإعلانات المدفوعة والميديا باينج في مصر والسعودية. نطاقات منشورة تبدأ من 250 دولارًا للمشروع.",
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
  const groups = [
    { discipline: "Brand", slug: "brand", name: ar ? "هوية" : "Identity" },
    { discipline: "Content", slug: "content", name: ar ? "محتوى" : "Content" },
    { discipline: "Performance", slug: "performance", name: ar ? "نمو" : "Growth" },
  ];
  return (
    <main className="container-site pb-24 pt-32 md:pt-40">
      <p className="eyebrow">{ar ? "الخدمات" : "Services"}</p>
      <h1 className="mt-4 max-w-4xl font-display text-[clamp(2rem,5vw,3.4rem)] font-bold leading-tight">
        {ar ? "ثلاث مجموعات. نظام نمو واحد." : "Three groups. One growth system."}
      </h1>
      <div className="relative">
        <BrandCharacter src="/brand-characters/chess-board.svg" tag={ar ? "كل حركة محسوبة" : "Every move counted"} className="absolute -top-24 end-0 hidden w-56 lg:block" />
        <BrandCharacter src="/brand-characters/ledger.svg" className="absolute end-64 top-2 hidden w-48 opacity-90 xl:block" />
      </div>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
        {ar
          ? "الهوية والمحتوى والأداء ليست خدمات منفصلة عندنا؛ كل مجموعة تدعم التي بعدها، وتتعامل مع فريق واحد مسؤول عن النتيجة."
          : "Identity, content and performance are not separate services here — each group feeds the next, with one team accountable for the result."}
      </p>
      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {groups.map((group, index) => {
          const items = content.capabilities.filter((item) => item.discipline === group.discipline);
          const service = content.services.find((item) => item.discipline === group.discipline);
          const intro = service ? localized(service, "intro", lang) : "";
          return (
            <Reveal key={group.discipline} delay={index * 0.06} className="spotlight flex flex-col rounded-2xl border border-border bg-card p-6 sm:p-8">
              <span className="bidi-num text-xs font-semibold text-primary">0{index + 1}</span>
              <h2 className="mt-3 font-display text-3xl font-bold">{group.name}</h2>
              {intro ? <p className="mt-3 text-base leading-8 text-muted-foreground">{intro}</p> : null}
              <ul className="mt-5 grid gap-2.5 border-t border-border pt-5">
                {items.map((item) => (
                  <li key={item.id}>
                    <a href={`/${lang}/services/${SERVICE_SLUG[item.title_en] ?? group.slug}`} className="group flex min-h-11 items-center gap-2.5 rounded-lg px-1 text-base transition-colors hover:text-primary">
                      <i aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary" />
                      <span className="flex-1">{localized(item, "title", lang)}</span>
                      <ArrowUpRight className="size-4 shrink-0 text-primary opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100" />
                    </a>
                  </li>
                ))}
              </ul>
              <a href={`/${lang}/services/${group.slug}`} className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-6 text-sm font-semibold text-primary">
                {ar ? "استكشف الخدمة" : "Explore the service"}
                <ArrowUpRight className="size-4 rtl:-scale-x-100" />
              </a>
            </Reveal>
          );
        })}
      </div>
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
