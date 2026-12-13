import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { Stagger, StaggerItem } from "@/components/ui/reveal";
import { Downloads } from "@/components/sections/downloads";
import { BrandCharacter } from "@/components/ui/brand-character";

const SERVICE_SLUG: Record<string, string> = {
  "Logo Design": "logo-design", "Brand Identity": "brand-identity", "Branding Strategy": "branding-strategy",
  "Social Media Design": "social-media-design", "Social Media Management": "social-media-management",
  "Content Creation": "content-creation", "Video Editing": "video-editing", "Reels / Short-form": "reels-short-form",
  "Paid Advertising": "paid-advertising", "Media Buying": "media-buying",
  "Creative Strategy": "creative-strategy", "Marketing Strategy": "marketing-strategy",
};

// Home services: three groups only (identity / content / growth), each card
// listing its real capabilities and linking to the service pages. The full
// 12 capabilities keep their own pages; the content-plan PDF card stays here.
export function Capabilities({ section, downloadSection, capabilities, services, documents, documentUrls, lang }: { section: Tables<"sections">; downloadSection: Tables<"sections">; capabilities: Tables<"capabilities">[]; services: Tables<"services">[]; documents: Tables<"documents">[]; documentUrls: Record<string, string>; lang: Lang }) {
  const groups = [
    { discipline: "Brand", slug: "brand", name: lang === "en" ? "Identity" : "هوية", character: "/brand-characters/fingerprint-mug.svg", tag: lang === "en" ? "Evidence #1" : "دليل ١" },
    { discipline: "Content", slug: "content", name: lang === "en" ? "Content" : "محتوى", character: "/brand-characters/briefcase-offer.svg", tag: lang === "en" ? "The offer" : "العرض" },
    { discipline: "Performance", slug: "performance", name: lang === "en" ? "Growth" : "نمو", character: "/brand-characters/burning-money.svg", tag: lang === "en" ? "No burned budget" : "لا ميزانية محروقة" },
  ];
  const total = capabilities.length;
  const sub = lang === "en"
    ? `${total} capabilities across 3 groups — identity, content and growth, handled together so they never drift apart.`
    : `${total} قدرة عبر 3 مجموعات — الهوية والمحتوى والنمو، تُدار معًا حتى لا تنفصل عن بعضها.`;
  return <SectionShell id="capabilities" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={sub}>
    <Stagger className="grid gap-3 sm:gap-6 lg:grid-cols-3">
      {groups.map((group, index) => {
        const items = capabilities.filter((item) => item.discipline === group.discipline);
        if (!items.length) return null;
        const intro = localized(services.find((item) => item.discipline === group.discipline) ?? {}, "intro", lang);
        return <StaggerItem key={group.discipline} className="spotlight flex flex-col rounded-2xl border border-border bg-card p-4 sm:p-8">
          <div className="flex items-start justify-between gap-3"><span className="bidi-num text-xs font-semibold text-primary">0{index + 1}</span><BrandCharacter src={group.character} tag={group.tag} className="w-24 shrink-0 sm:w-28" /></div>
          <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold">{group.name}</h3>
          {intro ? <p className="mt-2 hidden text-base sm:block leading-7 sm:line-clamp-none sm:leading-8 text-muted-foreground">{intro}</p> : null}
          <ul className="mt-4 grid gap-1.5 border-t border-border pt-4 sm:mt-5 sm:gap-2.5 sm:pt-5">
            {items.map((item) => <li key={item.id}><a href={`/${lang}/services/${SERVICE_SLUG[item.title_en] ?? group.slug}`} className="group flex min-h-11 items-center gap-2.5 rounded-lg px-1 text-base transition-colors hover:text-primary"><i aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary" /><span className="flex-1">{localized(item, "title", lang)}</span><ArrowUpRight className="size-4 shrink-0 text-primary opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100" /></a></li>)}
          </ul>
          <a href={`/${lang}/services/${group.slug}`} className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-6 text-sm font-semibold text-primary">
            {lang === "en" ? "Explore the service" : "استكشف الخدمة"}<ArrowUpRight className="size-4 rtl:-scale-x-100" />
          </a>
        </StaggerItem>;
      })}
    </Stagger>
    <Downloads section={downloadSection} documents={documents} urls={documentUrls} lang={lang} />
  </SectionShell>;
}
