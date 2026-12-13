import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getContactContent } from "@/lib/pages.functions";
import { Contact } from "@/components/sections/contact";
import { pageHead } from "@/components/seo/meta";

export const Route = createFileRoute("/$lang/contact")({
  validateSearch: z.object({ budget: z.string().max(500).optional() }),
  loader: ({ params }) => getContactContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    return pageHead({ lang, siteUrl: loaderData?.siteUrl ?? "", path: `/${lang}/contact`, title: lang === "en" ? "Start a Project — Trio Vibe" : "ابدأ مشروعك — Trio Vibe", description: lang === "en" ? "Tell Trio Vibe where your brand is today and get an honest read on what to fix first." : "أخبر Trio Vibe عن وضع علامتك اليوم واحصل على قراءة صادقة لما يجب إصلاحه أولًا." });
  },
  component: ContactRoute,
});
function ContactRoute() {
  const content = Route.useLoaderData();
  const { budget } = Route.useSearch();
  const section = content.sections[0];
  return <main className="pt-24">{section ? <Contact section={section} contact={content.contact} capabilities={content.capabilities} founders={content.founders} lang={content.lang} initialBudget={budget} /> : null}</main>;
}
