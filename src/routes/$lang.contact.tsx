import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getContactContent } from "@/lib/pages.functions";
import { Contact } from "@/components/sections/contact";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { parseContactPrefill } from "@/lib/contact-prefill";

export const Route = createFileRoute("/$lang/contact")({
  validateSearch: z.object({
    service: z.string().max(40).optional(),
    market: z.string().max(40).optional(),
    scope: z.string().max(40).optional(),
    timeline: z.string().max(40).optional(),
    budget: z.string().max(500).optional(),
    plan: z.string().max(40).optional(),
    intent: z.string().max(40).optional(),
    summary: z.string().max(500).optional(),
  }),
  loader: ({ params }) => getContactContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({ lang, siteUrl: loaderData?.siteUrl ?? "", path: `/${lang}/contact`, title: lang === "en" ? "Start a Project in Egypt, Saudi Arabia & the UAE — Trio Vibe" : "ابدأ مشروعك في مصر والسعودية والإمارات — Trio Vibe", description: lang === "en" ? "Book a marketing diagnostic or start a branding, content or media-buying project in Egypt, Saudi Arabia or the UAE. Tell us your goal and market; we reply within one business day with the first step." : "احجز تشخيصًا تسويقيًا أو ابدأ مشروع هوية أو محتوى أو شراء إعلانات في مصر أو السعودية أو الإمارات. أخبرنا بهدفك وسوقك، ونرد خلال يوم عمل واحد بالخطوة الأولى." });
    return { ...head, scripts: [breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [["Trio Vibe", `/${lang}`], [lang === "ar" ? "تواصل" : "Contact", ""]])] };
  },
  component: ContactRoute,
});
function ContactRoute() {
  const content = Route.useLoaderData();
  const search = Route.useSearch();
  const section = content.sections[0];
  return <main className="pt-28">{section ? <Contact section={section} contact={content.contact} capabilities={content.capabilities} lang={content.lang} initial={parseContactPrefill(search)} /> : null}</main>;
}
