import { ArrowUpRight, Instagram, Mail } from "lucide-react";
import { localized, type ShellContent } from "@/lib/content.types";
import { LOGO_DATA_URI } from "@/lib/logo-data";
import { trackEvent } from "@/lib/analytics";
import { RouteLink as Link } from "@/components/ui/internal-link";
import { WhatsAppIcon } from "@/components/ui/brand-select";
import { SocialLinks } from "@/components/ui/social-links";

// Buzzing-style sign-off in Trio black/orange: an oversized CTA block
// first (big display line, the reply-within-one-business-day promise
// already claimed on the contact/about pages, start + WhatsApp pills),
// then balanced navigation/services/contact columns, sectors and
// markets compressed into one inline SEO strip, legal in the bottom
// bar. Footer is static by design (no reveal/ambient motion); solid
// brand black, no invented address/hours/team.
const linkClass =
  "flex min-h-10 items-center text-[1.05rem] font-medium text-muted-foreground transition-colors duration-200 hover:text-primary";
const headingClass = "eyebrow mb-3 lg:mb-4";
const stripLinkClass =
  "inline-flex min-h-8 items-center text-sm leading-5 text-muted-foreground transition-colors duration-200 hover:text-primary";
const contactClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-primary/45 bg-white/[0.04] px-3 text-sm transition-colors duration-200 hover:border-primary/85 hover:text-primary sm:text-base md:min-h-11 md:justify-start md:rounded-none md:border-0 md:bg-transparent md:px-0";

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
    <footer className="relative overflow-hidden border-t-2 border-primary/40 bg-[#050403]">
      <div className="container-site pt-12 sm:pt-14 lg:pt-16">
        {/* Oversized footer CTA: the last, biggest ask on the page. */}
        <div className="border-b border-border pb-10 sm:pb-12 lg:pb-14">
          <p className="eyebrow mb-4">{ar ? "العصابة" : "The Family"}</p>
          <h2 className="max-w-4xl font-display text-[clamp(2.6rem,7.5vw,5.5rem)] font-extrabold leading-[1.08] text-foreground">
            {ar ? "جاهز تبدأ مشروعك؟" : "Ready to start your project?"}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            {ar
              ? "هنرد خلال يوم عمل واحد، ومفيش التزام قبل نطاق مكتوب."
              : "We reply within one business day. No commitment before a written scope."}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              to="/$lang/contact"
              params={{ lang }}
              className="btn-primary inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full px-8"
            >
              <span className="text-base font-bold sm:text-lg">
                {ar ? "ابدأ مشروعك" : "Start a project"}
              </span>
              <ArrowUpRight aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
            </Link>
            {contact.whatsapp ? (
              <a
                href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("whatsapp_click", { location: "footer_cta" })}
                className="btn-secondary inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full px-8"
              >
                <WhatsAppIcon className="size-5 shrink-0 text-primary" />
                <span className="text-base font-bold sm:text-lg">{ar ? "واتساب" : "WhatsApp"}</span>
                {contact.phone_display ? (
                  <bdi dir="ltr" className="hidden text-muted-foreground sm:inline">
                    {contact.phone_display}
                  </bdi>
                ) : null}
              </a>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-5 gap-y-8 pt-10 md:grid-cols-12 md:gap-x-8 lg:gap-y-0 lg:pt-12">
          <div className="col-span-2 grid grid-cols-[auto_auto] items-center justify-between gap-x-4 gap-y-4 md:col-span-4 md:h-full md:grid-cols-1 md:grid-rows-[auto_auto_1fr] md:justify-items-start">
            <Link
              to="/$lang"
              params={{ lang }}
              aria-label={ar ? "Trio Vibe — الرئيسية" : "Trio Vibe — Home"}
              className="inline-flex min-h-11 items-center"
            >
              <img
                src={LOGO_DATA_URI}
                alt="Trio Vibe"
                className="h-auto w-32 object-contain sm:w-40"
                width="3328"
                height="891"
                loading="lazy"
              />
            </Link>
            <div className="md:order-3 md:self-end">
              <SocialLinks contact={contact} lang={lang} location="footer" />
            </div>
            <p className="col-span-2 max-w-sm text-base leading-7 text-muted-foreground md:order-2 md:col-span-1">
              {ar
                ? "هوية ومحتوى وحملات، بفريق واحد."
                : "Identity, content and campaigns. One team."}
            </p>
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
            <div className="grid grid-cols-3 gap-2 md:grid-cols-1 md:gap-1.5">
              {contact.whatsapp ? (
                <a
                  className={contactClass}
                  href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", { location: "footer" })}
                >
                  <WhatsAppIcon className="size-5 shrink-0 text-primary" />
                  <span className="font-semibold text-foreground">
                    {ar ? "واتساب" : "WhatsApp"}
                  </span>
                  <bdi dir="ltr" className="hidden text-muted-foreground lg:inline">
                    {contact.phone_display}
                  </bdi>
                </a>
              ) : null}
              {contact.email ? (
                <a className={contactClass} href={`mailto:${contact.email}`}>
                  <Mail aria-hidden className="size-5 shrink-0 text-primary" />
                  <span className="font-semibold text-foreground">{ar ? "البريد" : "Email"}</span>
                  <bdi dir="ltr" className="hidden text-muted-foreground lg:inline">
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
                  <Instagram aria-hidden className="size-5 shrink-0 text-primary" />
                  <span className="font-semibold text-foreground">
                    {ar ? "إنستجرام" : "Instagram"}
                  </span>
                  <bdi dir="ltr" className="hidden text-muted-foreground lg:inline">
                    {contact.instagram_handle}
                  </bdi>
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-x-10 gap-y-2 border-y border-border py-4 lg:mt-10 lg:grid-cols-[1.55fr_1fr]">
          <nav
            aria-label={ar ? "القطاعات" : "Sectors"}
            className="flex flex-wrap items-center gap-x-4"
          >
            <span className="me-2 text-sm font-bold text-orange-soft">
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
            className="flex flex-wrap items-center gap-x-4"
          >
            <span className="me-2 text-sm font-bold text-orange-soft">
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

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3.5 text-sm text-muted-foreground">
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
