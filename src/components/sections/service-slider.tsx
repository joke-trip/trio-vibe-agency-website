import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import type { Lang } from "@/lib/content.types";
import { BRAND_IMAGE_DIMS, brandSrcSet } from "@/components/ui/brand-image-dims";
import { RouteLink as Link } from "@/components/ui/internal-link";
import { AnimatedHeading } from "@/components/ui/motion-extras";
import {
  useOnScreen,
  usePluginPlayback,
  usePrefersReducedMotion,
  useSelectedSnap,
} from "@/components/ui/embla-slider";

// "Case files" service slider: four service areas pinned to an evidence board,
// tied together by the brand's orange thread. Embla Carousel (looping, RTL in
// Arabic) with the Autoplay plugin advancing every 7s — slow enough that a
// slide can actually be read in Arabic. Pauses on hover/focus/touch and
// offscreen, supports mouse + touch drag and keyboard arrows, and never
// auto-plays under prefers-reduced-motion.
const SLIDE_MS = 7000;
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
  const [userPaused, setUserPaused] = useState(false);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const [touchPaused, setTouchPaused] = useState(false);
  const paused = userPaused || interactionPaused || touchPaused;
  const rootRef = useRef<HTMLElement>(null);
  const onScreen = useOnScreen(rootRef, { rootMargin: "80px 0px", initial: true });
  const reduced = usePrefersReducedMotion();

  const options = useMemo(
    () => ({
      loop: true,
      align: "start" as const,
      direction: ar ? ("rtl" as const) : ("ltr" as const),
      // Embla duration is a frame-ish scale (25 ≈ 500ms); instant
      // jumps under reduced motion.
      duration: reduced ? 0 : 28,
      // Focus stays where the visitor put it; arrows/dots/drag move
      // the slider, tabbing through a slide's links must not.
      watchFocus: false,
    }),
    [ar, reduced],
  );
  // Pause sources are owned here (hover/focus/touch latch/button/
  // offscreen/reduced motion), so the plugin's own stop triggers stay
  // off and usePluginPlayback folds them into one shouldPlay.
  const plugins = useMemo(
    () => [
      Autoplay({
        delay: SLIDE_MS,
        playOnInit: false,
        stopOnInteraction: false,
        stopOnMouseEnter: false,
        stopOnFocusIn: false,
      }),
    ],
    [],
  );
  const [emblaRef, emblaApi] = useEmblaCarousel(options, plugins);
  const index = useSelectedSnap(emblaApi);
  usePluginPlayback(emblaApi, "autoplay", !paused && onScreen && !reduced);

  const apiRef = useRef(emblaApi);
  apiRef.current = emblaApi;
  // Entering the page or switching language always starts on the first
  // card, instantly (no backward sweep through the other slides). The
  // component stays mounted across a language switch, so state would
  // otherwise keep the previous slide.
  useEffect(() => {
    setUserPaused(false);
    setInteractionPaused(false);
    setTouchPaused(false);
    apiRef.current?.scrollTo(0, true);
  }, [lang]);

  return (
    <section
      ref={rootRef}
      id="service-files"
      aria-roledescription="carousel"
      aria-label={ar ? "خدماتنا — ملفات القضية" : "Our services — case files"}
      className="relative overflow-hidden section-rhythm"
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onFocus={() => setInteractionPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setInteractionPaused(false);
      }}
      onKeyDown={(event) => {
        if ((event.target as HTMLElement).closest("button, a, input, textarea, select")) return;
        if (event.key === "ArrowRight") {
          if (ar) emblaApi?.scrollPrev();
          else emblaApi?.scrollNext();
        }
        if (event.key === "ArrowLeft") {
          if (ar) emblaApi?.scrollNext();
          else emblaApi?.scrollPrev();
        }
      }}
    >
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">
              {ar ? "05 — خدماتنا · ملفات القضية" : "05 — Services · Case files"}
            </p>
            <AnimatedHeading
              className="type-title mt-3 max-w-2xl"
              text={
                ar
                  ? "أربعة مجالات، وفريق واحد يربط الخيوط."
                  : "Four areas, one team connecting the threads."
              }
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTouchPaused(false);
                setUserPaused((value) => !value);
              }}
              aria-pressed={paused}
              aria-label={
                userPaused
                  ? ar
                    ? "تشغيل السلايدر"
                    : "Play slider"
                  : ar
                    ? "إيقاف السلايدر"
                    : "Pause slider"
              }
              className="btn-icon"
            >
              {paused ? <Play className="size-5" /> : <Pause className="size-5" />}
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              aria-label={ar ? "الخدمة السابقة" : "Previous service"}
              className="btn-icon"
            >
              <ArrowLeft className="size-5 rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              aria-label={ar ? "الخدمة التالية" : "Next service"}
              className="btn-icon"
            >
              <ArrowRight className="size-5 rtl:-scale-x-100" />
            </button>
          </div>
        </div>

        <div className="evidence-board relative mt-5 overflow-hidden rounded-3xl border border-border">
          <div aria-hidden className="evidence-string" />
          <div
            ref={emblaRef}
            dir={ar ? "rtl" : "ltr"}
            className="embla-viewport"
            onPointerDownCapture={(event) => {
              // First touch stops autoplay for good (until Play): the
              // slide must not move away while it is being read.
              if (event.pointerType === "touch") setTouchPaused(true);
            }}
          >
            <div className="embla-container">
              {SERVICES.map((service, i) => (
                <div
                  key={service.id}
                  role="group"
                  dir={ar ? "rtl" : "ltr"}
                  aria-roledescription="slide"
                  aria-label={
                    ar
                      ? `${i + 1} من ${SERVICES.length}: ${service.title_ar}`
                      : `${i + 1} of ${SERVICES.length}: ${service.title_en}`
                  }
                  aria-hidden={i !== index}
                  {...(i !== index ? ({ inert: true } as Record<string, unknown>) : {})}
                  className={`service-slide embla-slide-full ${i === index ? "is-active-slide " : ""}relative grid min-h-[21rem] items-center gap-2 px-5 pb-14 pt-8 sm:min-h-[20rem] sm:px-10 lg:min-h-[23rem] lg:grid-cols-[1.1fr_0.9fr] lg:px-14`}
                >
                  <span aria-hidden className="evidence-pin start-8 top-6" />
                  <span aria-hidden className="evidence-stamp end-5 top-6 sm:end-10">
                    {ar ? "دليل" : "Evidence"}
                  </span>
                  <div className="relative z-10">
                    <p className="text-[13px] font-bold uppercase ltr:tracking-[0.18em] text-[oklch(81.2%_0.135_62)]">
                      {ar
                        ? `ملف قضية ${String(i + 1).padStart(2, "0")}`
                        : `Case file ${String(i + 1).padStart(2, "0")}`}
                    </p>
                    <h3 className="mt-4 type-title">{ar ? service.title_ar : service.title_en}</h3>
                    <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">
                      {ar ? service.body_ar : service.body_en}
                    </p>
                    <ul className="mt-6 flex flex-wrap gap-2" aria-label={ar ? "تشمل" : "Includes"}>
                      {service.tags.map(([slug, en, arTag]) => (
                        <li key={slug + en}>
                          <Link
                            to="/$lang/services/$slug"
                            params={{ lang, slug }}
                            tabIndex={i === index ? 0 : -1}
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
                      tabIndex={i === index ? 0 : -1}
                      className="mt-8 inline-flex min-h-12 items-center rounded-full px-6 font-semibold btn-primary"
                    >
                      {ar ? "افتح هذا الملف" : "Open this file"}
                    </Link>
                  </div>
                  <div
                    aria-hidden
                    className="pointer-events-none absolute bottom-14 end-2 w-24 opacity-35 sm:relative sm:bottom-auto sm:end-auto sm:mx-auto sm:w-full sm:max-w-sm sm:opacity-100"
                  >
                    <img
                      src={service.image}
                      srcSet={brandSrcSet(service.image)}
                      sizes="(max-width: 640px) 96px, (max-width: 1024px) 144px, 176px"
                      alt={
                        ar ? `صورة خدمة ${service.title_ar}` : `${service.title_en} service image`
                      }
                      width={BRAND_IMAGE_DIMS[service.image]?.width ?? 760}
                      height={BRAND_IMAGE_DIMS[service.image]?.height ?? 912}
                      loading="lazy"
                      draggable={false}
                      className="evidence-figure mx-auto max-h-32 w-auto select-none object-contain sm:max-h-56 lg:max-h-64"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="absolute inset-x-5 bottom-5 z-10 flex items-center gap-2 sm:inset-x-10 lg:inset-x-14">
            {SERVICES.map((service, i) => (
              <button
                key={service.id}
                type="button"
                onClick={() => emblaApi?.scrollTo(i)}
                aria-label={ar ? `اذهب إلى ${service.title_ar}` : `Go to ${service.title_en}`}
                aria-current={i === index}
                className="group grid min-h-11 flex-1 place-items-center gap-4"
              >
                <span
                  className={`block h-1 w-full rounded-full transition-colors motion-reduce:transition-none ${
                    i === index ? "bg-primary shadow-card" : "bg-white/15 group-hover:bg-white/35"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
        <p className="mt-3 text-center text-sm text-muted-foreground">
          {ar
            ? "اسحب أو استخدم الأسهم للتنقل بين الملفات"
            : "Drag or use the arrows to move between files"}
        </p>
      </div>
    </section>
  );
}
