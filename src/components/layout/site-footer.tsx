import type { ShellContent } from "@/lib/content.types";
import { LOGO_DATA_URI } from "@/lib/logo-data";
import { trackEvent } from "@/lib/analytics";

const linkClass = "flex min-h-11 items-center transition-colors hover:text-primary";

export function SiteFooter({ shell }: { shell: ShellContent }) {
  const { lang, contact } = shell;
  const ar = lang === "ar";
  const markets = ar ? contact.markets_ar : contact.markets_en;
  return (
    <footer className="border-t border-border py-6 sm:py-12">
      <div className="container-site grid grid-cols-2 gap-4 sm:gap-10 lg:grid-cols-[1.4fr_0.7fr_0.9fr_0.8fr_0.9fr]">
        <div className="col-span-2 sm:col-span-1">
          <img src={shell.logoUrl || LOGO_DATA_URI} onError={(e) => { if (e.currentTarget.src !== LOGO_DATA_URI) e.currentTarget.src = LOGO_DATA_URI; }} alt="Trio Vibe" className="w-44" width="987" height="293" loading="lazy" />
          <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">{ar ? "هوية ومحتوى وحملات، بفريق واحد." : "Identity, content and campaigns. One team."}</p>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-1.5 text-xs text-primary">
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
          <div className="grid gap-1 text-sm text-muted-foreground">
            <a className={linkClass} href={`/${lang}`}>{ar ? "الرئيسية" : "Home"}</a>
            <a className={linkClass} href={`/${lang}/work`}>{ar ? "معرض الأعمال" : "Portfolio"}</a>
            <a className={linkClass} href={`/${lang}/services`}>{ar ? "الخدمات" : "Services"}</a>
            <a className={linkClass} href={`/${lang}/about`}>{ar ? "من نحن" : "About us"}</a>
            <a className={linkClass} href={`/${lang}/pricing`}>{ar ? "الأسعار" : "Pricing"}</a>
            <a className={linkClass} href={`/${lang}/insights`}>{ar ? "المقالات" : "Articles"}</a>
            <a className={linkClass} href={`/${lang}/contact`}>{ar ? "تواصل" : "Contact"}</a>
          </div>
        </nav>
        <nav aria-label={ar ? "القطاعات" : "Sectors"}>
          <p className="eyebrow mb-4">{ar ? "القطاعات" : "Sectors"}</p>
          <div className="grid gap-1 text-sm text-muted-foreground">
            {shell.sectors?.map((sector) => <a key={sector.slug} className={linkClass} href={`/${lang}/work/${sector.slug}`}><bdi>{ar ? sector.name_ar : sector.name_en}</bdi></a>)}
          </div>
        </nav>
        <nav aria-label={ar ? "الأسواق" : "Markets"}>
          <p className="eyebrow mb-4">{ar ? "الأسواق" : "Markets"}</p>
          <div className="grid gap-1 text-sm text-muted-foreground">
            <a className={linkClass} href={`/${lang}/markets/egypt`}>{ar ? "وكالة تسويق في مصر" : "Marketing agency in Egypt"}</a>
            <a className={linkClass} href={`/${lang}/markets/saudi-arabia`}>{ar ? "وكالة تسويق في السعودية" : "Marketing agency in Saudi Arabia"}</a>
            <a className={linkClass} href={`/${lang}/markets/uae`}>{ar ? "وكالة هوية وتسويق في الإمارات" : "Branding agency for UAE brands"}</a>
          </div>
        </nav>
        <div>
          <p className="eyebrow mb-4">{ar ? "تواصل" : "Contact"}</p>
          <div className="grid gap-1 text-sm text-muted-foreground">
            {contact.email ? <a className={linkClass} href={`mailto:${contact.email}`} dir="ltr"><bdi>{contact.email}</bdi></a> : null}
            {contact.whatsapp ? <a className={linkClass} href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("whatsapp_click", { location: "footer" })} dir="ltr"><bdi>{contact.phone_display}</bdi></a> : null}
            {contact.instagram_url ? <a className={linkClass} href={contact.instagram_url} target="_blank" rel="noopener noreferrer" dir="ltr"><bdi>{contact.instagram_handle}</bdi></a> : null}
          </div>
          <p className="eyebrow mb-4 mt-8">{ar ? "قانوني" : "Legal"}</p>
          <div className="grid gap-1 text-sm text-muted-foreground">
            <a className={linkClass} href={`/${lang}/privacy`}>{ar ? "سياسة الخصوصية" : "Privacy policy"}</a>
            <a className={linkClass} href={`/${lang}/terms`}>{ar ? "الشروط والأحكام" : "Terms"}</a>
          </div>
        </div>
      </div>
      <div className="container-site mt-8 flex sm:mt-12 flex-wrap justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground">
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
