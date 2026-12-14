import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/content.types";
import { BRAND_IMAGE_DIMS } from "@/components/ui/brand-character";

// "Case files" service slider: five services pinned to an evidence board,
// tied together by the brand's red thread. Auto-advances gently, pauses on
// hover/focus/touch, supports mouse + touch drag and keyboard arrows, and
// never auto-plays under prefers-reduced-motion.
const SERVICES = [
  {
    id: "media-buying",
    title_en: "Media Buying",
    title_ar: "شراء الإعلانات",
    body_en:
      "Channel, audience and budget chosen deliberately — then reviewed before spend scales.",
    body_ar: "نختار القناة والجمهور والميزانية بعناية، ونراجع النتيجة قبل ما نكبّر الإنفاق.",
    tags_en: ["Meta", "Google", "TikTok", "Snapchat"],
    tags_ar: ["Meta", "Google", "TikTok", "Snapchat"],
    image: "/brand/bullet-target.svg",
  },
  {
    id: "social-media-management",
    title_en: "Social Media Management",
    title_ar: "إدارة السوشيال ميديا",
    body_en: "Content, publishing and replies in one voice, inside a clear monthly plan.",
    body_ar: "محتوى ونشر وتفاعل بصوت واحد، ضمن خطة شهرية واضحة.",
    tags_en: ["Content plan", "Reels", "Community"],
    tags_ar: ["خطة محتوى", "ريلز", "إدارة تفاعل"],
    image: "/brand/detective-hero.svg",
  },
  {
    id: "web-development",
    title_en: "Web Development",
    title_ar: "تطوير المواقع",
    body_en: "A fast, clear website that leads the visitor to one step: contact or buy.",
    body_ar: "موقع سريع وواضح يقود الزائر لخطوة واحدة: يتواصل أو يشتري.",
    tags_en: ["Landing pages", "E-commerce", "SEO-ready"],
    tags_ar: ["صفحات هبوط", "متاجر", "جاهز للسيو"],
    image: "/brand/evidence-board.svg",
  },
  {
    id: "branding",
    title_en: "Branding",
    title_ar: "بناء العلامة والهوية",
    body_en: "Logo, identity and tone of voice that make your brand recognisable at first glance.",
    body_ar: "شعار وهوية ونبرة كلام تخلي علامتك تتعرف من أول نظرة.",
    tags_en: ["Logo", "Visual identity", "Brand voice"],
    tags_ar: ["شعار", "هوية بصرية", "نبرة علامة"],
    image: "/brand/fingerprint-evidence.svg",
  },
  {
    id: "consultant",
    title_en: "Consultant",
    title_ar: "استشارات تسويقية",
    body_en: "We review where you stand and order the priorities before you spend on execution.",
    body_ar: "نراجع وضعك الحالي ونرتّب الأولويات قبل ما تصرف على التنفيذ.",
    tags_en: ["Audit", "Priorities", "Growth plan"],
    tags_ar: ["تدقيق", "أولويات", "خطة نمو"],
    image: "/brand/detective-thinking.svg",
  },
] as const;

export function ServiceSlider({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const paused = userPaused || interactionPaused;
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
    }, 4500);
    return () => window.clearInterval(timer);
  }, [dragging, go, index, onScreen, paused]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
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
      aria-label={ar ? "خدماتنا — ملفات القضية" : "Our services — case files"}
      className="relative overflow-hidden py-4 sm:py-6"
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onFocus={() => setInteractionPaused(true)}
      onBlur={() => setInteractionPaused(false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go(ar ? index - 1 : index + 1);
        if (event.key === "ArrowLeft") go(ar ? index + 1 : index - 1);
      }}
    >
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">
              {ar ? "04 — خدماتنا · ملفات القضية" : "04 — Services · Case files"}
            </p>
            <h2 className="mt-3 max-w-2xl font-display text-[clamp(1.7rem,4.5vw,2.6rem)] font-bold leading-tight rtl:leading-[1.35]">
              {ar
                ? "خمس خدمات، وخيط واحد يربطها بالنمو."
                : "Five services, one thread tied to growth."}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setUserPaused((value) => !value)}
              aria-label={
                userPaused
                  ? ar
                    ? "تشغيل السلايدر"
                    : "Play slider"
                  : ar
                    ? "إيقاف السلايدر"
                    : "Pause slider"
              }
              className="grid size-11 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {userPaused ? <Play className="size-5" /> : <Pause className="size-5" />}
            </button>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label={ar ? "الخدمة السابقة" : "Previous service"}
              className="grid size-11 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <ArrowLeft className="size-5 rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label={ar ? "الخدمة التالية" : "Next service"}
              className="grid size-11 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <ArrowRight className="size-5 rtl:-scale-x-100" />
            </button>
          </div>
        </div>

        <div
          className="evidence-board relative mt-7 overflow-hidden rounded-3xl border border-border"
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
            className={`flex w-full ${dragging ? "" : "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"} motion-reduce:transition-none`}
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
                className="relative grid min-h-[27rem] w-full shrink-0 items-center gap-2 px-5 pb-16 pt-12 sm:min-h-[24rem] sm:px-10 lg:min-h-[26rem] lg:grid-cols-[1.1fr_0.9fr] lg:px-14"
              >
                <span aria-hidden className="evidence-pin start-8 top-6" />
                <span aria-hidden className="evidence-stamp end-5 top-6 sm:end-10">
                  {ar ? "دليل" : "Evidence"}
                </span>
                <div className="relative z-10">
                  <p className="text-xs font-bold uppercase ltr:tracking-[0.18em] text-primary">
                    {ar
                      ? `ملف قضية ${String(i + 1).padStart(2, "0")}`
                      : `Case file ${String(i + 1).padStart(2, "0")}`}
                  </p>
                  <h3 className="mt-4 font-display text-[clamp(2rem,7vw,3.6rem)] font-bold leading-[1.12] rtl:leading-[1.3]">
                    {ar ? service.title_ar : service.title_en}
                  </h3>
                  <p className="mt-4 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
                    {ar ? service.body_ar : service.body_en}
                  </p>
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label={ar ? "تشمل" : "Includes"}>
                    {(ar ? service.tags_ar : service.tags_en).map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-primary/35 bg-background/50 px-3.5 py-1.5 text-sm font-semibold"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={`/${lang}/contact?summary=${encodeURIComponent(ar ? `مهتم بخدمة: ${service.title_ar}` : `Interested in: ${service.title_en}`)}`}
                    tabIndex={i === index ? 0 : -1}
                    className="mt-8 inline-flex min-h-12 items-center rounded-full px-6 font-semibold btn-primary"
                  >
                    {ar ? "افتح هذا الملف" : "Open this file"}
                  </a>
                </div>
                <div
                  aria-hidden
                  className="pointer-events-none absolute bottom-14 end-0 w-32 opacity-35 sm:relative sm:bottom-auto sm:end-auto sm:mx-auto sm:w-full sm:max-w-sm sm:opacity-100"
                >
                  <img
                    src={service.image}
                    alt={ar ? `صورة خدمة ${service.title_ar}` : `${service.title_en} service image`}
                    width={BRAND_IMAGE_DIMS[service.image]?.width ?? 760}
                    height={BRAND_IMAGE_DIMS[service.image]?.height ?? 912}
                    loading="lazy"
                    draggable={false}
                    className="evidence-figure mx-auto max-h-40 w-auto select-none object-contain sm:max-h-72 lg:max-h-80"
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
            ? "اسحب أو استخدم الأسهم للتنقل بين الملفات"
            : "Drag or use the arrows to move between files"}
        </p>
      </div>
    </section>
  );
}
