import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { Downloads } from "@/components/sections/downloads";
import { ServiceIndex } from "@/components/sections/service-index";
import { BrandBook } from "@/components/sections/brand-book";

// Home services: three groups only (identity / content / growth), each card
// listing its real capabilities and linking to the service pages. The full
// 12 capabilities keep their own pages; the content-plan PDF card stays here.
export function Capabilities({ section, downloadSection, capabilities, services, documents, documentUrls, lang }: { section: Tables<"sections">; downloadSection: Tables<"sections">; capabilities: Tables<"capabilities">[]; services: Tables<"services">[]; documents: Tables<"documents">[]; documentUrls: Record<string, string>; lang: Lang }) {
  void capabilities;
  const sub = lang === "en"
    ? `42 services across strategy, brand, content and websites & apps.`
    : `42 خدمة في الاستراتيجية والعلامة والمحتوى والمواقع والتطبيقات.`;
  return <SectionShell id="capabilities" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={sub}>
    <ServiceIndex capabilities={capabilities} services={services} lang={lang} variant="compact" />
    <BrandBook lang={lang} />
    <Downloads section={downloadSection} documents={documents} urls={documentUrls} lang={lang} />
  </SectionShell>;
}
