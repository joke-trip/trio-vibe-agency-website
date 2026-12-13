import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { useRef } from "react";
import type { ContactSettings, Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { MediaImage } from "@/components/ui/media-image";
import { Cta } from "@/components/ui/cta";

// Hero reads its copy and visual from sections/media.
export function Hero({ section, media, lang, contact }: { section: Tables<"sections">; media?: Media | undefined; lang: Lang; contact: ContactSettings }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 90]);
  const lines = localized(section, "headline", lang).split(". ").map((line, index, all) => index < all.length - 1 ? `${line}.` : line);
  const [chips = ""] = localized(section, "body", lang).split("|");
  const markets = (lang === "en" ? contact.markets_en : contact.markets_ar).join(" · ");
  return (
    <section ref={ref} id="top" className="relative flex min-h-[100svh] items-center overflow-hidden pb-20 pt-32">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_45%,oklch(72.3%_0.181_48.5/0.12),transparent_55%)]" />
      <div className="container-site grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }} className="eyebrow mb-8">{localized(section, "eyebrow", lang)}</motion.p>
          <h1 className="font-display text-[clamp(3.8rem,8.7vw,8.2rem)] leading-[0.91] tracking-[-0.045em]">
            {lines.map((line, index) => <span key={line} className="block overflow-hidden pb-2"><motion.span className={index === lines.length - 1 ? "headline-accent block" : "block"} initial={reduced ? false : { y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.12 + index * 0.13, ease: [0.16, 1, 0.3, 1] }}>{line}</motion.span></span>)}
          </h1>
          <motion.p initial={reduced ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.7 }} className="mt-7 max-w-xl text-sm leading-7 text-muted-foreground md:text-base">{localized(section, "sub", lang)}</motion.p>
          <motion.div initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {chips.split(" · ").map((chip) => <span key={chip} className="flex items-center gap-2"><i className="size-1 rounded-full bg-primary" />{chip}</span>)}
          </motion.div>
          <motion.div initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.78 }} className="mt-9 flex flex-wrap gap-3">
            <Cta href={`/${lang}/contact`}>{lang === "en" ? "Start a project" : "ابدأ مشروعك"}</Cta>
            <Cta href={`/${lang}/work`} secondary>{lang === "en" ? "View our work" : "شاهد أعمالنا"}</Cta>
          </motion.div>
          <p className="mt-8 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{markets}</p>
        </div>
        <motion.div style={{ y }} initial={reduced ? false : { opacity: 0, scale: 0.94, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.1, delay: 0.25, ease: [0.16, 1, 0.3, 1] }} className="group relative">
          <div className="absolute -inset-10 -z-10 bg-[radial-gradient(circle,oklch(72.3%_0.181_48.5/0.18),transparent_68%)]" />
          <MediaImage media={media} lang={lang} eager className="rounded-2xl border border-border shadow-2xl" sizes="(max-width: 1024px) 100vw, 42vw" />
          <div className="absolute -bottom-5 start-5 rounded-xl glass border border-border px-5 py-4"><span className="font-display text-3xl text-primary" dir="ltr">12×</span><p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-muted-foreground">{lang === "en" ? "Best documented ROAS" : "أفضل ROAS موثق"}</p></div>
        </motion.div>
      </div>
      <motion.a href="#proof" {...(reduced ? {} : { animate: { y: [0, 8, 0] } })} transition={{ repeat: Infinity, duration: 2 }} className="absolute bottom-7 start-[max(1.25rem,calc((100%-80rem)/2))] flex items-center gap-3 text-[10px] uppercase tracking-[0.14em] text-muted-foreground"><ArrowDown className="size-4 text-primary" />{lang === "en" ? "Scroll to the proof" : "مرّر إلى النتائج"}</motion.a>
    </section>
  );
}
