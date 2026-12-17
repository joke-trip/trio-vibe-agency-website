import { useState } from "react";
import { Pause, Play } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { BRAND_GROUPS } from "@/lib/brand-groups";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Reveal } from "@/components/ui/reveal";
import { RouteLink as Link } from "@/components/ui/internal-link";

// Moving partners slider: every company from the work archive with its
// transparent, colour-unified logo, linking to that company's section on
// its sector page. Pauses on hover, touch and keyboard focus, and from a
// visible pause/play button (hover alone is undiscoverable, and touch has
// no hover at all); the marquee animation is disabled under
// prefers-reduced-motion (see styles.css), where the row stays manually
// scrollable.
export function Partners({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const [userPaused, setUserPaused] = useState(false);
  const [touchPaused, setTouchPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const brands = BRAND_GROUPS;
  return (
    <section
      id="partners"
      aria-label={ar ? "علامات من أرشيف أعمالنا" : "Brands from our work archive"}
      className="relative overflow-hidden py-4 sm:py-6"
    >
      <div className="container-site">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">
              {ar ? "علامات من أرشيف أعمالنا" : "Brands from our work archive"}
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.5rem,3vw,2rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
              {ar
                ? "أعمال هذه العلامات موجودة في الأرشيف حسب القطاع."
                : "Work for these brands is in the archive, grouped by sector."}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setUserPaused((value) => !value)}
            aria-pressed={userPaused}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold btn-secondary"
          >
            {userPaused ? (
              <Play aria-hidden className="size-4" />
            ) : (
              <Pause aria-hidden className="size-4" />
            )}
            {userPaused
              ? ar
                ? "تشغيل الشريط"
                : "Play logo strip"
              : ar
                ? "إيقاف الشريط"
                : "Pause logo strip"}
          </button>
        </Reveal>
      </div>
      <div
        dir="ltr"
        className={`marquee-viewport partners-viewport relative mt-4 [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)] ${userPaused ? "overflow-x-auto" : ""}`}
        onMouseEnter={() => setHoverPaused(true)}
        onMouseLeave={() => setHoverPaused(false)}
        onFocus={() => setHoverPaused(true)}
        onBlur={() => setHoverPaused(false)}
        onTouchStart={() => setTouchPaused(true)}
        onTouchEnd={() => setTouchPaused(false)}
        onTouchCancel={() => setTouchPaused(false)}
      >
        <div
          className={`marquee-track flex items-center gap-4 px-4 sm:gap-6 ${userPaused || touchPaused || hoverPaused ? "is-paused" : ""}`}
          style={{ animationDuration: "70s" }}
        >
          {[...brands, ...brands].map((brand, index) => {
            const duplicate = index >= brands.length;
            const name = ar ? brand.name_ar : brand.name_en;
            return (
              <Link
                key={`${brand.slug}-${index}`}
                to="/$lang/work/$sector"
                params={{ lang, sector: brand.sectorSlug }}
                hash={`brand-${brand.slug}`}
                aria-hidden={duplicate || undefined}
                tabIndex={duplicate ? -1 : undefined}
                {...(duplicate ? ({ inert: true } as Record<string, unknown>) : {})}
                aria-label={ar ? `أعمال ${name}` : `${name} work`}
                className="group flex h-[8.75rem] w-40 shrink-0 flex-col items-center justify-start gap-2.5 rounded-2xl px-2 py-2.5 transition-colors hover:bg-card/60 focus-visible:bg-card/60 sm:h-40 sm:w-48"
              >
                <BrandLogo brand={brand} lang={lang} />
                <span className="line-clamp-3 flex min-h-[3.75rem] max-w-full items-start justify-center text-center text-[13px] font-medium leading-5 text-muted-foreground transition-colors duration-200 group-hover:text-primary">
                  {name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
