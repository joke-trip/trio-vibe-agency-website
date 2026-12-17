import { localized, type ShellContent } from "@/lib/content.types";
import { LOGO_DATA_URI } from "@/lib/logo-data";
import { trackEvent } from "@/lib/analytics";
import { RouteLink as Link } from "@/components/ui/internal-link";

const linkClass =
  "flex min-h-11 min-w-11 items-center transition-colors duration-200 hover:text-primary";

export function SiteFooter({ shell }: { shell: ShellContent }) {
  const { lang, contact } = shell;
  const ar = lang === "ar";
  const markets = ar ? contact.markets_ar : contact.markets_en;
  return (
    <footer className="border-t border-border py-6 sm:py-12">
      <div className="container-site grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-10 lg:grid-cols-[1.4fr_0.7fr_0.9fr_0.8fr_0.9fr]">
        <div className="col-span-2 sm:col-span-1">
          <img
            src={LOGO_DATA_URI}
            alt="Trio Vibe"
            className="h-auto w-44 object-contain"
            width="3328"
            height="891"
            loading="lazy"
          />
          <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
            {ar ? "هوية ومحتوى وحملات، بفريق واحد." : "Identity, content and campaigns. One team."}
          </p>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-1.5 text-sm text-[oklch(81.2%_0.135_62)]">
            {markets.map((market, index) => (
              <span key={market} className="inline-flex items-baseline gap-x-1.5">
                {index > 0 ? <span aria-hidden>·</span> : null}
                <bdi>{market}</bdi>
              </span>
            ))}
          </p>
        </div>
        <nav aria-label={ar ? "استكشف" : "Explore"}>
          <p className="eyebrow mb-4">{ar ? "استكشف" : "Explore"}</p>
          <div className="grid gap-2 text-sm text-muted-foreground">
            <Link className={linkClass} to="/$lang" params={{ lang }}>
              {ar ? "الرئيسية" : "Home"}
            </Link>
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
            <Link className={linkClass} to="/$lang/contact" params={{ lang }}>
              {ar ? "تواصل" : "Contact"}
            </Link>
          </div>
        </nav>
        <nav aria-label={ar ? "القطاعات" : "Sectors"}>
          <p className="eyebrow mb-4">{ar ? "القطاعات" : "Sectors"}</p>
          <div className="grid gap-2 text-sm text-muted-foreground">
            {shell.sectors?.map((sector) => (
              <Link
                key={sector.slug}
                className={linkClass}
                to="/$lang/work/$sector"
                params={{ lang, sector: sector.slug }}
              >
                <bdi>{localized(sector, "name", lang)}</bdi>
              </Link>
            ))}
          </div>
        </nav>
        <nav aria-label={ar ? "الأسواق" : "Markets"} className="col-span-2 sm:col-span-1">
          <p className="eyebrow mb-4">{ar ? "الأسواق" : "Markets"}</p>
          <div className="grid gap-2 text-sm text-muted-foreground">
            <Link
              className={linkClass}
              to="/$lang/markets/$market"
              params={{ lang, market: "egypt" }}
            >
              {ar ? "وكالة تسويق في مصر" : "Marketing agency in Egypt"}
            </Link>
            <Link
              className={linkClass}
              to="/$lang/markets/$market"
              params={{ lang, market: "saudi-arabia" }}
            >
              {ar ? "وكالة تسويق في السعودية" : "Marketing agency in Saudi Arabia"}
            </Link>
            <Link
              className={linkClass}
              to="/$lang/markets/$market"
              params={{ lang, market: "uae" }}
            >
              {ar ? "وكالة تسويق في الإمارات" : "Marketing agency in the UAE"}
            </Link>
          </div>
        </nav>
        <div className="col-span-2 grid grid-cols-2 gap-x-4 sm:col-span-1 sm:block">
          <div>
            <p className="eyebrow mb-4">{ar ? "تواصل" : "Contact"}</p>
            <div className="grid gap-2 text-sm text-muted-foreground">
              {contact.email ? (
                <a className={linkClass} href={`mailto:${contact.email}`}>
                  <bdi dir="ltr">{contact.email}</bdi>
                </a>
              ) : null}
              {contact.whatsapp ? (
                <a
                  className={linkClass}
                  href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", { location: "footer" })}
                >
                  <bdi dir="ltr">{contact.phone_display}</bdi>
                </a>
              ) : null}
              {contact.instagram_url ? (
                <a
                  className={linkClass}
                  href={contact.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <bdi dir="ltr">{contact.instagram_handle}</bdi>
                </a>
              ) : null}
            </div>
          </div>
          <div>
            <p className="eyebrow mb-4 sm:mt-8">{ar ? "قانوني" : "Legal"}</p>
            <div className="grid gap-2 text-sm text-muted-foreground">
              <Link className={linkClass} to="/$lang/privacy" params={{ lang }}>
                {ar ? "سياسة الخصوصية" : "Privacy policy"}
              </Link>
              <Link className={linkClass} to="/$lang/terms" params={{ lang }}>
                {ar ? "الشروط والأحكام" : "Terms"}
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="container-site mt-8 flex sm:mt-12 flex-wrap justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground">
        <span dir="ltr" className="inline-flex items-baseline gap-1.5">
          <span aria-hidden>©</span>
          <bdi>{new Date().getFullYear()}</bdi>
          <bdi>Trio Vibe</bdi>
        </span>
        <span>{ar ? shell.brand.tagline_ar : shell.brand.tagline_en}</span>
      </div>
    </footer>
  );
}
