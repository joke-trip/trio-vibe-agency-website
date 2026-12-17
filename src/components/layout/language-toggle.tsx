import { Globe2 } from "lucide-react";
import { SmartLink } from "@/components/ui/internal-link";

// One calm glass switch showing the language it leads to (EN on the
// Arabic site, عربي on the English site) instead of a two-segment
// pill: the old segmented control measured 111.6×53px on phones —
// taller than the 44px burger and wider than the logo image — and
// drove the whole header bar height. The visual pill is 38px tall
// (40px from lg) inside a 44px touch target, so it sits quietly
// beside the burger without crowding the logo.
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
      <span className="inline-flex h-[38px] min-w-16 items-center justify-center gap-1.5 rounded-full border border-primary/35 bg-[rgb(5_4_3/0.45)] px-3 font-display text-[13px] font-bold leading-none text-foreground/90 shadow-[inset_0_1px_0_rgb(255_255_255/0.1)] transition-[border-color,background-color,color] duration-200 ease-out group-hover:border-primary/65 group-hover:bg-[rgb(5_4_3/0.62)] group-hover:text-foreground lg:h-10 lg:min-w-[68px] lg:text-sm motion-reduce:transition-none">
        <Globe2 aria-hidden className="size-3.5 shrink-0 text-primary" strokeWidth={2.2} />
        {target === "en" ? "EN" : "عربي"}
      </span>
    </SmartLink>
  );
}
