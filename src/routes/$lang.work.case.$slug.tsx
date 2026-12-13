import { createFileRoute, notFound } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { pageHead, jsonLd, breadcrumbJsonLd } from "@/components/seo/meta";
import { localized } from "@/lib/content.types";
import { MediaImage } from "@/components/ui/media-image";

const sectorFor: Record<string, string> = {
  "reflection-point": "agency-b2b",
  "beauty-select": "beauty-aesthetics",
  luxury: "products-ecommerce",
  khadija: "products-ecommerce",
};

export const Route = createFileRoute("/$lang/work/case/$slug")({
  loader: async ({ params }) => {
    const content = await getHomeContent({ data: { lang: params.lang as "en" | "ar" } });
    const item = content.cases.find((c) => c.slug === params.slug);
    if (!item) throw notFound();
    return { content, item };
  },
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const item = loaderData?.item;
    const head = pageHead({
      lang,
      siteUrl: loaderData?.content.siteUrl ?? "",
      path: `/${lang}/work/case/${params.slug}`,
      title: item ? `${localized(item, "title", lang)} — ${lang === "ar" ? "حالة موثقة" : "Documented case"} — Trio Vibe` : "Trio Vibe",
      description: item ? localized(item, "description", lang) : "",
      ...(loaderData?.content.ogUrl ? { image: loaderData.content.ogUrl } : {}),
    });
    return { ...head, scripts: [
      jsonLd({ "@context": "https://schema.org", "@type": "Article", headline: item ? localized(item, "title", lang) : "Trio Vibe", description: item ? localized(item, "description", lang) : "", inLanguage: lang, author: { "@type": "Organization", name: "Trio Vibe" }, publisher: { "@type": "Organization", name: "Trio Vibe" } }),
      breadcrumbJsonLd(lang, loaderData?.content.siteUrl ?? "", [["Trio Vibe", `/${lang}`], [lang === "ar" ? "الأعمال" : "Work", `/${lang}/work`], [item ? localized(item, "title", lang) : "", ""]]),
    ] };
  },
  component: CaseRoute,
});

function CaseRoute() {
  const { content, item } = Route.useLoaderData();
  const lang = content.lang;
  const ar = lang === "ar";
  const sectorSlug = sectorFor[item.slug];
  const others = content.cases.filter((c) => c.slug !== item.slug);
  return (
    <main className="container-site pb-16 pt-28 sm:pt-32">
      <nav aria-label={ar ? "مسار التنقل" : "Breadcrumb"} className="text-sm text-muted-foreground">
        <a className="inline-flex min-h-11 items-center hover:text-primary" href={`/${lang}/work`}>{ar ? "الأعمال" : "Work"}</a>
        <span aria-hidden> / </span>
        <span aria-current="page" className="[unicode-bidi:plaintext]">{localized(item, "title", lang)}</span>
      </nav>
      <p className="eyebrow mt-4">{localized(item, "category", lang)}</p>
      <h1 className="mt-3 font-display text-[clamp(2rem,6vw,3.4rem)] font-bold leading-tight [unicode-bidi:plaintext]">{localized(item, "title", lang)}</h1>
      <p className="mt-5 font-display text-3xl font-bold text-primary sm:text-4xl" dir="auto"><bdi>{localized(item, "metric", lang)}</bdi></p>
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-border">
        <MediaImage media={content.caseCovers[item.slug] ?? (item.media_id ? content.media[item.media_id] : null)} lang={lang} eager altOverride={ar ? `صورة من أرشيف القطاع لحالة ${localized(item, "title", lang)}، ليست كريتيف العميل` : `Sector-archive image for the ${localized(item, "title", lang)} case, not the client creative`} className="aspect-[16/9]!" sizes="(max-width: 768px) 100vw, 80vw" />
        <span className="absolute end-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white/95">{ar ? "صورة من أرشيف القطاع، ليست كريتيف العميل" : "Sector-archive image, not the client's creative"}</span>
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">{ar ? "ما حدث" : "What happened"}</h2>
          <p className="mt-3 text-base leading-8 text-muted-foreground [unicode-bidi:plaintext]">{localized(item, "description", lang)}</p>
        </section>
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">{ar ? "حدود الدليل" : "What this does not claim"}</h2>
          <p className="mt-3 text-base leading-8 text-muted-foreground">
            {ar
              ? "الرقم أعلاه نتيجة موثقة لهذه الحالة. لا نذكر هنا فترة أو ميزانية إعلانات غير موثقة، ولا نعد بنتيجة مماثلة لأي مشروع جديد؛ النتائج تختلف حسب السوق والمنتج والميزانية."
              : "The figure above is this case's documented result. No undocumented period or ad budget is claimed here, and it is not a promise of a similar result for a new project; outcomes vary by market, product and budget."}
          </p>
        </section>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">{ar ? "كيف تقرأ هذا الرقم؟" : "How to read this number"}</h2>
          <p className="mt-3 text-base leading-8 text-muted-foreground">{ar ? "النتيجة أعلاه هي الرقم الموثق لهذه الحالة كما سُجل، لا متوسطًا ولا أفضل يوم. عند تقييم أي رقم تسويقي اسأل دائمًا: ما تعريف المقياس؟ وهل يقارن بمبيعات فعلية أم بنقرات؟ نجيب عن هذه الأسئلة كتابةً في عرضك قبل أن تبدأ." : "The figure above is this case's documented result as recorded — not an average and not a best day. When judging any marketing number, always ask: how is the metric defined, and is it measured against real sales or clicks? We answer those questions in writing in your proposal before you start."}</p>
        </section>
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">{ar ? "ماذا يعني ذلك لمشروعك؟" : "What it means for your project"}</h2>
          <p className="mt-3 text-base leading-8 text-muted-foreground">{ar ? "لا ننسخ نتيجة حالة أخرى إلى مشروعك. نبدأ بتدقيق وضعك الحالي وأرقامك، ثم نثبّت النطاق والسعر والمواعيد كتابةً، ونقيس من أول اختبار حتى تعرف تكلفة نتيجتك أنت، لا نتيجة غيرك." : "We do not copy another case's result onto your project. We start with an audit of where you stand and your own numbers, fix scope, price and dates in writing, then measure from the first test so you know your cost per result — not someone else's."}</p>
        </section>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={`/${lang}/contact`} className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">{ar ? "ابدأ مشروعك" : "Start a project"}</a>
        {sectorSlug ? <a href={`/${lang}/work/${sectorSlug}`} className="inline-flex min-h-12 items-center rounded-full border border-primary px-6 font-semibold text-primary">{ar ? "أعمال هذا القطاع" : "Work in this sector"}</a> : null}
      </div>
      {others.length ? (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">{ar ? "حالات موثقة أخرى" : "Other documented cases"}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {others.map((other) => (
              <a key={other.id} href={`/${lang}/work/case/${other.slug}`} className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary">
                <p className="eyebrow">{localized(other, "category", lang)}</p>
                <h3 className="mt-2 font-display text-xl font-bold [unicode-bidi:plaintext]">{localized(other, "title", lang)}</h3>
                <p className="mt-2 font-semibold text-primary" dir="auto"><bdi>{localized(other, "metric", lang)}</bdi></p>
              </a>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
