import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { contactHref } from "@/lib/contact-prefill";
import { Cta } from "@/components/ui/cta";
import { TrioCube } from "@/components/sections/trio-cube";

const SERVICE_SLUG: Record<string, string> = {
  "Logo Design": "logo-design", "Brand Identity": "brand-identity", "Branding Strategy": "branding-strategy",
  "Social Media Design": "social-media-design", "Social Media Management": "social-media-management",
  "Content Creation": "content-creation", "Video Editing": "video-editing", "Reels / Short-form": "reels-short-form",
  "Paid Advertising": "paid-advertising", "Media Buying": "media-buying",
  "Creative Strategy": "creative-strategy", "Marketing Strategy": "marketing-strategy",
};

const GROUPS = [
  { discipline: "Brand", slug: "brand", code: "brand", name_en: "Identity", name_ar: "هوية", character: "/brand/fingerprint-evidence.svg", tag_en: "Evidence #1", tag_ar: "دليل ١" },
  { discipline: "Content", slug: "content", code: "content", name_en: "Content", name_ar: "محتوى", character: "/brand/detective-hero.svg", tag_en: "The offer", tag_ar: "العرض" },
  { discipline: "Performance", slug: "performance", code: "performance", name_en: "Growth", name_ar: "نمو", character: "/brand/briefcase-growth.svg", tag_en: "Growth, measured", tag_ar: "نمو يُقاس" },
] as const;

// Interactive service index: preview follows hover, focus and touch alike
// (never hover-only), deliverables are the real numbered capabilities, and
// each CTA pre-fills the contact form with that service.
export function ServiceIndex({ capabilities, services, lang }: { capabilities: Tables<"capabilities">[]; services: Tables<"services">[]; lang: Lang }) {
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [goal, setGoal] = useState("");
  const [goalError, setGoalError] = useState(false);
  const group = GROUPS[active]!;
  const items = capabilities.filter((item) => item.discipline === group.discipline);
  const intro = localized(services.find((item) => item.discipline === group.discipline) ?? {}, "intro", lang);
  const summary = ar ? `أبدأ بخدمة: ${group.name_ar}` : `Starting with: ${group.name_en}`;
  return (
    <>
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
      <div role="tablist" aria-label={ar ? "فهرس الخدمات" : "Service index"} className="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-3">
        {GROUPS.map((item, index) => (
          <button
            key={item.discipline}
            type="button"
            role="tab"
            aria-selected={active === index}
            onClick={() => setActive(index)}
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
            className={`min-h-14 rounded-2xl border px-3 py-3 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-5 lg:min-h-20 ${active === index ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/60"}`}
          >
            <span className="bidi-num block text-xs font-semibold text-primary">0{index + 1}</span>
            <span className="mt-1 block font-display text-lg font-bold sm:text-2xl lg:text-3xl">{ar ? item.name_ar : item.name_en}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" className="spotlight relative overflow-hidden rounded-3xl border border-border bg-card p-5 sm:p-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={group.discipline}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            {...(reduced ? {} : { exit: { opacity: 0, y: -6 } })}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
              <div>
                <h3 className="font-display text-3xl font-bold sm:text-4xl">{ar ? group.name_ar : group.name_en}</h3>
                {intro ? <p className="mt-3 max-w-xl text-base leading-8 text-muted-foreground">{intro}</p> : null}
              </div>
              <div className="shrink-0"><TrioCube active={active} lang={lang} onSelect={setActive} /></div>
            </div>
            <p className="mt-6 text-[11px] font-semibold uppercase ltr:tracking-[0.14em] text-primary">{ar ? "ماذا تستلم" : "What you receive"}</p>
            <ol className="mt-3 grid gap-2 sm:grid-cols-2">
              {items.map((item, index) => (
                <li key={item.id}>
                  <a href={`/${lang}/services/${SERVICE_SLUG[item.title_en] ?? group.slug}`} className="group flex min-h-12 items-center gap-3 rounded-xl border border-border px-3 py-2 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-primary">
                    <span className="bidi-num grid size-7 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-bold text-primary">{index + 1}</span>
                    <span className="flex-1 text-sm font-medium leading-6">{localized(item, "title", lang)}</span>
                    <ArrowUpRight className="size-4 shrink-0 text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 rtl:-scale-x-100" />
                  </a>
                </li>
              ))}
            </ol>
            <div className="mt-7 flex flex-wrap gap-3">
              <Cta href={contactHref(lang, { service: group.code, summary })}>{ar ? `ابدأ بـ${group.name_ar}` : `Start with ${group.name_en}`}</Cta>
              <Cta href={`/${lang}/services/${group.slug}`} secondary>{ar ? "تفاصيل الخدمة" : "Service details"}</Cta>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
    {/* Goal-first brief: a real field on the home page; the typed goal
        travels into the contact form summary, not an empty label. */}
    <form
      className="mt-4 rounded-2xl border border-primary/30 bg-card px-5 py-4"
      onSubmit={(e) => {
        e.preventDefault();
        const text = goal.trim();
        if (!text) { setGoalError(true); document.getElementById("goal-brief-input")?.focus(); return; }
        window.location.href = contactHref(lang, { summary: ar ? `هدفي: ${text}` : `My goal: ${text}` });
      }}
    >
      <label htmlFor="goal-brief-input" className="block max-w-xl text-base font-semibold leading-7">
        {ar ? "عندك هدف نمو، لكن خطة القنوات غير واضحة؟ اكتب هدفك، ونقترح أول خطوة قبل أي التزام كامل." : "Have a growth target but no channel plan? Write your goal, and we will recommend the first move before any full commitment."}
      </label>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <input
          id="goal-brief-input"
          name="goal"
          type="text"
          value={goal}
          maxLength={300}
          autoComplete="off"
          aria-invalid={goalError || undefined}
          aria-describedby={goalError ? "goal-brief-error" : undefined}
          onChange={(e) => { setGoal(e.target.value); setGoalError(false); }}
          placeholder={ar ? "مثال: أزود حجوزات العيادة من واتساب في السعودية" : "Example: More clinic bookings from WhatsApp in Saudi Arabia"}
          className="min-h-12 flex-1 rounded-xl border border-border bg-background px-4 py-3 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
        />
        <button type="submit" className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          {ar ? "ابدأ من الهدف" : "Start from the goal"}
        </button>
      </div>
      {goalError ? <p id="goal-brief-error" role="alert" className="mt-2 text-sm font-medium text-destructive">{ar ? "اكتب هدفك أولًا، ولو في سطر واحد." : "Write your goal first, even in one line."}</p> : null}
    </form>
    </>
  );
}
