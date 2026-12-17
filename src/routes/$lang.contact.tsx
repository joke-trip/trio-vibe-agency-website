import { createFileRoute } from "@tanstack/react-router";
import { getContactContent } from "@/lib/pages.functions";
import { Contact } from "@/components/sections/contact";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { parseContactPrefill } from "@/lib/contact-prefill";

export const Route = createFileRoute("/$lang/contact")({
  // Plain parser instead of zod: same caps, no 85KB schemas chunk
  // in the public entry for three search-param shapes.
  validateSearch: (
    search: Record<string, unknown>,
  ): {
    service?: string | undefined;
    market?: string | undefined;
    scope?: string | undefined;
    timeline?: string | undefined;
    budget?: string | undefined;
    plan?: string | undefined;
    intent?: string | undefined;
    summary?: string | undefined;
  } => {
    const cap = (value: unknown, max: number) =>
      typeof value === "string" && value.length <= max ? value : undefined;
    return {
      service: cap(search["service"], 40),
      market: cap(search["market"], 40),
      scope: cap(search["scope"], 40),
      timeline: cap(search["timeline"], 40),
      budget: cap(search["budget"], 500),
      plan: cap(search["plan"], 40),
      intent: cap(search["intent"], 40),
      summary: cap(search["summary"], 500),
    };
  },
  loader: ({ params }) => getContactContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}/contact`,
      title:
        lang === "en"
          ? "Start a Project in Egypt, Saudi Arabia & the UAE — Trio Vibe"
          : "ابدأ مشروعك في مصر والسعودية والإمارات — Trio Vibe",
      description:
        lang === "en"
          ? "Book a marketing diagnostic or start a branding, content or media-buying project in Egypt, Saudi Arabia or the UAE. Tell us your goal and market; we reply within one business day with the first step."
          : "احجز تشخيص تسويقي أو ابدأ مشروع هوية أو محتوى أو شراء إعلانات في مصر أو السعودية أو الإمارات. قول لنا هدفك وسوقك، ونرد خلال يوم عمل واحد بالخطوة الأولى.",
    });
    return {
      ...head,
      scripts: [
        breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [
          ["Trio Vibe", `/${lang}`],
          [lang === "ar" ? "تواصل" : "Contact", ""],
        ]),
      ],
    };
  },
  component: ContactRoute,
});
function ContactRoute() {
  const content = Route.useLoaderData();
  const search = Route.useSearch();
  const section = content.sections[0];
  return (
    <main className="page-top">
      {section ? (
        <Contact
          section={section}
          contact={content.contact}
          capabilities={content.capabilities}
          lang={content.lang}
          initial={parseContactPrefill(search)}
        />
      ) : null}
    </main>
  );
}
