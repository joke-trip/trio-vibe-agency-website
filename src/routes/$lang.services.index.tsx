import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { getHomeContent } from "@/lib/home.functions";
import { localized } from "@/lib/content.types";
import { pageHead } from "@/components/seo/meta";
import { Cta } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";

// Services index: the three disciplines (identity / content / growth), each
// with its real capabilities, linking to its own service page. Replaces the
// old /services 404.
export const Route = createFileRoute("/$lang/services/")({
  loader: ({ params }) => getHomeContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    return pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}/services`,
      title: lang === "en" ? "Services — Trio Vibe" : "الخدمات — Trio Vibe",
      description: lang === "en"
        ? "Trio Vibe services in three groups: brand identity, content & social, and performance & media buying — one growth system."
        : "خدمات Trio Vibe في ثلاث مجموعات: الهوية البصرية، المحتوى والسوشيال، والأداء والميديا باينج — نظام نمو واحد.",
      ...(loaderData?.ogUrl ? { image: loaderData.ogUrl } : {}),
    });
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
      <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
        {ar
          ? "الهوية والمحتوى والأداء مش خدمات منفصلة عندنا — كل مجموعة بتغذي اللي بعدها، وانت بتتعامل مع فريق واحد مسؤول عن النتيجة."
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
                  <li key={item.id} className="flex items-center gap-2.5 text-base">
                    <i aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary" />
                    {localized(item, "title", lang)}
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
          {ar ? "مش متأكد تبدأ منين؟" : "Not sure where to start?"}
        </h2>
        <div className="mt-6 md:mt-0">
          <Cta href={`/${lang}/contact`}>{ar ? "ابدأ مشروعك" : "Start a project"}</Cta>
        </div>
      </div>
    </main>
  );
}
