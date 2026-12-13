import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { MediaImage } from "@/components/ui/media-image";
import { caseProfiles, portfolioSectors, portfolioServices, serviceLabels } from "@/lib/portfolio-content";

// Portfolio index: concise case cards (client, sector, service, what we
// did, result with context) that open the full case. Filters by sector
// and by service so a visitor can self-select work like theirs.
export function PortfolioCases({ cases, caseCovers, media, lang }: { cases: Tables<"cases">[]; caseCovers: Record<string, Media>; media: Record<string, Media>; lang: Lang }) {
  const ar = lang === "ar";
  const [sector, setSector] = useState("all");
  const [service, setService] = useState("all");
  const shown = useMemo(() => cases.filter((item) => {
    const profile = caseProfiles[item.slug];
    if (!profile) return sector === "all" && service === "all";
    return (sector === "all" || profile.sector === sector) && (service === "all" || profile.services.includes(service));
  }), [cases, sector, service]);
  const chip = (active: boolean) => `min-h-11 shrink-0 snap-start whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors ${active ? "border-primary bg-primary font-semibold text-primary-foreground" : "border-border text-muted-foreground hover:border-primary hover:text-primary"}`;
  const row = "filter-scroll no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0";
  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <p className="mb-2.5 text-xs font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">{ar ? "القطاع" : "Sector"}</p>
          <div className={row} role="group" aria-label={ar ? "فلترة الحالات حسب القطاع" : "Filter cases by sector"}>
            <button type="button" aria-pressed={sector === "all"} onClick={() => setSector("all")} className={chip(sector === "all")}>{ar ? "كل القطاعات" : "All sectors"}</button>
            {portfolioSectors.map((p) => <button key={p.sector} type="button" aria-pressed={sector === p.sector} onClick={() => setSector(p.sector)} className={chip(sector === p.sector)}>{ar ? p.sector_ar : p.sector_en}</button>)}
          </div>
        </div>
        <div>
          <p className="mb-2.5 text-xs font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">{ar ? "الخدمة" : "Service"}</p>
          <div className={row} role="group" aria-label={ar ? "فلترة الحالات حسب الخدمة" : "Filter cases by service"}>
            <button type="button" aria-pressed={service === "all"} onClick={() => setService("all")} className={chip(service === "all")}>{ar ? "كل الخدمات" : "All services"}</button>
            {portfolioServices.map((key) => <button key={key} type="button" aria-pressed={service === key} onClick={() => setService(key)} className={chip(service === key)}>{ar ? serviceLabels[key]!.ar : serviceLabels[key]!.en}</button>)}
          </div>
        </div>
      </div>
      <p className="mt-5 text-sm text-muted-foreground" role="status">
        {ar ? <>عرض <span className="bidi-num font-semibold text-foreground">{shown.length}</span> من <span className="bidi-num">{cases.length}</span> حالات موثقة</> : <>Showing <span className="bidi-num font-semibold text-foreground">{shown.length}</span> of <span className="bidi-num">{cases.length}</span> documented cases</>}
        {sector !== "all" || service !== "all" ? <button type="button" onClick={() => { setSector("all"); setService("all"); }} className="ms-3 inline-flex min-h-11 items-center font-semibold text-primary hover:underline">{ar ? "مسح الفلاتر" : "Clear filters"}</button> : null}
      </p>
      {shown.length ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:gap-6">
          {shown.map((item) => {
            const profile = caseProfiles[item.slug];
            return (
              <a key={item.id} id={`case-${item.slug}`} href={`/${lang}/work/case/${item.slug}`} className="spotlight card-lift group flex scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-border bg-card">
                <div className="relative overflow-hidden border-b border-border">
                  <MediaImage media={caseCovers[item.slug] ?? (item.media_id ? media[item.media_id] : null)} lang={lang} altOverride={ar ? `صورة أرشيف قطاع، ليست كريتيف العميل — ${localized(item, "title", lang)}` : `Sector-archive image, not the client creative — ${localized(item, "title", lang)}`} className="aspect-[16/9]!" sizes="(max-width: 640px) 100vw, 50vw" />
                  <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <span className="absolute bottom-3 start-3 max-w-[88%] rounded-2xl bg-black/70 px-3 py-1.5 font-display text-sm font-bold leading-snug text-primary backdrop-blur sm:text-base" dir="auto"><bdi>{localized(item, "metric", lang)}</bdi></span>
                  <span className="absolute end-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white/95 backdrop-blur">{ar ? "أرشيف قطاع — ليست كريتيف العميل" : "Sector archive — not client creative"}</span>
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-7">
                  {profile ? (
                    <ul className="flex flex-wrap gap-1.5" aria-label={ar ? "القطاع والخدمة" : "Sector and service"}>
                      <li className="rounded-full border border-primary/40 px-2.5 py-1 text-xs font-semibold text-primary">{ar ? profile.sector_ar : profile.sector_en}</li>
                      {profile.services.map((key) => <li key={key} className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">{ar ? serviceLabels[key]!.ar : serviceLabels[key]!.en}</li>)}
                    </ul>
                  ) : <p className="eyebrow">{localized(item, "category", lang)}</p>}
                  <h2 className="mt-3 flex items-start justify-between gap-2 font-display text-2xl font-bold [unicode-bidi:plaintext]">{localized(item, "title", lang)}<ArrowUpRight className="mt-1 size-5 shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" /></h2>
                  {profile ? (
                    <dl className="mt-3 space-y-2.5 text-base leading-7">
                      <div><dt className="inline font-semibold text-foreground">{ar ? "عملنا إيه: " : "What we did: "}</dt><dd className="inline text-muted-foreground">{ar ? profile.did_ar : profile.did_en}</dd></div>
                      <div><dt className="inline font-semibold text-foreground">{ar ? "حققنا إيه: " : "What it achieved: "}</dt><dd className="inline font-medium text-primary">{ar ? profile.achieved_ar : profile.achieved_en}</dd></div>
                    </dl>
                  ) : <p className="mt-3 text-base leading-8 text-muted-foreground [unicode-bidi:plaintext]">{localized(item, "description", lang)}</p>}
                  <p className="mt-auto pt-4 text-sm font-semibold text-primary">{ar ? "افتح الحالة كاملة: التحدي والاستراتيجية والتنفيذ ←" : "Open the full case: challenge, strategy, execution →"}</p>
                </div>
              </a>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-border p-8 text-center">
          <p className="text-muted-foreground">{ar ? "لا توجد حالة موثقة بهذا الجمع بين القطاع والخدمة بعد. جرّب فلترًا واحدًا، أو تصفح أرشيف القطاعات بالأسفل." : "No documented case matches that sector and service together yet. Try one filter, or browse the sector archive below."}</p>
          <button type="button" onClick={() => { setSector("all"); setService("all"); }} className="mt-4 inline-flex min-h-11 items-center rounded-full border border-primary px-5 text-sm font-semibold text-primary">{ar ? "عرض كل الحالات" : "Show all cases"}</button>
        </div>
      )}
    </div>
  );
}
