import { Globe2 } from "lucide-react";
import { SmartLink } from "@/components/ui/internal-link";

// One bold glass switch showing the language it leads to (EN on the
// Arabic site, عربي on the English site) instead of a two-segment
// pill: the old segmented control measured 111.6×53px on phones —
// taller than the 44px burger and wider than the logo image — and
// drove the whole header bar height. Buzzing-style rebuild: the visual
// pill fills its 44px touch target (40px on phones, 44px from lg) with
// a near-solid black fill so it reads as a real pill inside the header
// pill, without growing the bar.
export function LanguageToggle({ lang, path = "" }: { lang: "en" | "ar"; path?: string }) {
  const clean = path.replace(/^\/(en|ar)(?=\/|$)/, "");
  const target = lang === "ar" ? "en" : "ar";
  return (
    <SmartLink
      href={`/${target}${clean}`}
      data-lang-switch
      lang={target}
      aria-label={target === "en" ? "Switch to English" : "التبديل إلى العربية"}
      className="group inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full outline-none transition-transform duration-200 ease-out active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black motion-reduce:transition-none"
    >
      <span className="inline-flex h-10 min-w-[72px] items-center justify-center gap-1.5 rounded-full border border-primary/50 bg-[rgb(5_4_3/0.72)] px-3.5 font-display text-sm font-bold leading-none text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.12)] transition-[border-color,background-color,color] duration-200 ease-out group-hover:border-primary/80 group-hover:bg-[rgb(5_4_3/0.82)] lg:h-11 lg:min-w-[76px] lg:text-[0.95rem] motion-reduce:transition-none">
        <Globe2 aria-hidden className="size-4 shrink-0 text-primary" strokeWidth={2.2} />
        {target === "en" ? "EN" : "عربي"}
      </span>
    </SmartLink>
  );
}
