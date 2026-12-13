import { createFileRoute } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getServiceContent } from "@/lib/pages.functions";
import { localized } from "@/lib/content.types";
import { pageHead, jsonLd } from "@/components/seo/meta";
import { Cta } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";
import { slugFor } from "@/lib/url";

export const Route = createFileRoute("/$lang/services/$slug")({
  loader: ({ params }) => getServiceContent({ data: { lang: params.lang as "en" | "ar", slug: params.slug } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const service = loaderData?.service;
    const title = service ? localized(service, "seo_title", lang) || `${localized(service, "title", lang)} — Trio Vibe` : "Service — Trio Vibe";
    const description = service ? localized(service, "seo_description", lang) || localized(service, "intro", lang) : "Trio Vibe service.";
    const head = pageHead({ lang, siteUrl: loaderData?.siteUrl ?? "", path: `/${lang}/services/${params.slug}`, title, description });
    const graph: object[] = [
      { "@type": "Service", name: service ? localized(service, "title", lang) : "Service", provider: { "@type": "Organization", name: "Trio Vibe" }, areaServed: ["Egypt", "Saudi Arabia", "UAE"], description },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Trio Vibe", item: `${loaderData?.siteUrl ?? ""}/${lang}` }, { "@type": "ListItem", position: 2, name: lang === "ar" ? "الخدمات" : "Services", item: `${loaderData?.siteUrl ?? ""}/${lang}/services` }, { "@type": "ListItem", position: 3, name: title }] },
    ];
    if (loaderData?.faqs.length) graph.push({ "@type": "FAQPage", mainEntity: loaderData.faqs.map((faq) => ({ "@type": "Question", name: localized(faq, "question", lang), acceptedAnswer: { "@type": "Answer", text: localized(faq, "answer", lang) } })) });
    return { ...head, scripts: [jsonLd({ "@context": "https://schema.org", "@graph": graph })] };
  },
  component: ServiceRoute,
});
function ServiceRoute() {
  const { lang, service, capabilities, steps, sectors, articles, faqs } = Route.useLoaderData();
  const intro = localized(service, "intro", lang);
  const rawBody = localized(service, "body", lang).replace(/\\n/g, "\n");
  const serviceBody = (rawBody.startsWith(intro) ? rawBody.slice(intro.length) : rawBody).trim();
  return <main className="container-site pb-16 pt-28 md:pt-32">
    <nav aria-label={lang === "ar" ? "مسار التنقل" : "Breadcrumb"} className="mb-6 flex flex-wrap gap-2 text-sm text-muted-foreground"><a href={`/${lang}`} className="hover:text-primary">Trio Vibe</a><span aria-hidden>/</span><a href={`/${lang}/services`} className="hover:text-primary">{lang === "ar" ? "الخدمات" : "Services"}</a><span aria-hidden>/</span><span aria-current="page" className="text-primary">{localized(service, "title", lang)}</span></nav>
    <p className="eyebrow">{service.discipline} / Trio Vibe</p><h1 className="mt-5 max-w-5xl font-display text-[clamp(1.9rem,4.2vw,3rem)] leading-none">{localized(service, "title", lang)}</h1><p className="mt-8 max-w-2xl text-lg leading-8 text-muted-foreground">{localized(service, "intro", lang)}</p>
    {serviceBody ? <div className="prose-article mt-10 max-w-3xl"><ReactMarkdown remarkPlugins={[remarkGfm]}>{serviceBody}</ReactMarkdown></div> : null}
    <section className="mt-14"><h2 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">{lang === "en" ? "What’s included" : "ماذا يشمل"}</h2><div className="mt-8 grid gap-5 md:grid-cols-2">{capabilities.map((item, index) => <Reveal key={item.id} delay={index * 0.05} className="rounded-2xl border border-border bg-card p-7"><span className="text-xs text-primary">0{index + 1}</span><h3 className="mt-5 font-display text-3xl">{localized(item, "title", lang)}</h3><p className="mt-4 text-sm leading-7 text-muted-foreground">{localized(item, "description", lang)}</p></Reveal>)}</div></section>
    <section className="mt-16"><h2 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">{lang === "en" ? "Analysis first. Execution second." : "التحليل أولًا. التنفيذ ثانيًا."}</h2><div className="mt-8 border-t border-border">{steps.map((step, index) => <div key={step.id} className="grid gap-3 border-b border-border py-6 md:grid-cols-[0.1fr_0.3fr_0.6fr]"><span className="text-primary">0{index + 1}</span><h3 className="font-display text-2xl">{localized(step, "title", lang)}</h3><p className="text-sm leading-7 text-muted-foreground">{localized(step, "description", lang)}</p></div>)}</div></section>
    <section className="mt-16"><h2 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">{lang === "en" ? "Related sector work" : "أعمال قطاعات مرتبطة"}</h2><div className="mt-7 flex flex-wrap gap-3">{sectors.map((sector) => <Cta key={sector.id} href={`/${lang}/work/${sector.slug}`} secondary>{localized(sector, "name", lang)}</Cta>)}</div></section>
    {articles.length ? <section className="mt-16"><h2 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">{lang === "en" ? "Related insights" : "رؤى مرتبطة"}</h2><div className="mt-7 grid gap-4 md:grid-cols-2">{articles.map((article) => <a key={article.id} href={`/${lang}/insights/${slugFor(article, lang)}`} className="rounded-xl border border-border p-6 hover:border-primary">{localized(article, "title", lang)}</a>)}</div></section> : null}
    {faqs.length ? <section className="mt-16"><h2 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">{lang === "ar" ? "الأسئلة الشائعة" : "FAQ"}</h2><div className="mt-8">{faqs.map((faq) => <details key={faq.id} className="border-b border-border py-5"><summary className="cursor-pointer font-semibold">{localized(faq, "question", lang)}</summary><p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">{localized(faq, "answer", lang)}</p></details>)}</div></section> : null}
    <div className="mt-16 rounded-2xl border border-primary/30 p-8 md:flex md:items-center md:justify-between"><h2 className="font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">{lang === "en" ? "Tell us what you’re building next." : "أخبرنا بما ستبنيه بعد ذلك."}</h2><div className="mt-6 md:mt-0"><Cta href={`/${lang}/contact`}>{lang === "en" ? "Start a project" : "ابدأ مشروعك"}</Cta></div></div>
  </main>;
}
