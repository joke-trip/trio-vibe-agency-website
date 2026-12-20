import type { Lang } from "@/lib/content.types";

// Buzzing-style identity strip directly under the hero: the offer words
// the hero already states (identity / content / growth) plus the service
// areas named on this page, scrolling as one black/orange marquee.
// Motion and styling live in styles.css (.buzz-marquee /
// .buzz-marquee-track / .buzz-marquee-group / .buzz-marquee-item,
// coordinator-owned), including the hover/focus pause and the
// prefers-reduced-motion stop; this component only supplies the words.
// The track is two identical groups, each animated -100% by the CSS, so
// the loop is seamless: the second group is aria-hidden, so assistive
// tech reads the words once. The strip stays LTR in both languages
// (like the partners row) so the loop geometry never empties inside the
// RTL page; the Arabic words themselves render normally inside it.
const WORDS = {
  en: [
    "Identity",
    "Content",
    "Growth",
    "Strategy",
    "Branding",
    "Media buying",
    "SEO",
    "Websites & Apps",
  ],
  ar: [
    "هوية",
    "محتوى",
    "نمو",
    "استراتيجية",
    "علامة وتصميم",
    "شراء إعلانات",
    "SEO",
    "مواقع وتطبيقات",
  ],
} as const;

function MarqueeGroup({ words, hidden = false }: { words: readonly string[]; hidden?: boolean }) {
  return (
    <div aria-hidden={hidden || undefined} className="buzz-marquee-group shrink-0">
      {words.map((word) => (
        <span key={word} className="buzz-marquee-item flex items-center gap-10">
          <span>{word}</span>
          <span aria-hidden className="opacity-60">
            ✦
          </span>
        </span>
      ))}
    </div>
  );
}

export function BuzzMarquee({ lang }: { lang: Lang }) {
  const words = lang === "ar" ? WORDS.ar : WORDS.en;
  return (
    <section dir="ltr" className="buzz-marquee">
      <div className="buzz-marquee-track">
        <MarqueeGroup words={words} />
        <MarqueeGroup words={words} hidden />
      </div>
    </section>
  );
}
