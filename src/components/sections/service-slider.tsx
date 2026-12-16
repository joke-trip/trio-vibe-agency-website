import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/content.types";
import { BRAND_IMAGE_DIMS } from "@/components/ui/brand-image-dims";
import { RouteLink as Link } from "@/components/ui/internal-link";

// "Ledger of influence" service slider: four service areas as pages in the
// Don's ledger, bound by the brand's orange thread and wax seal. Auto-advances gently every 4.5s
// (slower than the old pace so a slide can actually be read in Arabic),
// pauses on hover/focus/touch, supports mouse + touch drag and keyboard
// arrows, and never auto-plays under prefers-reduced-motion.
const SLIDE_MS = 7000;
const SERVICES = [
  {
    id: "marketing-strategy",
    title_en: "Marketing & Strategy",
    title_ar: "التسويق والاستراتيجية",
    body_en: "Before a single pound moves, the Don reads the market: research, audits, positioning, pricing and launch decisions settled in advance, so spend obeys a plan.",
    body_ar: "قبل ما يتحرك جنيه واحد، الدون يقرأ السوق: دراسة وتدقيق وتموضع وتسعير وقرارات إطلاق محسومة من الأول، عشان الصرف يمشي ورا خطة لا ورا مزاج.",
    tags: [["market-research","Market research","أبحاث السوق"],["customer-research","Customer segmentation","تقسيم العملاء"],["marketing-audits","Audits","تدقيق"],["pricing-strategy","Pricing","تسعير"],["launch-market-entry","Market entry","دخول سوق"],["outsourced-marketing-team","Outsourced team","فريق تسويق خارجي"]],
    image: "https://media.triovibe.agency/site/v2/brand/detective-magnifier.webp", href: "strategy",
  },
  {
    id: "branding-design",
    title_en: "Branding & Design",
    title_ar: "العلامة والتصميم",
    body_en: "An overcoat is recognised before a word is spoken. Identity, packaging, profiles and print files cut to measure, so your brand enters every room already commanding respect.",
    body_ar: "البالطو الأسود يتعرف قبل ما صاحبه يتكلم. هوية وعبوات وبروفايل وملفات طباعة متفصلة على مقاس علامتك، عشان تدخل أي مكان وهي فارضة احترامها.",
    tags: [["branding-strategy","Positioning","تموضع"],["naming-verbal-identity","Naming","اختيار الاسم"],["brand-identity","Visual identity","هوية بصرية"],["packaging-design","Packaging","عبوات"],["company-profiles-presentations","Profiles","بروفايل شركة"],["print-design-production","Print design","تصميم مطبوعات"]],
    image: "https://media.triovibe.agency/site/v2/brand/detective-lapel.webp", href: "brand",
  },
  {
    id: "content-digital",
    title_en: "Content & Digital Marketing",
    title_ar: "المحتوى والتسويق الرقمي",
    body_en: "Cigar smoke rises slow and stays in the room. Content, social, paid media, SEO, retention and analytics woven into one presence that lingers and one goal that can be measured.",
    body_ar: "دخان السيجار بيطلع بهدوء ويفضل مالي المكان. محتوى وسوشيال وإعلانات وSEO واحتفاظ وقياس، حضور واحد ما بيتنسيش وهدف واحد بيتقاس.",
    tags: [["content-creation","Creative content","محتوى إبداعي"],["photo-video-production","Photo & video","تصوير وفيديو"],["social-media-management","Social media","سوشيال ميديا"],["media-buying","Media buying","شراء إعلانات"],["seo","SEO","SEO"],["analytics-conversion","CRM & analytics","متابعة العملاء والقياس"]],
    image: "https://media.triovibe.agency/site/v2/brand/detective-notes.webp", href: "content",
  },
  {
    id: "websites-apps",
    title_en: "Websites & Apps",
    title_ar: "المواقع والتطبيقات",
    body_en: "Luxury is a door that opens without friction. Websites, landing pages, online stores and apps built around the visitor's next step toward the deal, then maintained.",
    body_ar: "الفخامة باب بيفتح من غير ما يزيّق. مواقع وصفحات هبوط ومتاجر وتطبيقات مبنية حول خطوة الزائر التالية نحو الصفقة، مع متابعة وصيانة.",
    tags: [["website-design-development","Websites","مواقع"],["landing-pages","Landing pages","صفحات هبوط"],["ecommerce","E-commerce","متاجر إلكترونية"],["mobile-apps","Mobile apps","تطبيقات"],["website-maintenance-hosting","Maintenance & hosting","صيانة واستضافة"]],
    image: "https://media.triovibe.agency/site/v2/brand/detective-mobile.webp", href: "websites-apps",
  },
] as const;

export function ServiceSlider({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const [touchPaused, setTouchPaused] = useState(false);
  const paused = userPaused || interactionPaused || touchPaused;
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const moved = useRef(false);
  const reducedRef = useRef(false);
  const rootRef = useRef<HTMLElement>(null);
  const [onScreen, setOnScreen] = useState(true);

  const go = useCallback((next: number) => {
    setIndex(((next % SERVICES.length) + SERVICES.length) % SERVICES.length);
  }, []);

  // Entering the page or switching language always starts on the first
  // card, instantly (no backward sweep through the other slides). The
  // component stays mounted across a language switch, so state would
  // otherwise keep the previous slide.
  const [resetting, setResetting] = useState(false);
  useEffect(() => {
    setResetting(true);
    setIndex(0);
    setDragX(0);
    setDragging(false);
    setUserPaused(false);
    setInteractionPaused(false);
    setTouchPaused(false);
    const frame = requestAnimationFrame(() => setResetting(false));
    return () => cancelAnimationFrame(frame);
  }, [lang]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(Boolean(entry?.isIntersecting)),
      { rootMargin: "80px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedRef.current || paused || dragging || !onScreen) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) go(index + 1);
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [dragging, go, index, onScreen, paused]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    // First touch stops autoplay for good (until Play): the slide
    // must not move away while it is being read.
    if (event.pointerType === "touch") setTouchPaused(true);
    startX.current = event.clientX;
    moved.current = false;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = event.clientX - startX.current;
    if (Math.abs(dx) > 6) moved.current = true;
    setDragX(dx);
  };
  const endDrag = () => {
    if (!dragging) return;
    // In RTL the next slide sits to the left, so a rightward drag advances.
    const advance = ar ? dragX > 48 : dragX < -48;
    const back = ar ? dragX < -48 : dragX > 48;
    if (advance) go(index + 1);
    else if (back) go(index - 1);
    setDragX(0);
    setDragging(false);
  };

  return (
    <section
      ref={rootRef}
      id="service-files"
      aria-roledescription="carousel"
      aria-label={ar ? "أسلحة النفوذ — خدماتنا" : "Instruments of influence — our services"}
      className="relative overflow-hidden py-4 sm:py-6"
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onFocus={() => setInteractionPaused(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setInteractionPaused(false); }}
      onKeyDown={(event) => {
        if ((event.target as HTMLElement).closest("button, a, input, textarea, select")) return;
        if (event.key === "ArrowRight") go(ar ? index - 1 : index + 1);
        if (event.key === "ArrowLeft") go(ar ? index + 1 : index - 1);
      }}
    >
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">
              {ar ? "05 — أسلحة النفوذ · خدماتنا" : "05 — Instruments of Influence · Services"}
            </p>
            <h2 className="mt-3 max-w-2xl font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-tight rtl:leading-[1.35]">
              {ar
                ? "أربعة أسلحة. يد واحدة تسيطر بها على السوق."
                : "Four instruments. One hand in command of the market."}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => { setTouchPaused(false); setUserPaused((value) => !value); }}
              aria-label={
                userPaused
                  ? ar
                    ? "تشغيل السلايدر"
                    : "Play slider"
                  : ar
                    ? "إيقاف السلايدر"
                    : "Pause slider"
              }
              className="grid size-11 place-items-center rounded-full border border-primary/60 bg-black/70 text-primary shadow-[0_0_18px_-6px_oklch(72.3%_0.181_48.5/0.8)] transition-colors hover:border-primary hover:bg-black hover:text-primary"
            >
              {userPaused ? <Play className="size-5" /> : <Pause className="size-5" />}
            </button>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label={ar ? "الخدمة السابقة" : "Previous service"}
              className="grid size-11 place-items-center rounded-full border border-primary/60 bg-black/70 text-primary shadow-[0_0_18px_-6px_oklch(72.3%_0.181_48.5/0.8)] transition-colors hover:border-primary hover:bg-black hover:text-primary"
            >
              <ArrowLeft className="size-5 rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label={ar ? "الخدمة التالية" : "Next service"}
              className="grid size-11 place-items-center rounded-full border border-primary/60 bg-black/70 text-primary shadow-[0_0_18px_-6px_oklch(72.3%_0.181_48.5/0.8)] transition-colors hover:border-primary hover:bg-black hover:text-primary"
            >
              <ArrowRight className="size-5 rtl:-scale-x-100" />
            </button>
          </div>
        </div>

        <div
          className="evidence-board relative mt-5 overflow-hidden rounded-3xl border border-border"
          style={{ touchAction: "pan-y", cursor: dragging ? "grabbing" : "grab" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={(event) => {
            if (moved.current) {
              event.preventDefault();
              event.stopPropagation();
              moved.current = false;
            }
          }}
        >
          <div aria-hidden className="evidence-string" />
          <div
            className={`flex w-full ${dragging || resetting ? "" : "transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"} motion-reduce:transition-none`}
            dir="ltr"
            style={{ transform: `translateX(calc(${-index * 100}% + ${dragX}px))` }}
          >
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
                className="relative grid min-h-[21rem] w-full shrink-0 items-center gap-2 px-5 pb-14 pt-8 sm:min-h-[20rem] sm:px-10 lg:min-h-[23rem] lg:grid-cols-[1.1fr_0.9fr] lg:px-14"
              >
                <span aria-hidden className="evidence-pin start-8 top-6" />
                <span aria-hidden className="evidence-stamp end-5 top-6 sm:end-10">
                  {ar ? "كلمتنا كلمة" : "Our word stands"}
                </span>
                <div className="relative z-10">
                  <p className="text-xs font-bold uppercase ltr:tracking-[0.18em] text-primary">
                    {ar
                      ? `دفتر النفوذ ${String(i + 1).padStart(2, "0")}`
                      : `Ledger of influence ${String(i + 1).padStart(2, "0")}`}
                  </p>
                  <h3 className="mt-4 font-display text-[clamp(1.85rem,6vw,3rem)] font-bold leading-[1.12] rtl:leading-[1.3]">
                    {ar ? service.title_ar : service.title_en}
                  </h3>
                  <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">
                    {ar ? service.body_ar : service.body_en}
                  </p>
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label={ar ? "تشمل" : "Includes"}>
                    {service.tags.map(([slug, en, arTag]) => (
                      <li key={slug + en}>
                        <Link to="/$lang/services/$slug" params={{ lang, slug }} tabIndex={i === index ? 0 : -1} className="inline-flex min-h-11 items-center rounded-full border border-primary/35 bg-background/50 px-3.5 py-1.5 text-sm font-semibold transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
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
                    {ar ? "ادخل من هذا الباب" : "Enter through this door"}
                  </Link>
                </div>
                <div
                  aria-hidden
                  className="pointer-events-none absolute bottom-14 end-2 w-24 opacity-35 sm:relative sm:bottom-auto sm:end-auto sm:mx-auto sm:w-full sm:max-w-sm sm:opacity-100"
                >
                  <img
                    src={service.image}
                    alt={ar ? `صورة خدمة ${service.title_ar}` : `${service.title_en} service image`}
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

          <div className="absolute inset-x-5 bottom-5 z-10 flex items-center gap-2 sm:inset-x-10 lg:inset-x-14">
            {SERVICES.map((service, i) => (
              <button
                key={service.id}
                type="button"
                onClick={() => go(i)}
                aria-label={ar ? `اذهب إلى ${service.title_ar}` : `Go to ${service.title_en}`}
                aria-current={i === index}
                className="group grid min-h-11 flex-1 place-items-center"
              >
                <span
                  className={`block h-1 w-full rounded-full transition-colors motion-reduce:transition-none ${
                    i === index
                      ? "bg-primary shadow-[0_0_14px_oklch(72.3%_0.181_48.5/0.8)]"
                      : "bg-white/15 group-hover:bg-white/35"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          {ar
            ? "اسحب أو استخدم الأسهم للتنقل بين صفحات دفتر النفوذ"
            : "Drag or use the arrows to move between pages of the ledger"}
        </p>
      </div>
    </section>
  );
}
