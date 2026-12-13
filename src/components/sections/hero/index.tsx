import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { useRef } from "react";
import type { ContactSettings, Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { Cta } from "@/components/ui/cta";
import { Welcome3D } from "@/components/ui/welcome-3d";
import { BrandCharacter } from "@/components/ui/brand-character";
import { contactHref } from "@/lib/contact-prefill";

// Hero reads its copy and visual from sections/media.
// Arabic headline lines are never split into letters and never letter-spaced
// (tracking is ltr-only; styles.css also forces letter-spacing:0 in RTL), so
// connected Arabic glyphs and the sentence-final period stay in place.
export function Hero({ section, lang, contact }: { section: Tables<"sections">; media?: Media | undefined; lang: Lang; contact: ContactSettings }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 26]);
  const cardOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 1, reduced ? 1 : 0.88]);
  const lines = localized(section, "headline", lang).split(". ").map((line, index, all) => index < all.length - 1 ? `${line}.` : line);
  const [chips = ""] = localized(section, "body", lang).split("|");
  const markets = (lang === "en" ? contact.markets_en : contact.markets_ar).join(" · ");
  return (
    <section ref={ref} id="top" className="relative flex items-center overflow-x-clip pb-4 pt-[4.5rem] sm:pb-10 sm:pt-24 sm:min-h-[92svh] lg:pb-16 lg:pt-28">
      <div aria-hidden className="hero-glow" /><div aria-hidden className="hero-glow hero-glow-b" />
      <div className="container-site grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <div>
          <motion.p initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }} className="eyebrow mb-5 md:mb-8">{localized(section, "eyebrow", lang)}</motion.p>
          <h1 className="font-display text-[clamp(2.2rem,8.5vw,3rem)] font-bold leading-[1.26] rtl:leading-[1.45]">
            {lines.map((line, index) => <span key={line} className="block overflow-hidden pb-[0.16em] -mb-[0.1em]"><motion.span className={index === lines.length - 1 ? "headline-accent block" : "block"} initial={reduced ? false : { y: "55%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.82, delay: 0.05 + index * 0.075, ease: [0.16, 1, 0.3, 1] }}>{line}</motion.span></span>)}
          </h1>
          <motion.p initial={reduced ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }} className="mt-5 max-w-xl text-base leading-8 text-muted-foreground md:mt-7 md:text-lg">{localized(section, "sub", lang)}</motion.p>
          <motion.div initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.42, duration: 0.45 }} className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs uppercase ltr:tracking-[0.12em] text-muted-foreground">
            {chips.split(" · ").map((chip) => <span key={chip} className="flex items-center gap-2"><i className="size-1 rounded-full bg-primary" />{chip}</span>)}
          </motion.div>
          <motion.div initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.45 }} className="mt-8 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap">
            <Cta href={`/${lang}/contact`} className="w-full sm:w-auto">{lang === "en" ? "Start a project" : "ابدأ مشروعك"}</Cta>
            <Cta href={contactHref(lang, { summary: lang === "en" ? "I would like a short discovery call to discuss my project." : "أريد مكالمة استكشافية قصيرة لمناقشة مشروعي." })} secondary className="w-full sm:w-auto">{lang === "en" ? "Book a discovery call" : "احجز مكالمة استكشافية"}</Cta>
            <Cta href={`/${lang}/work`} secondary className="w-full sm:w-auto">{lang === "en" ? "View our work" : "شاهد أعمالنا"}</Cta>
          </motion.div>
          <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground">{lang === "en" ? "For brands in Egypt, Saudi Arabia and the UAE that want identity, content and ads pulling in one direction. Start small: tell us where your brand stands today, and we reply within one business day to agree a short discovery call — no calendar promise, no commitment." : "لعلامات في مصر والسعودية والإمارات تريد الهوية والمحتوى والإعلانات في اتجاه واحد. ابدأ بخطوة صغيرة: أخبرنا أين تقف علامتك اليوم، ونرد خلال يوم عمل واحد للاتفاق على مكالمة استكشافية قصيرة — من غير وعد بحجز تقويم، ودون أي التزام."}</p>
          <p className="mt-6 hidden text-xs uppercase sm:block ltr:tracking-[0.14em] text-muted-foreground md:mt-8">{markets}</p>
        </div>
        <motion.div style={{ y, opacity: cardOpacity, willChange: "transform, opacity" }} initial={reduced ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }} className="group relative">
          <div className="absolute -inset-10 -z-10 bg-[radial-gradient(circle,oklch(72.3%_0.181_48.5/0.18),transparent_68%)]" />
          <Welcome3D lang={lang} />
          <BrandCharacter src="/brand-characters/hero-detective.svg" eager tag={lang === "en" ? "Case file: your growth" : "ملف القضية: نموّك"} className="absolute -top-8 end-0 z-10 w-24 sm:w-32 lg:-start-16 lg:end-auto lg:top-auto lg:-bottom-8 lg:w-48" />
          <div className="absolute -bottom-4 start-4 rounded-xl glass border border-border px-4 py-3 sm:-bottom-5 sm:start-5 sm:px-5 sm:py-4"><span className="bidi-num font-display text-2xl text-primary sm:text-3xl">12×</span><p className="mt-1 text-[11px] uppercase ltr:tracking-[0.12em] text-muted-foreground">{lang === "en" ? "Documented ROAS" : "ROAS موثق"}</p></div>
        </motion.div>
      </div>
      <motion.a href="#proof" {...(reduced ? {} : { animate: { y: [0, 8, 0] } })} transition={{ repeat: Infinity, duration: 2 }} className="absolute bottom-7 start-[max(1.25rem,calc((100%-80rem)/2))] hidden items-center gap-3 text-xs uppercase ltr:tracking-[0.14em] text-muted-foreground sm:flex"><ArrowDown className="size-4 text-primary" />{lang === "en" ? "Scroll to the proof" : "مرّر إلى النتائج"}</motion.a>
    </section>
  );
}
