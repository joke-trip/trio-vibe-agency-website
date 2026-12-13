import { MessageCircle, Mail, Phone } from "lucide-react";
import type { ContactSettings, Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { trackEvent } from "@/lib/analytics";
import { ContactForm } from "./contact-form";
import type { ContactPrefill } from "@/lib/contact-prefill";
import { BrandCharacter } from "@/components/ui/brand-character";

// Contact reads channels and settings; submissions go to the private inbox.
export function Contact({ section, contact, capabilities, founders = [], lang, initial }: { section: Tables<"sections">; contact: ContactSettings; capabilities: Tables<"capabilities">[]; founders?: Tables<"founders">[]; lang: Lang; initial?: ContactPrefill | undefined }) {
  const ar = lang === "ar";
  const whatsapp = `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`;
  return <SectionShell level={1} id="contact" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)} className="border-t border-border"><div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)] lg:gap-12"><div className="grid min-w-0 content-start gap-4"><a href={whatsapp} target="_blank" rel="noreferrer" onClick={() => trackEvent("whatsapp_click")} className="group flex items-center gap-4 rounded-xl border border-border p-5 hover:border-primary"><MessageCircle className="text-primary" /><div><p className="text-sm font-semibold">WhatsApp</p><p dir="ltr" className="mt-1 text-base text-muted-foreground">{contact.phone_display}</p></div></a><a href={`tel:${contact.phone}`} className="flex items-center gap-4 rounded-xl border border-border p-5 hover:border-primary"><Phone className="text-primary" /><span dir="ltr" className="text-sm">{contact.phone_display}</span></a><a href={`mailto:${contact.email}`} className="flex items-center gap-4 rounded-xl border border-border p-5 hover:border-primary"><Mail className="text-primary" /><span dir="ltr" className="min-w-0 break-all text-sm">{contact.email}</span></a>{founders.length ? <div className="rounded-xl border border-primary/25 bg-card/60 p-5">
        <p className="eyebrow">{ar ? "تتعامل مع المؤسسين مباشرة" : "You work with the founders"}</p>
        <ul className="mt-4 grid gap-3">
          {founders.map((founder) => <li key={founder.id} className="flex items-baseline justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
            <span className="font-display text-lg font-bold">{localized(founder, "name", lang)}</span>
            <span className="text-sm font-semibold text-primary">{localized(founder, "bio", lang) || localized(founder, "role", lang)}</span>
          </li>)}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          {(ar ? ["الهوية البصرية", "المحتوى", "إعلانات الأداء"] : ["Brand identity", "Content", "Performance advertising"]).map((item) => <span key={item} className="rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground">{item}</span>)}
        </div>
        <p className="mt-4 text-base leading-7 text-muted-foreground">{ar ? "ثلاثة متخصصين في الهوية والمحتوى والأداء، وفريق واحد مسؤول عن نتيجتك من أول مكالمة." : "Three specialists across identity, content and performance — one team accountable for your result from the first call."}</p>
      </div> : null}<BrandCharacter src="/brand-characters/newspaper-man.svg" tag={ar ? "نقرأ السوق قبل ما نتكلم" : "We read the market first"} className="mx-auto w-52 sm:w-64" /></div><ContactForm lang={lang} capabilities={capabilities} initial={initial} /></div></SectionShell>;
}
