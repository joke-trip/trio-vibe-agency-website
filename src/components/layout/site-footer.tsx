import { ArrowUpRight, Instagram, Mail } from "lucide-react";
import { localized, type ShellContent } from "@/lib/content.types";
import { LOGO_DATA_URI } from "@/lib/logo-data";
import { trackEvent } from "@/lib/analytics";
import { RouteLink as Link } from "@/components/ui/internal-link";
import { WhatsAppIcon } from "@/components/ui/brand-select";
import { SocialLinks } from "@/components/ui/social-links";

// Compact professional sign-off: brand + one clear CTA, balanced
// navigation/services/contact columns, sectors and markets compressed
// into one inline SEO strip, legal in the bottom bar. Footer is static
// by design (no reveal/ambient motion); black/orange only.
const linkClass =
  "flex min-h-8 items-center text-sm text-muted-foreground transition-colors duration-200 hover:text-primary lg:min-h-8";
const headingClass = "eyebrow mb-2 lg:mb-3";
const stripLinkClass =
  "inline-flex min-h-6 items-center text-[0.8125rem] leading-4 text-muted-foreground transition-colors duration-200 hover:text-primary";
const contactClass =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-primary/45 bg-white/[0.04] px-2 text-[0.8125rem] transition-colors duration-200 hover:border-primary/85 hover:text-primary sm:text-sm md:min-h-10 md:justify-start md:rounded-none md:border-0 md:bg-transparent md:px-0";

const SERVICE_GROUPS = [
  { key: "strategy", ar: "التسويق والاستراتيجية", en: "Marketing & Strategy" },
  { key: "brand", ar: "العلامة والتصميم", en: "Branding & Design" },
  { key: "content", ar: "المحتوى والتسويق الرقمي", en: "Content & Digital Marketing" },
  { key: "web", ar: "المواقع والمتاجر", en: "Websites & Stores" },
] as const;

const MARKETS = [
  { slug: "egypt", ar: "وكالة تسويق في مصر", en: "Marketing agency in Egypt" },
  { slug: "saudi-arabia", ar: "وكالة تسويق في السعودية", en: "Marketing agency in Saudi Arabia" },
  { slug: "uae", ar: "وكالة تسويق في الإمارات", en: "Marketing agency in the UAE" },
] as const;

export function SiteFooter({ shell }: { shell: ShellContent }) {
  const { lang, contact } = shell;
  const ar = lang === "ar";
  return (
    <footer className="relative overflow-hidden border-t border-primary/25 bg-[radial-gradient(60rem_18rem_at_85%_-6rem,oklch(72.3%_0.181_48.5/0.14),transparent_65%)]">
      <div className="container-site pt-8 sm:pt-9 lg:pt-9">
        <div className="grid grid-cols-2 gap-x-5 gap-y-5 md:grid-cols-12 md:gap-x-8 lg:gap-y-0">
          <div className="col-span-2 grid grid-cols-[auto_minmax(0,auto)] items-center justify-between gap-x-4 gap-y-3 md:col-span-4 md:grid-cols-1 md:justify-items-start">
            <Link
              to="/$lang"
              params={{ lang }}
              aria-label={ar ? "Trio Vibe — الرئيسية" : "Trio Vibe — Home"}
              className="inline-flex min-h-11 items-center"
            >
              <img
                src={LOGO_DATA_URI}
                alt="Trio Vibe"
                className="h-auto w-24 object-contain sm:w-28"
                width="3328"
                height="891"
                loading="lazy"
              />
            </Link>
            <Link
              to="/$lang/contact"
              params={{ lang }}
              className="btn-primary inline-flex min-h-11 shrink-0 items-center justify-center gap-2 px-3.5 sm:px-4 md:order-3"
            >
              {ar ? "ابدأ مشروعك" : "Start a project"}
              <ArrowUpRight aria-hidden className="size-4 rtl:-scale-x-100" />
            </Link>
            <div className="col-span-2 flex items-center justify-between gap-3 md:order-2 md:col-span-1 md:justify-start md:gap-4">
              <p className="max-w-xs text-sm leading-5 text-muted-foreground">
                {ar
                  ? "هوية ومحتوى وحملات، بفريق واحد."
                  : "Identity, content and campaigns. One team."}
              </p>
              <SocialLinks contact={contact} lang={lang} location="footer" />
            </div>
          </div>

          <nav aria-label={ar ? "استكشف" : "Explore"} className="md:col-span-2">
            <p className={headingClass}>{ar ? "استكشف" : "Explore"}</p>
            <div className="grid">
              <Link className={linkClass} to="/$lang/work" params={{ lang }}>
                {ar ? "معرض الأعمال" : "Portfolio"}
              </Link>
              <Link className={linkClass} to="/$lang/services" params={{ lang }}>
                {ar ? "الخدمات" : "Services"}
              </Link>
              <Link className={linkClass} to="/$lang/about" params={{ lang }}>
                {ar ? "من نحن" : "About us"}
              </Link>
              <Link className={linkClass} to="/$lang/pricing" params={{ lang }}>
                {ar ? "الأسعار" : "Pricing"}
              </Link>
              <Link className={linkClass} to="/$lang/insights" params={{ lang }}>
                {ar ? "المقالات" : "Articles"}
              </Link>
            </div>
          </nav>

          <nav aria-label={ar ? "الخدمات" : "Services"} className="md:col-span-3">
            <p className={headingClass}>{ar ? "الخدمات" : "Services"}</p>
            <div className="grid">
              {SERVICE_GROUPS.map((group) => (
                <Link
                  key={group.key}
                  className={linkClass}
                  to="/$lang/services"
                  params={{ lang }}
                  hash={`services-${group.key}`}
                >
                  {ar ? group.ar : group.en}
                </Link>
              ))}
            </div>
          </nav>

          <div className="col-span-2 md:col-span-3">
            <p className={headingClass}>{ar ? "تواصل" : "Contact"}</p>
            <div className="grid grid-cols-3 gap-2 md:grid-cols-1 md:gap-1">
              {contact.whatsapp ? (
                <a
                  className={contactClass}
                  href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", { location: "footer" })}
                >
                  <WhatsAppIcon className="size-[1.125rem] shrink-0 text-primary md:size-5" />
                  <span className="font-semibold text-foreground">
                    {ar ? "واتساب" : "WhatsApp"}
                  </span>
                  <bdi dir="ltr" className="hidden text-muted-foreground xl:inline">
                    {contact.phone_display}
                  </bdi>
                </a>
              ) : null}
              {contact.email ? (
                <a className={contactClass} href={`mailto:${contact.email}`}>
                  <Mail aria-hidden className="size-[1.125rem] shrink-0 text-primary md:size-5" />
                  <span className="font-semibold text-foreground">{ar ? "البريد" : "Email"}</span>
                  <bdi dir="ltr" className="hidden text-muted-foreground xl:inline">
                    {contact.email}
                  </bdi>
                </a>
              ) : null}
              {contact.instagram_url ? (
                <a
                  className={contactClass}
                  href={contact.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Instagram
                    aria-hidden
                    className="size-[1.125rem] shrink-0 text-primary md:size-5"
                  />
                  <span className="font-semibold text-foreground">
                    {ar ? "إنستجرام" : "Instagram"}
                  </span>
                  <bdi dir="ltr" className="hidden text-muted-foreground xl:inline">
                    {contact.instagram_handle}
                  </bdi>
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-x-10 gap-y-0.5 border-y border-border py-2.5 lg:mt-6 lg:grid-cols-[1.55fr_1fr]">
          <nav
            aria-label={ar ? "القطاعات" : "Sectors"}
            className="flex flex-wrap items-center gap-x-3"
          >
            <span className="me-2 text-[0.8125rem] font-bold text-orange-soft">
              {ar ? "القطاعات" : "Sectors"}
            </span>
            {shell.sectors?.map((sector) => (
              <span key={sector.slug} className="inline-flex items-center">
                <Link
                  className={stripLinkClass}
                  to="/$lang/work/$sector"
                  params={{ lang, sector: sector.slug }}
                >
                  <bdi>{localized(sector, "name", lang)}</bdi>
                </Link>
              </span>
            ))}
          </nav>
          <nav
            aria-label={ar ? "الأسواق" : "Markets"}
            className="flex flex-wrap items-center gap-x-3"
          >
            <span className="me-2 text-[0.8125rem] font-bold text-orange-soft">
              {ar ? "الأسواق" : "Markets"}
            </span>
            {MARKETS.map((market) => (
              <span key={market.slug} className="inline-flex items-center">
                <Link
                  className={stripLinkClass}
                  to="/$lang/markets/$market"
                  params={{ lang, market: market.slug }}
                >
                  {ar ? market.ar : market.en}
                </Link>
              </span>
            ))}
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2.5 text-[0.8125rem] text-muted-foreground">
          <span dir="ltr" className="inline-flex min-h-8 items-center gap-1.5">
            <span aria-hidden>©</span>
            <bdi>{new Date().getFullYear()}</bdi>
            <bdi>Trio Vibe</bdi>
          </span>
          <nav aria-label={ar ? "قانوني" : "Legal"} className="flex items-center gap-5">
            <Link className={stripLinkClass} to="/$lang/privacy" params={{ lang }}>
              {ar ? "سياسة الخصوصية" : "Privacy policy"}
            </Link>
            <Link className={stripLinkClass} to="/$lang/terms" params={{ lang }}>
              {ar ? "الشروط والأحكام" : "Terms"}
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
