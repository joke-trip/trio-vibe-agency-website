import { MessageCircle, Mail, Phone } from "lucide-react";
import type { ContactSettings, Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { trackEvent } from "@/lib/analytics";
import { ContactForm } from "./contact-form";

// Contact reads channels and settings; submissions go to the private inbox.
export function Contact({ section, contact, capabilities, lang, initialBudget }: { section: Tables<"sections">; contact: ContactSettings; capabilities: Tables<"capabilities">[]; lang: Lang; initialBudget?: string | undefined }) {
  const whatsapp = `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`;
  return <SectionShell id="contact" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)} className="border-t border-border"><div className="grid gap-8 lg:grid-cols-[0.65fr_1.35fr] lg:gap-12"><div className="grid content-start gap-4"><a href={whatsapp} target="_blank" rel="noreferrer" onClick={() => trackEvent("whatsapp_click")} className="group flex items-center gap-4 rounded-xl border border-border p-5 hover:border-primary"><MessageCircle className="text-primary" /><div><p className="text-sm font-semibold">WhatsApp</p><p dir="ltr" className="mt-1 text-base text-muted-foreground">{contact.phone_display}</p></div></a><a href={`tel:${contact.phone}`} className="flex items-center gap-4 rounded-xl border border-border p-5 hover:border-primary"><Phone className="text-primary" /><span dir="ltr" className="text-sm">{contact.phone_display}</span></a><a href={`mailto:${contact.email}`} className="flex items-center gap-4 rounded-xl border border-border p-5 hover:border-primary"><Mail className="text-primary" /><span dir="ltr" className="text-sm">{contact.email}</span></a></div><ContactForm lang={lang} capabilities={capabilities} initialBudget={initialBudget} /></div></SectionShell>;
}
