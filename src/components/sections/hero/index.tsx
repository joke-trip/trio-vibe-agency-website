import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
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
const STAGE_MS = 2800;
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
  const [paused, setPaused] = useState(false);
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

  useEffect(() => {
    if (reduced || paused || !inView) return;
    const id = setInterval(() => setStage((s) => (s + 1) % stages.length), STAGE_MS);
    return () => clearInterval(id);
  }, [reduced, paused, inView, stage, stages.length]);

  return (
    <section
      ref={ref}
      id="top"
      className="relative overflow-x-clip pb-8 pt-24 sm:pb-10 sm:pt-28 lg:pb-10 lg:pt-24"
    >
      <div aria-hidden className="hero-glow" />
      <div aria-hidden className="hero-glow hero-glow-b" />
      <div className="container-site">
        {/* Main hero: the Welcome card is the first thing on the page. */}
        <motion.div
          style={{ y, opacity: cardOpacity, willChange: "transform, opacity" }}
          initial={false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="hero-main group relative mx-auto mb-8 w-full max-w-4xl sm:mb-10 lg:mb-2 lg:max-w-[40rem]"
        >
          <div className="absolute -inset-10 -z-10 bg-[radial-gradient(circle,oklch(72.3%_0.181_48.5/0.18),transparent_68%)]" />
          <Welcome3D lang={lang} stage={stage} />
          <HeroDetective lang={lang} progress={scrollYProgress} />
        </motion.div>

        {/* Then the agency section: headline, CTAs and the lit stages. */}
        <div className="reveal-anim mx-auto max-w-3xl text-center">
          <p
            className="eyebrow hero-fade mb-2 justify-center md:mb-3"
            style={{ animationDelay: "0.05s" }}
          >
            {localized(section, "eyebrow", lang)}
          </p>
          <h1 className="font-display text-[clamp(2.1rem,8.5vw,3.4rem)] lg:text-[2.5rem] font-bold leading-[1.26] rtl:leading-[1.45]">
            {lines.map((line, index) => (
              <span key={line} className="block overflow-hidden pb-[0.16em] -mb-[0.1em]">
                <span
                  className={`hero-line block ${index === lines.length - 1 ? "headline-accent" : ""}`}
                  style={{ animationDelay: `${0.12 + index * 0.16}s` }}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p
            className="hero-fade mx-auto mt-2 max-w-xl text-base leading-7 text-muted-foreground md:mt-3 md:text-lg md:leading-8"
            style={{ animationDelay: "0.55s" }}
          >
            {lang === "en"
              ? "We turn identity, content and ads into one system that brings customers, not just views — for clinics, real estate, e-commerce and service brands in Egypt, Saudi Arabia and the UAE."
              : "نحوّل الهوية والمحتوى والإعلانات إلى نظام واحد يجلب عملاء، لا مجرد مشاهدات — للعيادات والعقارات والتجارة الإلكترونية وعلامات الخدمات في مصر والسعودية والإمارات."}
          </p>
          <div
            className="hero-fade mt-3 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:mt-4 sm:flex sm:flex-wrap sm:justify-center"
            style={{ animationDelay: "0.7s" }}
          >
            <Cta
              href={contactHref(lang, { intent: "diagnostic" })}
              onClick={() => trackEvent("diagnostic_click", { location: "hero" })}
              className="hero-cta w-full sm:w-auto"
            >
              {lang === "en" ? "Book a marketing diagnostic" : "احجز تشخيصًا تسويقيًا"}
            </Cta>
            <Cta href={`/${lang}/work`} secondary className="hero-cta w-full sm:w-auto">
              {lang === "en" ? "View our work" : "شاهد أعمالنا"}
            </Cta>
          </div>
          <p
            className="hero-fade mt-4 text-sm text-muted-foreground"
            style={{ animationDelay: "0.82s" }}
          >
            {markets} ·{" "}
            {lang === "en" ? "The diagnostic reviews your current picture; we reply within one business day with the right starting point." : "التشخيص يراجع صورتك الحالية، ونرد خلال يوم عمل واحد بنقطة البداية المناسبة."}
          </p>

          <ol
            className="hero-fade mx-auto mt-6 grid max-w-2xl grid-cols-3 gap-2 text-start sm:mt-8 sm:gap-3"
            style={{ animationDelay: "0.95s" }}
            aria-label={
              lang === "en"
                ? "How we work: identity, content, growth"
                : "كيف نعمل: هوية، محتوى، نمو"
            }
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            {stages.map((item, index) => {
              const active = index === stage;
              return (
                <li key={item.label}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStage(index)}
                    className={`hero-stage relative block min-h-11 w-full overflow-hidden rounded-xl border px-3 py-2.5 text-start transition-[border-color,background-color,box-shadow,opacity] duration-500 ${active ? "is-active border-primary/70 bg-primary/10 shadow-[0_0_24px_-6px_oklch(72.3%_0.181_48.5/0.8)]" : "border-border bg-card/40 opacity-60 hover:opacity-90"}`}
                  >
                    <span
                      aria-hidden
                      dir="ltr"
                      className={`block text-[0.65rem] font-bold tabular-nums ${active ? "text-primary" : "text-muted-foreground"}`}
                    >
                      0{index + 1}
                    </span>
                    <span
                      className={`mt-0.5 block font-display text-base font-bold leading-tight sm:text-lg ${active ? "text-foreground" : ""}`}
                    >
                      {item.label}
                    </span>
                    <span className="mt-1 hidden text-xs leading-5 text-muted-foreground sm:block">
                      {item.desc}
                    </span>
                    {active && !reduced && !paused ? (
                      <span
                        key={`bar-${stage}`}
                        aria-hidden
                        className="hero-stage-bar"
                        style={{ animationDuration: `${STAGE_MS}ms` }}
                      />
                    ) : active ? (
                      <span aria-hidden className="hero-stage-bar is-full" />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ol>
          <motion.a
            href="#proof"
            {...(reduced ? {} : { animate: { y: [0, 8, 0] } })}
            transition={{ repeat: Infinity, duration: 2 }}
            className="mt-8 hidden min-h-11 items-center justify-center gap-3 px-4 text-xs uppercase ltr:tracking-[0.14em] text-muted-foreground sm:flex"
          >
            <ArrowDown className="size-4 text-primary" />
            {lang === "en" ? "Scroll to the proof" : "مرّر إلى النتائج"}
          </motion.a>
        </div>
      </div>
    </section>
  );
}
