import { createFileRoute } from "@tanstack/react-router";
import { getPricingPlans } from "@/lib/pricing.functions";
import { getShellContent } from "@/lib/shell.functions";
import { PricingSection, type Plan } from "@/components/pricing/pricing-section";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { LAUNCH_OUTPUTS } from "@/lib/plan-details";

// Shown until pricing_plans is migrated/populated. No prices on purpose:
// the final quote comes after a short call, never invented numbers.
const defaultPlans: Plan[] = [
  {
    slug: "launch",
    name_en: "Launch",
    name_ar: "الانطلاق",
    promise_en: "Identity and a first content system.",
    promise_ar: "هوية وأول نظام محتوى.",
    who_en: "For new brands and relaunches.",
    who_ar: "لعلامات جديدة أو إعادة إطلاق.",
    features_en: [...LAUNCH_OUTPUTS.en],
    features_ar: [...LAUNCH_OUTPUTS.ar],
    price_from: null,
  },
  {
    slug: "growth",
    name_en: "Growth",
    name_ar: "النمو",
    promise_en: "Monthly content and campaigns, measured by results.",
    promise_ar: "محتوى وحملات شهرية تُقاس بالنتائج.",
    who_en: "For brands already selling.",
    who_ar: "لعلامات تبيع بالفعل.",
    features_en: [
      "Monthly content system",
      "Performance campaigns and media buying",
      "Monthly review and next steps",
    ],
    features_ar: ["نظام محتوى شهري", "حملات أداء وشراء إعلانات", "مراجعة شهرية وخطوات تالية"],
    price_from: null,
    most_chosen: true,
  },
  {
    slug: "partner",
    name_en: "Partner",
    name_ar: "الشريك",
    promise_en: "Identity, content and performance with one team.",
    promise_ar: "هوية ومحتوى وأداء بفريق واحد.",
    who_en: "For brands that want one accountable partner.",
    who_ar: "لعلامات تريد شريكًا واحدًا مسؤولًا.",
    features_en: [
      "Full brand and content system",
      "Campaigns across markets",
      "Planning and iteration cadence agreed in writing",
    ],
    features_ar: [
      "نظام هوية ومحتوى متكامل",
      "حملات عبر أكثر من سوق",
      "إيقاع تخطيط وتطوير متفق عليه كتابةً",
    ],
    price_from: null,
  },
];

export const Route = createFileRoute("/$lang/pricing")({
  loader: async ({ params }) => {
    const lang = params.lang as "en" | "ar";
    const [plans, shell] = await Promise.all([
      getPricingPlans({ data: { lang } }).catch(() => [] as Plan[]),
      getShellContent({ data: { lang } }),
    ]);
    return { lang, plans: plans.length ? plans : defaultPlans, shell };
  },
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({
      lang,
      siteUrl: loaderData?.shell.siteUrl ?? "",
      path: `/${lang}/pricing`,
      title:
        lang === "en"
          ? "Marketing Agency Pricing in Egypt, Saudi Arabia & UAE — Trio Vibe"
          : "أسعار وكالة تسويق في مصر والسعودية والإمارات — Trio Vibe",
      description:
        lang === "en"
          ? "Marketing agency pricing for Egypt, Saudi Arabia and the UAE: Launch $250–800 per project, Growth $400–1,200/month and Partner $1,000–3,000/month. Use the budget calculator to estimate your range before you write."
          : "أسعار وكالة تسويق في مصر والسعودية والإمارات: الانطلاق 250–800 دولار للمشروع، والنمو 400–1,200 دولار شهريًا، والشريك 1,000–3,000 دولار شهريًا. استخدم حاسبة الميزانية لتقدير نطاقك قبل ما تبعت.",
    });
    return {
      ...head,
      scripts: [
        breadcrumbJsonLd(lang, loaderData?.shell.siteUrl ?? "", [
          ["Trio Vibe", `/${lang}`],
          [lang === "ar" ? "الأسعار" : "Pricing", ""],
        ]),
      ],
    };
  },
  component: PricingRoute,
});

function PricingRoute() {
  const { lang, plans, shell } = Route.useLoaderData();
  return (
    <main className="page-top">
      <PricingSection
        headingLevel={1}
        lang={lang}
        plans={plans}
        whatsapp={shell.contact.whatsapp || shell.contact.phone}
      />
    </main>
  );
}
