import { createFileRoute } from "@tanstack/react-router";
import { getPricingPlans } from "@/lib/pricing.functions";
import { getShellContent } from "@/lib/shell.functions";
import { PricingSection, type Plan } from "@/components/pricing/pricing-section";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";

// Shown until pricing_plans is migrated/populated. No prices on purpose:
// the final quote comes after a short call, never invented numbers.
const defaultPlans: Plan[] = [
  {
    slug: "launch",
    name_en: "Launch",
    name_ar: "الانطلاق",
    promise_en: "A focused starting point for a new or rebuilding brand.",
    promise_ar: "نقطة بداية مركّزة لعلامة جديدة أو في مرحلة إعادة بناء.",
    who_en: "For brands that need the essentials done right first.",
    who_ar: "للعلامات التي تحتاج الأساسيات منفذة صح من أول مرة.",
    features_en: ["Brand identity essentials", "Core social media design system", "Launch-ready content direction"],
    features_ar: ["أساسيات الهوية البصرية", "نظام تصميم أساسي للسوشيال ميديا", "اتجاه محتوى جاهز للإطلاق"],
    price_from: null,
  },
  {
    slug: "growth",
    name_en: "Growth",
    name_ar: "النمو",
    promise_en: "Ongoing content and campaigns that build on each other.",
    promise_ar: "محتوى وحملات مستمرة تبني على بعضها.",
    who_en: "For brands ready to publish and advertise consistently.",
    who_ar: "للعلامات الجاهزة للنشر والإعلان بانتظام.",
    features_en: ["Monthly content system", "Performance campaigns and media buying", "Monthly review and next steps"],
    features_ar: ["نظام محتوى شهري", "حملات أداء وميديا باينج", "مراجعة شهرية وخطوات تالية"],
    price_from: null,
    most_chosen: true,
  },
  {
    slug: "partner",
    name_en: "Partner",
    name_ar: "الشريك",
    promise_en: "Identity, content and performance run as one system.",
    promise_ar: "الهوية والمحتوى والأداء كنظام واحد متكامل.",
    who_en: "For brands that want one team across the full system.",
    who_ar: "للعلامات التي تريد فريقًا واحدًا للنظام كاملًا.",
    features_en: ["Full brand and content system", "Campaigns across markets", "Planning and iteration cadence agreed in writing"],
    features_ar: ["نظام هوية ومحتوى متكامل", "حملات عبر أكثر من سوق", "إيقاع تخطيط وتطوير متفق عليه كتابةً"],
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
      title: lang === "en" ? "Pricing & Plans — Trio Vibe" : "الأسعار والباقات — Trio Vibe",
      description: lang === "en"
        ? "Clear Trio Vibe plans for brand identity, content and performance. Set your budget and get an honest quote after a short call."
        : "باقات Trio Vibe الواضحة للهوية والمحتوى والأداء. حدّد ميزانيتك واحصل على عرض سعر صادق بعد مكالمة قصيرة.",
      ...(loaderData?.shell.ogUrl ? { image: loaderData.shell.ogUrl } : {}),
    });
    return { ...head, scripts: [breadcrumbJsonLd(lang, loaderData?.shell.siteUrl ?? "", [["Trio Vibe", `/${lang}`], [lang === "ar" ? "الأسعار" : "Pricing", ""]])] };
  },
  component: PricingRoute,
});

function PricingRoute() {
  const { lang, plans, shell } = Route.useLoaderData();
  return (
    <main className="pt-24 md:pt-28">
      <PricingSection headingLevel={1} lang={lang} plans={plans} whatsapp={shell.contact.whatsapp || shell.contact.phone} />
    </main>
  );
}
