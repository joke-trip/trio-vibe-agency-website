import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ContactSettings, Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { Cta } from "@/components/ui/cta";
import { Welcome3D } from "@/components/ui/welcome-3d";
import { HeroDetective } from "@/components/ui/hero-detective";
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
  const paused = false;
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
    if (reduced || paused || !inView) return;
    const id = setInterval(() => setStage((s) => (s + 1) % stages.length), STAGE_MS);
    return () => clearInterval(id);
  }, [reduced, paused, inView, stage, stages.length]);

  return (
    <section ref={ref} id="top" className="buzz-hero relative overflow-x-clip">
      <div aria-hidden className="hero-glow" />
      <div aria-hidden className="hero-glow hero-glow-b" />
      <div className="container-site buzz-hero-grid">
        {/* Main hero: the Welcome card is the first thing on the page. */}
        <motion.div
          style={{ y, opacity: cardOpacity }}
          initial={false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="hero-main hero-enter group relative order-2 mx-auto w-full"
        >
          <div className="absolute -inset-10 -z-10 bg-[radial-gradient(circle,oklch(72.3%_0.181_48.5/0.18),transparent_68%)]" />
          <Welcome3D lang={lang} stage={stage} />
          <HeroDetective lang={lang} progress={scrollYProgress} />
        </motion.div>

        {/* Then the agency section: headline, CTAs and the lit stages. */}
        <div className="buzz-hero-copy order-1">
          <p className="eyebrow hero-fade mb-3 w-fit md:mb-5" style={{ animationDelay: "0.1s" }}>
            {localized(section, "eyebrow", lang)}
          </p>
          <h1 className="type-display">
            {lines.map((line, index) => (
              <span key={line} className="block overflow-hidden pb-[0.16em] -mb-[0.1em]">
                <span
                  className={`hero-line block ${index === lines.length - 1 ? "headline-accent" : ""}`}
                  style={{ animationDelay: `${0.18 + index * 0.1}s` }}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p
            className="hero-sub hero-fade mt-5 max-w-xl text-[0.95rem] leading-6 text-muted-foreground sm:text-base sm:leading-7 md:mt-3 md:text-lg md:leading-8"
            style={{ animationDelay: "0.66s" }}
          >
            {lang === "en"
              ? "Identity, content and ads as one system that brings customers, not just views — clinics, beauty, e-commerce and services in Egypt, Saudi Arabia and the UAE."
              : "الهوية والمحتوى والإعلانات في نظام واحد بيجيب عملاء، مش مجرد مشاهدات — للعيادات والتجميل والتجارة الإلكترونية والخدمات في مصر والسعودية والإمارات."}
          </p>
          {/* What the diagnostic actually returns — no free/duration claim:
              the starting point and first fix, a reply within one business
              day, and no package commitment. */}
          <p
            className="hero-note hero-fade mt-3 max-w-xl text-sm leading-6 text-muted-foreground"
            style={{ animationDelay: "0.5s" }}
          >
            {lang === "en"
              ? "The diagnostic reviews your current picture. Within one business day you get the starting point and the first fix — no package commitment."
              : "هنراجع وضعك الحالي، وخلال يوم عمل واحد توصلك نقطة البداية وأول حاجة محتاجة تتصلح — من غير التزام بباقة."}
          </p>
          <div
            className="hero-fade mt-6 flex flex-wrap items-center gap-3 sm:mt-8"
            style={{ animationDelay: "0.34s" }}
          >
            <Cta
              href={contactHref(lang, { intent: "diagnostic" })}
              onClick={() => trackEvent("diagnostic_click", { location: "hero" })}
              className="hero-cta w-full sm:w-auto"
            >
              {lang === "en" ? "Book a marketing diagnostic" : "احجز تشخيص تسويقي"}
            </Cta>
            <Cta href={`/${lang}/work`} secondary className="hero-cta w-full sm:w-auto">
              {lang === "en" ? "View our work" : "شوف أعمالنا"}
            </Cta>
          </div>
          <p
            className="hero-fade mt-4 text-sm font-semibold text-primary"
            style={{ animationDelay: "0.74s" }}
          >
            {markets}
          </p>
        </div>
      </div>
    </section>
  );
}
