import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { BRAND_IMAGE_DIMS, brandSrcSet } from "@/components/ui/brand-image-dims";
import { RouteLink as Link } from "@/components/ui/internal-link";
import { AnimatedHeading } from "@/components/ui/motion-extras";

// Buzzing-style services (2026-12-20): the four existing service areas
// as numbered rows 01-04, all visible at once instead of the former
// case-files carousel — a visitor can scan the whole offer, its tag
// chips (the existing sub-services) and every link without waiting for
// a slide. Groups, copy, tags, images and link targets are unchanged;
// only the presentation changed. The export keeps its ServiceSlider
// name so the home page import stays put. Entrance motion is the
// HomeReveal wrapper on the home page; rows themselves are static, so
// there is nothing to pause and reduced-motion needs no special case.
const SERVICES = [
  {
    id: "marketing-strategy",
    title_en: "Marketing & Strategy",
    title_ar: "التسويق والاستراتيجية",
    body_en:
      "Research, audits, positioning, pricing and launch decisions made before serious spend begins.",
    body_ar: "دراسة وتدقيق وتموضع وتسعير وقرارات إطلاق تتحسم قبل ما يبدأ الإنفاق الكبير.",
    tags: [
      ["market-research", "Market research", "أبحاث السوق"],
      ["customer-research", "Customer segmentation", "تقسيم العملاء"],
      ["marketing-audits", "Audits", "تدقيق"],
      ["pricing-strategy", "Pricing", "تسعير"],
      ["launch-market-entry", "Market entry", "دخول سوق"],
      ["outsourced-marketing-team", "Outsourced team", "فريق تسويق خارجي"],
    ],
    image: "https://media.triovibe.agency/site/v2/brand/detective-magnifier.webp",
    href: "strategy",
  },
  {
    id: "branding-design",
    title_en: "Branding & Design",
    title_ar: "العلامة والتصميم",
    body_en:
      "From the idea behind the brand to identity, packaging, profiles and print files ready to use.",
    body_ar: "من فكرة العلامة إلى الهوية والعبوات وملف الشركة وملفات الطباعة الجاهزة للاستخدام.",
    tags: [
      ["branding-strategy", "Positioning", "تموضع"],
      ["naming-verbal-identity", "Naming", "اختيار الاسم"],
      ["brand-identity", "Visual identity", "هوية بصرية"],
      ["packaging-design", "Packaging", "عبوات"],
      ["company-profiles-presentations", "Profiles", "بروفايل شركة"],
      ["print-design-production", "Print design", "تصميم مطبوعات"],
    ],
    image: "https://media.triovibe.agency/site/v2/brand/detective-lapel.webp",
    href: "brand",
  },
  {
    id: "content-digital",
    title_en: "Content & Digital Marketing",
    title_ar: "المحتوى والتسويق الرقمي",
    body_en:
      "Content, social, paid media, SEO, retention and analytics connected to one measurable goal.",
    body_ar: "محتوى وسوشيال ميديا وإعلانات و SEO واحتفاظ وقياس، كلها مربوطة بهدف واحد قابل للقياس.",
    tags: [
      ["content-creation", "Creative content", "محتوى إبداعي"],
      ["photo-video-production", "Photo & video", "تصوير وفيديو"],
      ["social-media-management", "Social media", "سوشيال ميديا"],
      ["media-buying", "Media buying", "شراء إعلانات"],
      ["seo", "SEO", "SEO"],
      ["analytics-conversion", "CRM & analytics", "متابعة العملاء والقياس"],
    ],
    image: "https://media.triovibe.agency/site/v2/brand/detective-notes.webp",
    href: "content",
  },
  {
    id: "websites-apps",
    title_en: "Websites & Apps",
    title_ar: "المواقع والتطبيقات",
    body_en:
      "Websites, landing pages, online stores and apps built around the visitor's next step, then maintained.",
    body_ar: "مواقع وصفحات هبوط ومتاجر وتطبيقات مبنية حول خطوة الزائر التالية، مع متابعة وصيانة.",
    tags: [
      ["website-design-development", "Websites", "مواقع"],
      ["landing-pages", "Landing pages", "صفحات هبوط"],
      ["ecommerce", "E-commerce", "متاجر إلكترونية"],
      ["mobile-apps", "Mobile apps", "تطبيقات"],
      ["website-maintenance-hosting", "Maintenance & hosting", "صيانة واستضافة"],
    ],
    image: "https://media.triovibe.agency/site/v2/brand/detective-mobile.webp",
    href: "websites-apps",
  },
] as const;

export function ServiceSlider({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  return (
    <section
      id="service-files"
      aria-label={ar ? "خدماتنا" : "Our services"}
      className="relative overflow-hidden section-rhythm"
    >
      <div className="container-site">
        <p className="eyebrow">{ar ? "05 — خدماتنا" : "05 — Services"}</p>
        <AnimatedHeading
          className="type-title mt-3 max-w-2xl"
          text={
            ar
              ? "أربعة مجالات، وفريق واحد يربط الخيوط."
              : "Four areas, one team connecting the threads."
          }
        />
        <ol className="mt-6 border-t border-border sm:mt-8">
          {SERVICES.map((service, i) => (
            <li
              key={service.id}
              className="group grid gap-4 border-b border-border px-2 py-6 transition-colors hover:bg-card/30 sm:px-4 sm:py-8 lg:grid-cols-[auto_1fr_auto] lg:gap-8"
            >
              <span
                aria-hidden
                className="font-display text-3xl font-bold leading-none text-primary sm:text-4xl"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <h3 className="type-card-title">{ar ? service.title_ar : service.title_en}</h3>
                <p className="mt-2 max-w-xl text-base leading-7 text-muted-foreground">
                  {ar ? service.body_ar : service.body_en}
                </p>
                <ul className="mt-4 flex flex-wrap gap-2" aria-label={ar ? "تشمل" : "Includes"}>
                  {service.tags.map(([slug, en, arTag]) => (
                    <li key={slug + en}>
                      <Link
                        to="/$lang/services/$slug"
                        params={{ lang, slug }}
                        className="inline-flex min-h-11 items-center rounded-full border border-primary/35 bg-background/50 px-3.5 py-1.5 text-sm font-semibold transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        {ar ? arTag : en}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/$lang/services/$slug"
                  params={{ lang, slug: service.href }}
                  className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-semibold btn-primary"
                >
                  {ar ? "افتح هذا الملف" : "Open this file"}
                  <ArrowUpRight aria-hidden className="size-5 rtl:-scale-x-100" />
                </Link>
              </div>
              <div aria-hidden className="hidden shrink-0 self-center lg:block lg:w-44">
                <img
                  src={service.image}
                  srcSet={brandSrcSet(service.image)}
                  sizes="176px"
                  alt=""
                  width={BRAND_IMAGE_DIMS[service.image]?.width ?? 760}
                  height={BRAND_IMAGE_DIMS[service.image]?.height ?? 912}
                  loading="lazy"
                  draggable={false}
                  className="mx-auto max-h-40 w-auto select-none object-contain"
                />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
