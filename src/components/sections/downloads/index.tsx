import { Download } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { trackEvent } from "@/lib/analytics";
import { Reveal } from "@/components/ui/reveal";

// Downloads mirrors the reference's final capability card and pill actions.
export function Downloads({ section, documents, urls, lang }: { section: Tables<"sections">; documents: Tables<"documents">[]; urls: Record<string, string>; lang: Lang }) {
  const ordered = [...documents].sort((a) => a.language === lang ? -1 : 1);
  return <Reveal className="mt-10 rounded-2xl border border-primary/30 bg-gradient-to-br from-card to-background p-5 sm:mt-14 sm:p-7 md:p-10">
    <p className="eyebrow">{localized(section, "eyebrow", lang)}</p><h3 className="mt-3 font-display text-3xl sm:text-4xl md:text-5xl">{localized(section, "headline", lang)}</h3><p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">{localized(section, "sub", lang)}</p>
    <div className="mt-6 grid items-stretch gap-4 sm:mt-8 md:grid-cols-2">{ordered.map((doc) => <div key={doc.id} className={`flex h-full flex-col rounded-xl border p-5 ${doc.language === lang ? "border-primary bg-primary/5" : "border-border"}`}><p className="text-sm font-semibold">{localized(doc, "title", lang)}</p><p className="mt-2 text-xs text-muted-foreground">{doc.language === "ar" ? "العربية" : "English"} · PDF · <span className="bidi-num">{doc.page_count}</span> {lang === "en" ? "pages" : "صفحة"}</p>{localized(doc, "description", lang) ? <p className="mt-3 text-sm leading-6 text-muted-foreground">{localized(doc, "description", lang)}</p> : null}<div className="mt-auto pt-5"><a href={urls[doc.language]} target="_blank" rel="noreferrer" download={`trio-vibe-content-plan-${doc.language}.pdf`} onClick={() => trackEvent("pdf_download", { language: doc.language })} className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold transition-transform hover:-translate-y-0.5 ${doc.language === lang ? "bg-primary text-primary-foreground" : "border border-border"}`}><Download className="size-4" />{lang === "en" ? "Download PDF" : "تحميل PDF"}</a></div></div>)}</div>
  </Reveal>;
}
