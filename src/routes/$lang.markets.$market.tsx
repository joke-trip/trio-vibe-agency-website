import { createFileRoute, getRouteApi, Link, notFound } from "@tanstack/react-router";
import { trackEvent } from "@/lib/analytics";
import { Check } from "lucide-react";
import { pageHead, jsonLd, breadcrumbJsonLd } from "@/components/seo/meta";
import { contactHref } from "@/lib/contact-prefill";
import { fitMetaDescription } from "@/lib/seo-text";
import { Cta } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";

// Search-intent market pages (Egypt / Saudi Arabia / UAE). Each page answers
// one market's real question with documented proof only — no invented local
// office, client or result, and no keyword stuffing.
export const Route = createFileRoute("/$lang/markets/$market")({
  loader: async ({ params }) => {
    // Dynamic import: the market catalogue must not ride in the entry
    // bundle / every page's modulepreload list for three pages.
    const { marketPages } = await import("@/lib/master-audit-content");
    const page = marketPages.find((m) => m.slug === params.market);
    if (!page) throw notFound();
    // No shell fetch here: the parent /$lang loader already loads it
    // for header/footer, and this loader re-ran the same server fn
    // in parallel on every cold SSR. cachedContent stores only
    // resolved values (Workers forbids sharing in-flight promises
    // across requests), so the duplicate was a second full shell
    // fan-out — settings + sectors Supabase queries and client
    // construction — on exactly the cold-PoP MISS path behind the
    // intermittent markets 1102s. Head/component read the parent
    // match's shell instead; the market catalogue is static, so
    // this loader now does no I/O at all.
    const others = marketPages
      .filter((m) => m.slug !== page.slug)
      .map((m) => ({ slug: m.slug, name_en: m.name_en, name_ar: m.name_ar }));
    return { page, others };
  },
  head: ({ params, loaderData, matches }) => {
    const lang = params.lang as "en" | "ar";
    const ar = lang === "ar";
    const page = loaderData?.page;
    const siteUrl =
      (matches as { routeId: string; loaderData?: { siteUrl?: string } }[] | undefined)?.find(
        (m) => m.routeId === "/$lang",
      )?.loaderData?.siteUrl ?? "";
    const head = pageHead({
      lang,
      siteUrl,
      path: `/${lang}/markets/${params.market}`,
      title: page ? (ar ? page.title_ar : page.title_en) : "Trio Vibe",
      description: page
        ? fitMetaDescription(
            ar ? page.description_ar : page.description_en,
            lang,
            ar ? page.intro_ar : page.intro_en,
          )
        : "",
    });
    return {
      ...head,
      scripts: [
        jsonLd({
          "@context": "https://schema.org",
          "@type": "Service",
          name: page ? (ar ? page.title_ar : page.title_en) : "Trio Vibe",
          provider: { "@type": "Organization", name: "Trio Vibe" },
          areaServed: page ? page.name_en : "",
          description: page ? (ar ? page.description_ar : page.description_en) : "",
          inLanguage: lang,
        }),
        jsonLd({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: (page ? (ar ? page.faq_ar : page.faq_en) : []).map(([q, a]) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }),
        breadcrumbJsonLd(lang, siteUrl, [
          ["Trio Vibe", `/${lang}`],
          [ar ? "الأسواق" : "Markets", `/${lang}/services`],
          [page ? (ar ? page.name_ar : page.name_en) : "", ""],
        ]),
      ],
    };
  },
  component: MarketRoute,
});

const langRoute = getRouteApi("/$lang");

function MarketRoute() {
  const { page, others } = Route.useLoaderData();
  const shell = langRoute.useLoaderData();
  const lang = shell.lang;
  const ar = lang === "ar";
  const whatsapp = (shell.contact.whatsapp || shell.contact.phone || "").replace(/\D/g, "");
  const discovery = ar
    ? "أريد تشخيص تسويقي: مراجعة وضعي الحالي والرد بنقطة البداية وأول إصلاح."
    : "I would like a marketing diagnostic: a review of my current picture, with the starting point and first fix.";
  return (
    <main className="container-site pb-20 page-top">
      <nav aria-label={ar ? "مسار التنقل" : "Breadcrumb"} className="text-sm text-muted-foreground">
        <Link
          className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-primary"
          to="/$lang/services"
          params={{ lang }}
        >
          {ar ? "الخدمات" : "Services"}
        </Link>
        <span aria-hidden> / </span>
        <span aria-current="page">{ar ? page.name_ar : page.name_en}</span>
      </nav>
      <p className="eyebrow mt-4">{ar ? `سوق ${page.name_ar}` : `${page.name_en} market`}</p>
      <h1 className="page-title mt-3 max-w-4xl font-display font-bold leading-tight">
        {ar ? page.headline_ar : page.headline_en}
      </h1>
      <p className="mt-6 max-w-3xl text-lg leading-9 text-muted-foreground">
        {ar ? page.intro_ar : page.intro_en}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Cta href={`/${lang}/contact`}>{ar ? "ابدأ مشروعك" : "Start a project"}</Cta>
        <Cta
          href={contactHref(lang, { market: page.code, intent: "diagnostic", summary: discovery })}
          secondary
        >
          {ar ? "احجز تشخيص تسويقي" : "Book a marketing diagnostic"}
        </Cta>
        {whatsapp ? (
          <Cta
            href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(discovery)}`}
            onClick={() => trackEvent("whatsapp_click", { location: "market_page" })}
            secondary
          >
            WhatsApp
          </Cta>
        ) : null}
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
        {ar
          ? "نرد خلال يوم عمل واحد ونتفق على موعد المكالمة."
          : "We reply within one business day and agree a call time."}
      </p>

      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {(ar ? page.points_ar : page.points_en).map((point, i) => (
          <Reveal
            key={point}
            delay={i * 0.06}
            className="spotlight rounded-2xl border border-border bg-card p-6"
          >
            <Check aria-hidden className="size-6 text-primary" />
            <p className="mt-4 text-base leading-8">{point}</p>
          </Reveal>
        ))}
      </div>

      <section className="mt-12 rounded-2xl border border-primary/30 bg-card p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">{ar ? "الدليل" : "Proof"}</h2>
        <p className="mt-3 max-w-3xl text-base leading-8 text-muted-foreground">
          {ar ? page.proof_ar : page.proof_en}
        </p>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
          {ar
            ? "أسواقنا الأساسية المعلنة هي مصر والسعودية والإمارات. الحالتين القطريتين اللي في معرض الأعمال شغل سابق بره الأسواق دي، ومعروضين كدليل على طريقة الشغل، مش كسوق معلن."
            : "Our declared core markets are Egypt, Saudi Arabia and the UAE. The two Qatar cases shown in the portfolio are previous work outside those core markets, shown as evidence of method, not as a declared market."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            className="inline-flex min-h-12 items-center rounded-full px-6 font-semibold btn-primary"
            to="/$lang/work"
            params={{ lang }}
          >
            {ar ? "شوف معرض الأعمال والحالات" : "See the portfolio and cases"}
          </Link>
          <Link
            className="inline-flex min-h-12 items-center rounded-full px-6 font-semibold btn-secondary"
            to="/$lang/pricing"
            params={{ lang }}
          >
            {ar ? "الباقات والأسعار" : "Plans and pricing"}
          </Link>
          <Link
            className="inline-flex min-h-12 items-center rounded-full px-6 font-semibold btn-secondary"
            to="/$lang/services"
            params={{ lang }}
          >
            {ar ? "كل الخدمات" : "All services"}
          </Link>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">
          {ar ? "أسئلة شائعة" : "Common questions"}
        </h2>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {(ar ? page.faq_ar : page.faq_en).map(([q, a]) => (
            <article key={q} className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-display text-lg font-bold">{q}</h3>
              <p className="mt-2 text-base leading-8 text-muted-foreground">{a}</p>
            </article>
          ))}
        </div>
      </section>

      <nav aria-label={ar ? "أسواق أخرى" : "Other markets"} className="mt-12 flex flex-wrap gap-3">
        {others.map((m) => (
          <Link
            key={m.slug}
            to="/$lang/markets/$market"
            params={{ lang, market: m.slug }}
            className="inline-flex min-h-12 items-center rounded-full px-5 font-semibold btn-secondary"
          >
            {ar ? `وكالة تسويق في ${m.name_ar}` : `Marketing in ${m.name_en}`}
          </Link>
        ))}
      </nav>
    </main>
  );
}
