import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import type { Lang } from "@/lib/content.types";
import { caseCoverImage, caseStudies } from "@/lib/case-studies";
import { localSrcSet, localThumb } from "@/lib/responsive-image";
import { RouteLink as Link } from "@/components/ui/internal-link";
import { AnimatedHeading } from "@/components/ui/motion-extras";

// Buzzing-exact home skeleton (2026-12-20): directly after the marquee,
// a drag horizontal carousel of three featured projects with a 01/03
// indicator and a discover-archive link. Real Trio cases only; the
// full 20-case dossier stays reachable below Insights and on /work.
const FEATURED_SLUGS = ["egypt-national-expo", "ta-vie-fashion", "new-life-clinics"] as const;

export function FeaturedProjects({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const railRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const featured = FEATURED_SLUGS.map((slug) => caseStudies.find((c) => c.slug === slug)).filter(
    (c): c is NonNullable<typeof c> => Boolean(c),
  );

  const onScroll = () => {
    const el = railRef.current;
    if (!el || !el.firstElementChild) return;
    const card = el.firstElementChild as HTMLElement;
    const step = card.offsetWidth + 20;
    const index = Math.round(Math.abs(el.scrollLeft) / step);
    setActive(Math.min(featured.length - 1, Math.max(0, index)));
  };

  const go = (dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({
      left: dir * (rtl ? -1 : 1) * Math.min(el.clientWidth * 0.85, 720),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  return (
    <section
      id="featured-projects"
      aria-label={ar ? "مشروعات مختارة" : "Featured projects"}
      className="buzz-projects relative overflow-hidden section-rhythm"
    >
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{ar ? "مشروعات مختارة" : "Featured projects"}</p>
            <AnimatedHeading
              className="type-title mt-3 max-w-3xl"
              text={ar ? "شغل يتكلم عن نفسه." : "Work that speaks for itself."}
            />
          </div>
          <div className="flex items-center gap-3">
            <span dir="ltr" className="font-display text-lg font-bold tabular-nums text-primary">
              {String(active + 1).padStart(2, "0")}/{String(featured.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={ar ? "المشروع السابق" : "Previous project"}
              className="btn-icon"
            >
              <ArrowLeft className="size-5 rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={ar ? "المشروع التالي" : "Next project"}
              className="btn-icon"
            >
              <ArrowRight className="size-5 rtl:-scale-x-100" />
            </button>
          </div>
        </div>
      </div>
      <div
        ref={railRef}
        onScroll={onScroll}
        className="buzz-project-rail no-scrollbar mt-7 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 sm:mt-9"
        aria-label={ar ? "اسحب لتصفح المشروعات المختارة" : "Drag to browse featured projects"}
      >
        {featured.map((item, index) => (
          <article
            key={item.slug}
            className="buzz-project-card group shrink-0 snap-start overflow-hidden rounded-[2rem] border border-border bg-card"
          >
            <Link
              to="/$lang/work/case/$slug"
              params={{ lang, slug: item.slug }}
              className="block focus-visible:outline-2 focus-visible:outline-primary"
            >
              <img
                src={localThumb(caseCoverImage(item, ar))}
                srcSet={localSrcSet(caseCoverImage(item, ar))}
                sizes="(max-width: 768px) 86vw, 62vw"
                alt={ar ? item.alt_ar : item.alt_en}
                width={1200}
                height={800}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className="aspect-[4/3] w-full select-none object-cover sm:aspect-[16/10]"
              />
              <span className="flex items-start justify-between gap-4 p-5 sm:p-7">
                <span>
                  <span className="eyebrow">
                    {ar ? item.sector_ar : item.sector_en} · {ar ? item.market_ar : item.market_en}
                  </span>
                  <span className="mt-2 block font-display text-2xl font-bold leading-tight sm:text-4xl">
                    {item.client}
                  </span>
                  <span className="mt-2 block max-w-xl text-base leading-7 text-muted-foreground">
                    {ar ? item.title_ar : item.title_en}
                  </span>
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="mt-1 size-7 shrink-0 text-primary rtl:-scale-x-100"
                />
              </span>
            </Link>
          </article>
        ))}
      </div>
      <div className="container-site mt-5">
        <Link
          to="/$lang/work"
          params={{ lang }}
          className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-semibold btn-primary"
        >
          {ar ? "اكتشف أرشيف الشغل كامل" : "Discover the full archive"}
          <ArrowUpRight aria-hidden className="size-5 rtl:-scale-x-100" />
        </Link>
      </div>
    </section>
  );
}
