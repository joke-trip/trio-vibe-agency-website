import type { Lang } from "@/lib/content.types";
import { BrandCharacter } from "@/components/ui/brand-character";
import { Cta } from "@/components/ui/cta";
import { AnimatedHeading } from "@/components/ui/motion-extras";

// Home-page teaser, split out of about/index.tsx: importing it from
// there pulled the full bilingual About copy (and the page's icon /
// role-card imports) into the home bundle for five strings.
const copy = {
  ar: {
    teaserEyebrow: "02 — مين Trio Vibe",
    teaserTitle: "كل براند عنده قضية. وإحنا بنحقق فيها.",
    teaserBody:
      "نجمع الأدلة، نربط الخيوط، ونحوّل الهوية والمحتوى والإعلان إلى نظام واحد يجيب نتيجة تتقاس.",
    teaserCta: "تعرّف علينا",
    detectiveTag: "نجمع الأدلة أولًا",
  },
  en: {
    teaserEyebrow: "02 — Who is Trio Vibe",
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
    <section id="about" className="buzz-who container-site section-rhythm">
      <div className="relative overflow-hidden">
        <div aria-hidden className="hero-glow" />
        <div className="buzz-who-grid relative grid items-center gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="eyebrow">{t.teaserEyebrow}</p>
            <AnimatedHeading className="type-display mt-2" text={t.teaserTitle} />
            <p className="type-lead mt-3 max-w-xl text-muted-foreground">{t.teaserBody}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {(lang === "ar"
                ? ["هوية", "محتوى", "إعلان", "قياس"]
                : ["Identity", "Content", "Advertising", "Measurement"]
              ).map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground"
                >
                  {item}
                </span>
              ))}
            </div>
            <div className="mt-5">
              <Cta href={`/${lang}/about`}>{t.teaserCta}</Cta>
            </div>
          </div>
          <div className="buzz-who-visual relative mx-auto hidden w-full max-w-[220px] md:block">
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
      </div>
    </section>
  );
}
