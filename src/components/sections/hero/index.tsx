import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, Pause, Play } from "lucide-react";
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
  const [hoverPaused, setHoverPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  // The Welcome pause button stops ALL hero motion, not just the card:
  // stage rotation, scroll parallax, the detective and the scroll cue.
  const [welcomePaused, setWelcomePaused] = useState(false);
  const paused = hoverPaused || userPaused || welcomePaused;
  const still = reduced || welcomePaused;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // Phone figure: a slow rise under the scroll, on top of the entrance below.
  const figureY = useTransform(scrollYProgress, [0, 1], [0, still ? 0 : -34]);
  const y = useTransform(scrollYProgress, [0, 1], [0, still ? 0 : 26]);
  const cardOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 1, still ? 1 : 0.88]);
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
    <section
      ref={ref}
      id="top"
      data-hero-paused={welcomePaused ? "true" : undefined}
      className="relative overflow-x-clip pb-5 sm:pb-8 lg:pb-10"
    >
      <div aria-hidden className="hero-glow" />
      <div aria-hidden className="hero-glow hero-glow-b" />
      <div className="container-site">
        {/* Main hero: the Welcome card is the first thing on the page. */}
        <motion.div
          style={{ y, opacity: cardOpacity }}
          initial={false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="hero-main group relative mx-auto hidden w-full sm:block"
        >
          <div className="absolute -inset-10 -z-10 bg-[radial-gradient(circle,oklch(72.3%_0.181_48.5/0.18),transparent_68%)]" />
          <div className="hidden sm:block">
            <Welcome3D
              lang={lang}
              stage={stage}
              paused={welcomePaused}
              onPausedChange={setWelcomePaused}
            />
          </div>
          {/* The made man: the family figure, cropped at the frame edge,
              warm rim light, faded into the dark at the feet. */}
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-2 end-[-2rem] z-0 hidden w-40 select-none sm:block lg:end-2 lg:bottom-0 lg:w-60"
          >
            <img
              src="https://media.triovibe.agency/site/v2/brand/detective-gun.webp"
              alt=""
              width={512}
              height={711}
              loading="eager"
              decoding="async"
              className="h-auto w-full opacity-95 [mask-image:linear-gradient(to_bottom,black_74%,transparent)] drop-shadow-[0_24px_44px_rgba(0,0,0,0.66)]"
            />
          </div>
        </motion.div>

        {/* Then the agency section: headline, CTAs and the lit stages. */}
        <div className="reveal-anim mx-auto max-w-3xl text-center">
          {/* Phone opens on the film still: the made man at a size that
              carries the screen, lit from the front-left, bleeding off the
              frame edge and fading into the dark where the copy starts. */}
          <motion.div
            aria-hidden
            style={{ y: figureY }}
            className="relative -mx-4 -mt-2 h-[340px] overflow-visible sm:hidden"
          >
            <motion.div
              className="absolute inset-0 bg-[radial-gradient(58%_58%_at_72%_38%,oklch(72.3%_0.181_48.5/0.26),transparent_72%)]"
              initial={still ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            />
            <motion.img
              src="https://media.triovibe.agency/site/v2/brand/detective-gun.webp"
              alt=""
              width={512}
              height={711}
              loading="eager"
              decoding="async"
              initial={still ? false : { opacity: 0, y: 34, scale: 1.04 }}
              animate={{ opacity: 0.95, y: 0, scale: 1 }}
              transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1], delay: 0.06 }}
              className="absolute bottom-6 end-[-3.5rem] h-[300px] w-auto [mask-image:linear-gradient(to_bottom,black_42%,rgba(0,0,0,0.55)_68%,transparent_94%)] drop-shadow-[0_26px_46px_rgba(0,0,0,0.55)]"
            />
          </motion.div>
          <p
            className="eyebrow hero-fade mx-auto mb-1 w-fit justify-center md:mb-3"
            style={{ animationDelay: "0.02s" }}
          >
            {localized(section, "eyebrow", lang)}
          </p>
          <h1 className="font-display text-[clamp(2.1rem,8.5vw,3.4rem)] lg:text-[2.5rem] font-bold leading-[1.26] rtl:leading-[1.45]">
            {lines.map((line, index) => (
              <span key={line} className="block overflow-hidden pb-[0.16em] -mb-[0.1em]">
                <span
                  className={`hero-line block ${index === lines.length - 1 ? "headline-accent" : ""}`}
                  style={{ animationDelay: `${0.04 + index * 0.08}s` }}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <div
            className="hero-fade mt-2 grid grid-cols-1 gap-2 sm:mt-4 sm:flex sm:flex-wrap sm:justify-center sm:gap-3"
            style={{ animationDelay: "0.28s" }}
          >
            <Cta
              href={contactHref(lang, { intent: "diagnostic" })}
              onClick={() => trackEvent("diagnostic_click", { location: "hero" })}
              className="hero-cta w-full sm:w-auto"
            >
              {lang === "en" ? "Book a marketing diagnostic" : "احجز تشخيص تسويقي"}
            </Cta>
            <Cta href={`/${lang}/work`} secondary className="hero-cta w-full sm:w-auto">
              {lang === "en" ? "The work we take on" : "الأعمال التي نقبلها"}
            </Cta>
          </div>
          <p
            className="hero-sub hero-fade mx-auto mt-3 max-w-xl text-[0.95rem] leading-6 text-muted-foreground sm:text-base sm:leading-7 md:mt-3 md:text-lg md:leading-8"
            style={{ animationDelay: "0.2s" }}
          >
            {lang === "en"
              ? "Identity, content and ads as one system that brings customers, not just views. One team at one table, for clinics, beauty, e-commerce and services in Egypt, Saudi Arabia and the UAE."
              : "الهوية والمحتوى والإعلانات في نظام واحد يجلب عملاء، لا مجرد مشاهدات. فريق واحد على طاولة واحدة، للعيادات والتجميل والتجارة الإلكترونية والخدمات في مصر والسعودية والإمارات."}
          </p>
          {/* What the diagnostic actually returns — no free/duration claim:
              the starting point and first fix, a reply within one business
              day, and no package commitment. */}
          <p
            className="hero-note hero-fade mx-auto mt-2.5 max-w-xl text-sm leading-6 text-muted-foreground"
            style={{ animationDelay: "0.36s" }}
          >
            {lang === "en"
              ? "The diagnostic reviews your current picture. Within one business day you get the starting point and the first fix — no package commitment."
              : "هنراجع وضعك الحالي، وخلال يوم عمل واحد توصلك نقطة البداية وأول حاجة محتاجة تتصلح — من غير التزام بباقة."}
          </p>
          {/* One proof line in the first screen; the full counters follow
              in section 01. Owner figures, unchanged. */}
          <p
            className="hero-proof hero-fade mt-1.5 text-sm font-semibold text-foreground"
            style={{ animationDelay: "0.4s" }}
          >
            <span dir="ltr" className="bidi-num text-primary">
              +121
            </span>{" "}
            {lang === "en" ? "campaigns run" : "حملة نفّذناها"}
            <span aria-hidden className="mx-2 text-primary">
              ·
            </span>
            <span dir="ltr" className="bidi-num text-primary">
              +95
            </span>{" "}
            {lang === "en" ? "clients served" : "عميل عملنا معه"}
            <span aria-hidden className="mx-2 hidden text-primary sm:inline">
              ·
            </span>
            <span className="hidden font-normal text-muted-foreground sm:inline">{markets}</span>
          </p>

          <div
            className="hero-fade mx-auto mt-3 flex max-w-2xl items-center justify-between gap-3 sm:mt-6"
            style={{ animationDelay: "0.44s" }}
          >
            <p className="text-xs font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">
              {lang === "en" ? "How we work" : "كيف نعمل"}
            </p>
            <button
              type="button"
              aria-pressed={userPaused}
              aria-label={
                userPaused
                  ? lang === "en"
                    ? "Play stage rotation"
                    : "تشغيل تدوير المراحل"
                  : lang === "en"
                    ? "Pause stage rotation"
                    : "إيقاف تدوير المراحل"
              }
              onClick={() => setUserPaused((v) => !v)}
              className="grid size-[44px] shrink-0 place-items-center rounded-full border border-primary/60 bg-black/70 text-primary shadow-[0_0_18px_-6px_oklch(72.3%_0.181_48.5/0.8)] transition-colors hover:border-primary hover:bg-black hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {userPaused ? (
                <Play aria-hidden className="size-5" />
              ) : (
                <Pause aria-hidden className="size-5" />
              )}
            </button>
          </div>
          <ol
            className="hero-fade mx-auto mt-1 grid max-w-2xl grid-cols-3 gap-2 text-start sm:gap-3"
            style={{ animationDelay: "0.48s" }}
            aria-label={
              lang === "en"
                ? "How we work: identity, content, growth"
                : "كيف نعمل: هوية، محتوى، نمو"
            }
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch") setHoverPaused(true);
            }}
            onPointerLeave={() => setHoverPaused(false)}
            onFocus={() => setHoverPaused(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setHoverPaused(false);
            }}
          >
            {stages.map((item, index) => {
              const active = index === stage;
              return (
                <li key={item.label}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStage(index)}
                    className={`hero-stage relative block min-h-11 w-full overflow-hidden rounded-xl border px-3 py-2.5 text-start transition-[border-color,background-color,opacity] duration-500 ${active ? "is-active border-primary/70 bg-primary/10 shadow-[0_0_24px_-6px_oklch(72.3%_0.181_48.5/0.8)]" : "border-border bg-card/20 hover:bg-card/50"}`}
                  >
                    <span
                      aria-hidden
                      dir="ltr"
                      className={`block text-xs font-bold tabular-nums ${active ? "text-primary" : "text-muted-foreground"}`}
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
            {...(reduced || userPaused || welcomePaused ? {} : { animate: { y: [0, 8, 0] } })}
            transition={{ repeat: Infinity, duration: 2 }}
            className="mt-5 hidden min-h-11 items-center justify-center gap-3 px-4 text-xs uppercase ltr:tracking-[0.14em] text-muted-foreground sm:flex"
          >
            <ArrowDown className="size-4 text-primary" />
            {lang === "en" ? "Scroll to the proof" : "مرّر إلى النتائج"}
          </motion.a>
        </div>
      </div>
    </section>
  );
}
