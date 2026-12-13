import type { ShellContent } from "@/lib/content.types";
import { trackEvent } from "@/lib/analytics";

export function SiteFooter({ shell }: { shell: ShellContent }) {
  const { lang, contact } = shell;
  const markets = (lang === "en" ? contact.markets_en : contact.markets_ar).join(" · ");
  return (
    <footer className="border-t border-border py-12">
      <div className="container-site grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          {shell.logoUrl ? <img src={shell.logoUrl} alt="Trio Vibe" className="w-44" width="987" height="293" loading="lazy" /> : null}
          <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">{lang === "en" ? "Creative & growth agency. Identity, content and campaigns built as one system." : "وكالة إبداع ونمو. الهوية والمحتوى والحملات كنظام واحد."}</p>
          <p className="mt-4 text-xs text-primary">{markets}</p>
        </div>
        <div>
          <p className="eyebrow mb-5">{lang === "en" ? "Explore" : "استكشف"}</p>
          <div className="grid gap-1 text-sm text-muted-foreground [&>a]:flex [&>a]:min-h-10 [&>a]:items-center [&>a]:transition-colors [&>a:hover]:text-primary">
            <a href={`/${lang}`}>{lang === "en" ? "Home" : "الرئيسية"}</a>
            <a href={`/${lang}/work`}>{lang === "en" ? "Work" : "الأعمال"}</a>
            <a href={`/${lang}/services`}>{lang === "en" ? "Services" : "الخدمات"}</a>
            <a href={`/${lang}/pricing`}>{lang === "en" ? "Pricing" : "الأسعار"}</a>
            <a href={`/${lang}/insights`}>{lang === "en" ? "Insights" : "الرؤى"}</a>
            <a href={`/${lang}/contact`}>{lang === "en" ? "Contact" : "تواصل"}</a>
            {shell.sectors?.length ? <span className="eyebrow mt-4">{lang === "en" ? "Sectors" : "القطاعات"}</span> : null}
            {shell.sectors?.map((sector) => <a key={sector.slug} href={`/${lang}/work/${sector.slug}`}>{lang === "ar" ? sector.name_ar : sector.name_en}</a>)}
            <a href={`/${lang}/privacy`}>{lang === "en" ? "Privacy" : "الخصوصية"}</a>
            <a href={`/${lang}/terms`}>{lang === "en" ? "Terms" : "الشروط"}</a>
          </div>
        </div>
        <div>
          <p className="eyebrow mb-5">{lang === "en" ? "Contact" : "تواصل"}</p>
          <div className="grid gap-1 text-sm text-muted-foreground [&>a]:flex [&>a]:min-h-10 [&>a]:items-center [&>a]:transition-colors [&>a:hover]:text-primary">
            {contact.email ? <a href={`mailto:${contact.email}`} dir="ltr">{contact.email}</a> : null}
            {contact.whatsapp ? <a href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" onClick={() => trackEvent("whatsapp_click")} dir="ltr">{contact.phone_display}</a> : null}
            {contact.instagram_url ? <a href={contact.instagram_url} target="_blank" rel="noreferrer" dir="ltr">{contact.instagram_handle}</a> : null}
          </div>
        </div>
      </div>
      <div className="container-site mt-12 flex flex-wrap justify-between gap-3 border-t border-border pt-6 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        <span>© {new Date().getFullYear()} Trio Vibe</span><span>{lang === "en" ? shell.brand.tagline_en : shell.brand.tagline_ar}</span>
      </div>
    </footer>
  );
}
