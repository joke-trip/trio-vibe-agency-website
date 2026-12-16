import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { LOGO_DATA_URI } from "@/lib/logo-data";
import { BrandCharacter } from "@/components/ui/brand-character";

// Brand story as a browsable case file: mark, colours, type and the
// detective world, with page counter and prev/next (touch + keyboard).
export function BrandBook({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const [page, setPage] = useState(0);
  const pages = [
    {
      title: ar ? "العلامة" : "The mark",
      body: ar ? "شعار برتقالي على أسود، ونسخة مختصرة للحسابات والطباعة." : "An orange mark on black, with a compact version for avatars and print.",
      visual: (
        <div className="grid place-items-center rounded-2xl bg-black p-8">
          <img src={LOGO_DATA_URI} alt={ar ? "شعار Trio Vibe" : "Trio Vibe logo"} width={987} height={293} loading="lazy" decoding="async" className="h-auto w-full max-w-56" />
        </div>
      ),
    },
    {
      title: ar ? "الألوان" : "Colours",
      body: ar ? "أسود التحقيق، برتقالي الدليل، وأبيض دافئ للنصوص." : "Investigation black, evidence orange, and warm white for text.",
      visual: (
        <div className="grid grid-cols-3 gap-3">
          {[["#0A0A0A", ar ? "أسود" : "Black"], ["#F97316", ar ? "برتقالي" : "Orange"], ["#FFF7ED", ar ? "أبيض دافئ" : "Warm white"]].map(([hex, name]) => (
            <div key={hex} className="overflow-hidden rounded-2xl border border-border">
              <div className="h-24 sm:h-32" style={{ background: hex }} />
              <p className="bg-card px-3 py-2 text-xs font-semibold">{name}<span className="bidi-num block text-muted-foreground">{hex}</span></p>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: ar ? "الخط والصوت" : "Type & voice",
      body: ar ? "عناوين عربية وإنجليزية واضحة، وكلام قريب مفهوم في مصر والخليج." : "Clear Arabic and English headlines, in a voice understood in Egypt and the Gulf.",
      visual: (
        <div className="rounded-2xl border border-border bg-black p-6 sm:p-8">
          <p className="font-display text-3xl font-bold leading-snug sm:text-4xl">{ar ? "نحقق قبل أن نعلن." : "We investigate before we advertise."}</p>
          <p className="mt-3 text-sm text-muted-foreground" dir={ar ? "ltr" : "rtl"}>{ar ? "We investigate before we advertise." : "نحقق قبل أن نعلن."}</p>
        </div>
      ),
    },
    {
      title: ar ? "عالم المحقق" : "The detective world",
      body: ar ? "شخصيات وأدلة وخيط أحمر يربط الخدمات بالنتائج، لا زخرفة بلا معنى." : "Characters, evidence and a red thread linking services to results — never decoration without meaning.",
      visual: (
        <div className="relative overflow-hidden rounded-2xl border border-border bg-black p-4">
          <img src="https://media.triovibe.agency/site/v1/brand/evidence-board.svg" alt={ar ? "لوحة أدلة Trio Vibe" : "Trio Vibe evidence board"} width={620} height={602} className="mx-auto h-auto max-h-56 w-auto" loading="lazy" decoding="async" />
          <BrandCharacter src="https://media.triovibe.agency/site/v1/brand/detective-hero.svg" className="absolute -bottom-2 end-3 w-24 sm:w-32" />
        </div>
      ),
    },
  ];
  const current = pages[page]!;
  const move = (dir: 1 | -1) => setPage((value) => (value + dir + pages.length) % pages.length);
  return (
    <section aria-label={ar ? "قصة الهوية" : "Brand story"} className="mt-6 overflow-hidden rounded-3xl border border-primary/30 bg-card p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">{ar ? "ملف الهوية" : "Brand case file"}</p>
          <h3 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{ar ? "الهوية كقصة، لا شعار فقط" : "Identity as a story, not just a logo"}</h3>
        </div>
        <p className="bidi-num text-sm font-semibold text-primary" aria-live="polite">{String(page + 1).padStart(2, "0")} / {String(pages.length).padStart(2, "0")}</p>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={page} initial={reduced ? false : { opacity: 0, x: ar ? -14 : 14 }} animate={{ opacity: 1, x: 0 }} {...(reduced ? {} : { exit: { opacity: 0 } })} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="mt-6 grid items-center gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <h4 className="font-display text-2xl font-bold">{current.title}</h4>
            <p className="mt-3 max-w-md text-base leading-8 text-muted-foreground">{current.body}</p>
          </div>
          {current.visual}
        </motion.div>
      </AnimatePresence>
      <div className="mt-6 flex items-center justify-between gap-3">
        <div className="flex gap-2" role="group" aria-label={ar ? "صفحات الهوية" : "Brand pages"}>
          {pages.map((item, index) => (
            <button key={item.title} type="button" onClick={() => setPage(index)} aria-label={`${ar ? "صفحة" : "Page"} ${index + 1}: ${item.title}`} aria-current={page === index} className={`grid h-11 min-w-11 place-items-center rounded-full px-2 focus-visible:outline-2 focus-visible:outline-primary`}>
              <span className={`block h-1.5 w-8 origin-center rounded-full transition-[transform,background-color] duration-300 motion-reduce:transition-none ${page === index ? "scale-x-100 bg-primary" : "scale-x-[0.375] bg-border"}`} />
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => move(-1)} aria-label={ar ? "الصفحة السابقة" : "Previous page"} className="grid size-11 place-items-center rounded-full border border-border transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"><ChevronLeft className="size-5 rtl:-scale-x-100" /></button>
          <button type="button" onClick={() => move(1)} aria-label={ar ? "الصفحة التالية" : "Next page"} className="grid size-11 place-items-center rounded-full border border-border transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"><ChevronRight className="size-5 rtl:-scale-x-100" /></button>
        </div>
      </div>
    </section>
  );
}
