import type { Lang } from "@/lib/content.types";
import { BrandCharacter } from "@/components/ui/brand-character";
import { Cta } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";

// Home-page teaser, split out of about/index.tsx: importing it from
// there pulled the full bilingual About copy (and the page's icon /
// role-card imports) into the home bundle for five strings.
const copy = {
  ar: {
    teaserEyebrow: "08 — من نحن",
    teaserTitle: "كل براند عنده قضية. وإحنا بنحقق فيها.",
    teaserBody:
      "نجمع الأدلة، نربط الخيوط، ونحوّل الهوية والمحتوى والإعلان إلى نظام واحد يجيب نتيجة تتقاس.",
    teaserCta: "تعرّف علينا",
    detectiveTag: "نجمع الأدلة أولًا",
  },
  en: {
    teaserEyebrow: "08 — About us",
    teaserTitle: "Every brand has a case. We investigate it.",
    teaserBody:
      "We gather evidence, connect the threads, and turn identity, content and advertising into one measurable system.",
    teaserCta: "Meet Trio Vibe",
    detectiveTag: "Evidence first",
  },
};

export function AboutTeaser({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <section id="about" className="container-site py-4 sm:py-12 lg:py-16">
      <Reveal className="spotlight relative overflow-hidden rounded-[2rem] border border-primary/25 bg-card/70 p-5 sm:p-10 lg:p-12">
        <div aria-hidden className="hero-glow" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="eyebrow">{t.teaserEyebrow}</p>
            <h2 className="mt-4 max-w-3xl font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
              {t.teaserTitle}
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-[1.85] text-muted-foreground sm:text-lg">
              {t.teaserBody}
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {(lang === "ar"
                ? ["هوية", "محتوى", "إعلان", "قياس"]
                : ["Identity", "Content", "Advertising", "Measurement"]
              ).map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-primary/30 bg-black/35 px-4 py-2 text-sm font-semibold text-primary"
                >
                  {item}
                </span>
              ))}
            </div>
            <div className="mt-8">
              <Cta href={`/${lang}/about`}>{t.teaserCta}</Cta>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-sm">
            <BrandCharacter
              src="https://media.triovibe.agency/site/v2/brand/detective-casefile.webp"
              tag={t.detectiveTag}
              tagPlacement="overlay"
              sizes="min(62vw, 260px)"
              className="mx-auto w-[min(62vw,260px)]"
            />
            <BrandCharacter
              src="https://media.triovibe.agency/site/v2/brand/evidence-board.webp"
              sizes="(max-width: 640px) 80px, 96px"
              className="pointer-events-none absolute -bottom-2 end-0 w-20 opacity-90 sm:w-24"
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
