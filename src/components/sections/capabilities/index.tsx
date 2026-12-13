import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { Downloads } from "@/components/sections/downloads";

// Capabilities and documents are database-driven; the download card stays in this section.
export function Capabilities({ section, downloadSection, capabilities, services, documents, documentUrls, lang }: { section: Tables<"sections">; downloadSection: Tables<"sections">; capabilities: Tables<"capabilities">[]; services: Tables<"services">[]; documents: Tables<"documents">[]; documentUrls: Record<string, string>; lang: Lang }) {
  const [discipline, setDiscipline] = useState("Brand");
  const [open, setOpen] = useState(0);
  const disciplines = ["Brand", "Content", "Performance"];
  const names = lang === "en" ? disciplines : ["البراند", "المحتوى", "الأداء"];
  const filtered = capabilities.filter((item) => item.discipline === discipline);
  const intro = localized(services.find((item) => item.discipline === discipline) ?? {}, "intro", lang);
  return <SectionShell id="capabilities" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)}>
    <div className="grid gap-6 sm:gap-8 lg:grid-cols-[0.35fr_0.65fr]">
      <div className="filter-scroll no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:flex-col lg:overflow-visible">{disciplines.map((item, index) => <a key={item} href={`/${lang}/services/${item.toLowerCase()}`} onMouseEnter={() => { setDiscipline(item); setOpen(0); }} onFocus={() => setDiscipline(item)} className={`shrink-0 whitespace-nowrap rounded-xl border p-3.5 text-sm sm:p-4 lg:shrink lg:whitespace-normal transition-colors ${discipline === item ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>0{index + 1} / {names[index]}</a>)}</div>
      <div><p className="mb-5 max-w-xl text-base leading-8 text-muted-foreground">{intro}</p><div className="border-t border-border">{filtered.map((item, index) => <div key={item.id} className="border-b border-border"><button onClick={() => setOpen(open === index ? -1 : index)} className="flex w-full items-center gap-4 py-5 text-start sm:gap-5 sm:py-6" aria-expanded={open === index}><span className="text-xs text-primary">0{index + 1}</span><span className="flex-1 font-display text-2xl sm:text-3xl">{localized(item, "title", lang)}</span><span className="text-primary">{open === index ? "−" : "+"}</span></button><AnimatePresence initial={false}>{open === index ? <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><p className="max-w-xl pb-5 ps-9 sm:pb-6 sm:ps-10 text-base leading-8 text-muted-foreground">{localized(item, "description", lang)}</p></motion.div> : null}</AnimatePresence></div>)}</div></div>
    </div>
    <Downloads section={downloadSection} documents={documents} urls={documentUrls} lang={lang} />
  </SectionShell>;
}
