import { Globe2 } from "lucide-react";
import { SmartLink } from "@/components/ui/internal-link";

// Segmented language pill in the brand identity: globe in an orange
// ring, the active language filled orange with dark text, a red
// evidence pin on the shell (rendered by the header wrapper).
export function LanguageToggle({ lang, path = "" }: { lang: "en" | "ar"; path?: string }) {
  const clean = path.replace(/^\/(en|ar)(?=\/|$)/, "");
  const link = (active: boolean) =>
    `inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3 py-1 font-display text-[13px] font-bold transition-[background-color,color] duration-300 ${
      active
        ? "bg-[linear-gradient(120deg,oklch(81.2%_0.135_62),oklch(72.3%_0.181_48.5))] text-primary-foreground shadow-[0_6px_18px_-6px_oklch(72.3%_0.181_48.5/0.9)]"
        : "text-muted-foreground hover:text-foreground"
    }`;
  return (
    <nav className="lang-toggle" aria-label="Language">
      <span aria-hidden className="lang-globe"><Globe2 className="size-3.5" /></span>
      <SmartLink href={`/ar${clean}`} aria-current={lang === "ar" ? "page" : undefined} className={link(lang === "ar")}>عربي</SmartLink>
      <SmartLink href={`/en${clean}`} aria-current={lang === "en" ? "page" : undefined} className={link(lang === "en")}>EN</SmartLink>
    </nav>
  );
}
