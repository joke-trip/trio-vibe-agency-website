import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ContactSettings, Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { Cta } from "@/components/ui/cta";
import { Welcome3D } from "@/components/ui/welcome-3d";
import { contactHref } from "@/lib/contact-prefill";
import { trackEvent } from "@/lib/analytics";

// Hero: the Welcome card is the main hero and the first thing on the page;
// below it the agency section — headline rises line by line (CSS animation,
// content visible even without JS), CTAs, then a lit 3-stage case file —
// identity / content / growth — cycling in sync with the Welcome scene
// chips. Arabic lines are never split into letters and never letter-spaced.
const STAGE_MS = 4200;
export function Hero({
  section,
  lang,
  contact,
}: {
  section: Tables<"sections">;
  media?: Media | undefined;
  lang: Lang;
  contact: ContactSettings;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { amount: 0.25 });
  const [stage, setStage] = useState(0);
  // No visible pause control (owner, 2026-12-19): stage rotation
  // pauses only invisibly — hover/focus on the stages, offscreen,
  // tab-hidden (ambient CSS) and prefers-reduced-motion.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 26]);
  const cardOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 1, reduced ? 1 : 0.88]);
  const lines = localized(section, "headline", lang)
    .split(". ")
    .map((line, index, all) => (index < all.length - 1 ? `${line}.` : line));
  const markets = (lang === "en" ? contact.markets_en : contact.markets_ar).join(" · ");
  const stages =
    lang === "en"
      ? [
          { label: "Identity", desc: "A mark people recognize" },
          { label: "Content", desc: "Content that sells" },
          { label: "Growth", desc: "Campaigns measured in numbers" },
        ]
      : [
          { label: "هوية", desc: "علامة يتعرّف عليها الناس" },
          { label: "محتوى", desc: "محتوى يبيع" },
          { label: "نمو", desc: "حملات تُقاس بالأرقام" },
        ];

  // Pause the ambient glows/background drift while the tab is hidden
  // (CSS keys off html.tab-hidden in styles.css).
  useEffect(() => {
    const onVisibility = () =>
      document.documentElement.classList.toggle("tab-hidden", document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      document.documentElement.classList.remove("tab-hidden");
    };
  }, []);

  useEffect(() => {
    if (reduced || !inView) return;
    const id = setInterval(() => setStage((s) => (s + 1) % stages.length), STAGE_MS);
    return () => clearInterval(id);
  }, [reduced, inView, stage, stages.length]);

  return (
    <section ref={ref} id="top" className="relative overflow-x-clip pb-4 sm:pb-8 lg:pb-10">
      <div className="container-site">
        {/* Main hero: the Welcome card is the first thing on the page. */}
        <motion.div
          style={{ y, opacity: cardOpacity }}
          initial={false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="hero-main group relative mx-auto w-full"
        >
          <Welcome3D
            lang={lang}
            stage={stage}
            progress={scrollYProgress}
            headline={
              <div className="paper-headline-slot">
                <p
                  className="eyebrow hero-fade mx-auto mb-1 w-fit justify-center md:mb-3"
                  style={{ animationDelay: "0s" }}
                >
                  {localized(section, "eyebrow", lang)}
                </p>
                <h1 className="type-display">
                  {lines.map((line, index) => (
                    <span key={line} className="block overflow-hidden pb-[0.16em] -mb-[0.1em]">
                      <span
                        className={`hero-line block ${index === lines.length - 1 ? "headline-accent" : ""}`}
                        style={{ animationDelay: `${0.06 + index * 0.06}s` }}
                      >
                        {line}
                      </span>
                    </span>
                  ))}
                </h1>
              </div>
            }
            footer={
              <div
                className="hero-ticker paper-ticker hero-fade"
                style={{ animationDelay: "0.36s" }}
                aria-label={lang === "en" ? "Sectors we serve" : "القطاعات اللي بنخدمها"}
              >
                <div className="hero-ticker-track">
                  {[0, 1].map((copy) => (
                    <span key={copy} aria-hidden={copy === 1} className="hero-ticker-set">
                      {(lang === "en"
                        ? [
                            "Clinics",
                            "Beauty",
                            "E-commerce",
                            "Services",
                            "Egypt",
                            "Saudi Arabia",
                            "UAE",
                          ]
                        : [
                            "عيادات",
                            "تجميل",
                            "تجارة إلكترونية",
                            "خدمات",
                            "مصر",
                            "السعودية",
                            "الإمارات",
                          ]
                      ).map((item) => (
                        <span key={item} className="hero-ticker-item">
                          {item}
                          <span aria-hidden className="hero-ticker-dot">
                            ◆
                          </span>
                        </span>
                      ))}
                    </span>
                  ))}
                </div>
              </div>
            }
          >
            {/* Everything lives inside the newspaper: eyebrow, main
              headline, action strip, standfirst, proof folio. */}
            <div className="paper-story-inner text-center">
              <div
                className="hero-fade paper-actions mt-3 flex items-stretch justify-center gap-2 sm:mt-4"
                style={{ animationDelay: "0.18s" }}
              >
                <Cta
                  href={contactHref(lang, { intent: "diagnostic" })}
                  onClick={() => trackEvent("diagnostic_click", { location: "hero" })}
                  className="hero-cta hero-cta-primary"
                >
                  {lang === "en" ? "Book a diagnostic" : "احجز تشخيص تسويقي"}
                </Cta>
                <Cta href={`/${lang}/work`} secondary className="hero-cta hero-cta-ghost">
                  {lang === "en" ? "See our work" : "شوف أعمالنا"}
                </Cta>
              </div>
              {/* One line carries the whole promise: the system, the
              one-business-day diagnostic answer, no package lock-in. */}
              <p
                className="hero-sub hero-fade mx-auto mt-4 max-w-xl text-[0.98rem] leading-7 text-muted-foreground sm:text-base sm:leading-8"
                style={{ animationDelay: "0.24s" }}
              >
                {lang === "en"
                  ? "Identity, content and ads as one system that brings customers, not views — and within one business day you know the starting point and the first fix, with no package commitment."
                  : "نظام واحد للهوية والمحتوى والإعلانات يجيب عملاء لا مشاهدات — وخلال يوم عمل تعرف نقطة البداية وأول إصلاح، من غير التزام بباقة."}
              </p>
              {/* Proof as an edition folio strip: hairlines, real counters. */}
              <p
                className="hero-proof hero-fade mx-auto mt-5 flex max-w-xl flex-wrap items-center justify-center gap-x-3 gap-y-1 border-y border-primary/25 py-2.5 text-sm font-semibold text-foreground"
                style={{ animationDelay: "0.3s" }}
              >
                <span>
                  <span dir="ltr" className="bidi-num text-primary">
                    +121
                  </span>{" "}
                  {lang === "en" ? "campaigns run" : "حملة نفّذناها"}
                </span>
                <span aria-hidden className="text-primary">
                  ◆
                </span>
                <span>
                  <span dir="ltr" className="bidi-num text-primary">
                    +95
                  </span>{" "}
                  {lang === "en" ? "clients served" : "عميل عملنا معه"}
                </span>
                <span aria-hidden className="hidden text-primary sm:inline">
                  ◆
                </span>
                <span className="hidden font-normal text-muted-foreground sm:inline">
                  {markets}
                </span>
              </p>
            </div>
          </Welcome3D>
        </motion.div>
        <motion.a
          href="#proof"
          transition={{ duration: 0 }}
          className="mx-auto mt-2 hidden min-h-11 w-fit items-center justify-center gap-3 px-4 text-sm uppercase ltr:tracking-[0.14em] text-muted-foreground sm:flex"
        >
          <ArrowDown className="size-4 text-primary" />
          {lang === "en" ? "Scroll to the proof" : "مرّر إلى النتائج"}
        </motion.a>
      </div>
    </section>
  );
}
