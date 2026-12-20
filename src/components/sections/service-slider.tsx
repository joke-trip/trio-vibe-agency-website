import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { BRAND_IMAGE_DIMS, brandSrcSet } from "@/components/ui/brand-image-dims";
import { RouteLink as Link } from "@/components/ui/internal-link";
import { AnimatedHeading } from "@/components/ui/motion-extras";

// Buzzing-style services (2026-12-20): the six service rows 01-06 mapped from existing Trio deliverables, all visible at once instead of the former
// case-files carousel — a visitor can scan the whole offer, its tag
// chips (the existing sub-services) and every link without waiting for
// a slide. Groups, copy, tags, images and link targets are unchanged;
// only the presentation changed. The export keeps its ServiceSlider
// name so the home page import stays put. Entrance motion is the
// HomeReveal wrapper on the home page; rows themselves are static, so
// there is nothing to pause and reduced-motion needs no special case.
const SERVICES = [
  {
    id: "brand-strategy-identity",
    title_en: "Brand Strategy & Identity",
    title_ar: "استراتيجية العلامة والهوية",
    body_en: "Positioning, naming, visual identity and guidelines people recognize.",
    body_ar: "تموضع واسم وهوية بصرية ودليل استخدام يخلي الناس تعرفك.",
    tags: [
      ["branding-strategy", "Positioning", "تموضع"],
      ["naming-verbal-identity", "Naming", "اختيار الاسم"],
      ["brand-identity", "Visual identity", "هوية بصرية"],
      ["packaging-design", "Packaging", "عبوات"],
      ["company-profiles-presentations", "Profiles", "بروفايل شركة"],
    ],
    image: "https://media.triovibe.agency/site/v2/brand/detective-lapel.webp",
    href: "brand",
  },
  {
    id: "creative-direction",
    title_en: "Creative Direction",
    title_ar: "الإخراج الإبداعي",
    body_en: "Concepts, campaign visuals and creative direction tied to one idea.",
    body_ar: "أفكار واتجاه بصري للحملات مربوط بفكرة واحدة واضحة.",
    tags: [
      ["content-creation", "Creative content", "محتوى إبداعي"],
      ["photo-video-production", "Art direction", "اتجاه بصري"],
      ["motion-graphics", "Motion graphics", "موشن جرافيك"],
      ["ugc-content-production", "UGC", "محتوى مستخدمين"],
    ],
    image: "https://media.triovibe.agency/site/v2/brand/detective-magnifier.webp",
    href: "content",
  },
  {
    id: "content-creation",
    title_en: "Content Creation",
    title_ar: "صناعة المحتوى",
    body_en: "Short and long-form content, copy and reels that sell, not just fill feeds.",
    body_ar: "محتوى قصير وطويل وكتابة وريلز تبيع، مش تملأ الصفحة وخلاص.",
    tags: [
      ["content-creation", "Creative content", "محتوى إبداعي"],
      ["ugc-content-production", "UGC", "محتوى مستخدمين"],
      ["email-marketing", "Email", "إيميل"],
      ["whatsapp-marketing", "WhatsApp", "واتساب"],
    ],
    image: "https://media.triovibe.agency/site/v2/brand/detective-notes.webp",
    href: "content",
  },
  {
    id: "video-production",
    title_en: "Video Production",
    title_ar: "إنتاج الفيديو",
    body_en: "Photo, video, reels and motion produced for the platform it will live on.",
    body_ar: "تصوير وفيديو وريلز وموشن معمول للمنصة اللي هيعيش عليها.",
    tags: [
      ["photo-video-production", "Photo & video", "تصوير وفيديو"],
      ["motion-graphics", "Motion graphics", "موشن جرافيك"],
      ["ugc-content-production", "UGC", "محتوى مستخدمين"],
    ],
    image: "https://media.triovibe.agency/site/v2/brand/detective-mobile.webp",
    href: "content",
  },
  {
    id: "social-campaigns",
    title_en: "Social Media Campaigns",
    title_ar: "حملات السوشيال ميديا",
    body_en: "Platform strategy, calendars and community run as one monthly system.",
    body_ar: "استراتيجية منصات وتقويم محتوى وإدارة مجتمع في نظام شهري واحد.",
    tags: [
      ["social-media-management", "Social media", "سوشيال ميديا"],
      ["content-creation", "Content calendars", "تقويم محتوى"],
      ["customer-communications", "Community", "إدارة مجتمع"],
      ["outsourced-marketing-team", "Outsourced team", "فريق خارجي"],
    ],
    image: "https://media.triovibe.agency/site/v2/brand/detective-notes.webp",
    href: "content",
  },
  {
    id: "advertising-digital",
    title_en: "Advertising & Digital Campaigns",
    title_ar: "الإعلانات والحملات الرقمية",
    body_en: "Paid media, Google and Meta ads, SEO and analytics measured in numbers.",
    body_ar: "إعلانات مدفوعة وجوجل وميتا وSEO وقياس بالأرقام.",
    tags: [
      ["media-buying", "Media buying", "شراء إعلانات"],
      ["google-ads", "Google Ads", "إعلانات جوجل"],
      ["social-media-ads", "Meta Ads", "إعلانات ميتا"],
      ["seo", "SEO", "SEO"],
      ["analytics-conversion", "Analytics", "قياس وتحليل"],
    ],
    image: "https://media.triovibe.agency/site/v2/brand/detective-magnifier.webp",
    href: "strategy",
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
        <p className="eyebrow">{ar ? "03 — خدماتنا" : "03 — What we offer"}</p>
        <AnimatedHeading
          className="type-title mt-2"
          text={ar ? "اللي بنقدمه على الطاولة." : "What we bring to the table."}
        />
        <ol className="mt-6 border-t border-border sm:mt-8">
          {SERVICES.map((service, i) => (
            <li
              key={service.id}
              className="buzz-service-row group grid gap-3 border-b border-border px-1 py-5 transition-colors hover:bg-card/30 sm:px-3 lg:grid-cols-[4rem_minmax(0,1.1fr)_minmax(0,1fr)_auto] lg:items-center lg:gap-6 lg:py-6"
            >
              <span
                aria-hidden
                className="font-display text-sm font-bold leading-none text-primary"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <h3 className="buzz-service-title">{ar ? service.title_ar : service.title_en}</h3>
                <p className="mt-1.5 max-w-xl text-sm leading-6 text-muted-foreground">
                  {ar ? service.body_ar : service.body_en}
                </p>
                <ul className="buzz-service-chips mt-3 flex flex-wrap gap-1.5" aria-label={ar ? "تشمل" : "Includes"}>
                  {service.tags.map(([slug, en, arTag]) => (
                    <li key={slug + en}>
                      <Link
                        to="/$lang/services/$slug"
                        params={{ lang, slug }}
                        className="inline-flex min-h-8 items-center rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        {ar ? arTag : en}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/$lang/services/$slug"
                  params={{ lang, slug: service.href }}
                  className="buzz-service-arrow mt-3 inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-primary"
                >
                  {ar ? "افتح هذا الملف" : "Open this file"}
                  <ArrowUpRight aria-hidden className="size-4 rtl:-scale-x-100" />
                </Link>
              </div>
              <div aria-hidden className="hidden">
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
        <p className="mt-5 text-sm text-muted-foreground">
          {ar ? "ومواقع وتطبيقات ومتاجر إلكترونية: " : "Plus websites, apps and online stores: "}
          <Link
            to="/$lang/services/$slug"
            params={{ lang, slug: "websites-apps" }}
            className="font-bold text-primary underline-offset-4 hover:underline"
          >
            {ar ? "المواقع والتطبيقات" : "Websites & Apps"}
          </Link>
        </p>
      </div>
    </section>
  );
}
