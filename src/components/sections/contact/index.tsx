import { MessageCircle, Mail, Phone } from "lucide-react";
import type { ContactSettings, Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { trackEvent } from "@/lib/analytics";
import { ContactForm } from "./contact-form";
import type { ContactPrefill } from "@/lib/contact-prefill";
import { BrandCharacter } from "@/components/ui/brand-character";
import { RouteLink as Link } from "@/components/ui/internal-link";
import { SocialLinks } from "@/components/ui/social-links";

// Contact reads channels and settings; submissions go to the private inbox.
export function Contact({
  section,
  contact,
  capabilities,
  lang,
  initial,
}: {
  section: Tables<"sections">;
  contact: ContactSettings;
  capabilities: Tables<"capabilities">[];
  lang: Lang;
  initial?: ContactPrefill | undefined;
}) {
  const ar = lang === "ar";
  const whatsapp = `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`;
  return (
    <SectionShell
      level={1}
      id="contact"
      eyebrow={localized(section, "eyebrow", lang)}
      title={localized(section, "headline", lang)}
      sub={localized(section, "sub", lang)}
      className="border-t border-border"
    >
      <div className="grid min-w-0 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)] lg:gap-10">
        {/* Form first in DOM and on mobile (progress + first field on the first screen); contact cards/about follow. Desktop columns restore sidebar | form. */}
        <div className="order-1 min-w-0 lg:order-none lg:col-start-2 lg:row-start-1">
          <ContactForm lang={lang} capabilities={capabilities} initial={initial} />
        </div>
        <div className="order-2 grid min-w-0 content-start lg:order-none lg:col-start-1 lg:row-start-1 gap-4">
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("whatsapp_click", { location: "contact_page" })}
            className="group flex items-center gap-4 rounded-xl border border-border p-4 hover:border-primary"
          >
            <MessageCircle className="text-primary" />
            <div>
              <p className="text-sm font-semibold">
                {ar ? "كلمنا واتساب" : "Message us on WhatsApp"}
              </p>
              <p className="mt-1 text-base text-muted-foreground">
                <bdi dir="ltr">{contact.phone_display}</bdi>
              </p>
            </div>
          </a>
          <a
            href={`tel:${contact.phone}`}
            className="flex items-center gap-4 rounded-xl border border-border p-4 hover:border-primary"
          >
            <Phone className="text-primary" />
            <div>
              <p className="text-sm font-semibold">{ar ? "اتصل بنا" : "Call us"}</p>
              <p className="mt-1 text-base text-muted-foreground">
                <bdi dir="ltr">{contact.phone_display}</bdi>
              </p>
            </div>
          </a>
          <a
            href={`mailto:${contact.email}`}
            className="flex items-center gap-4 rounded-xl border border-border p-4 hover:border-primary"
          >
            <Mail className="text-primary" />
            <div className="min-w-0">
              <p className="text-sm font-semibold">{ar ? "ابعت إيميل" : "Email us"}</p>
              <p className="mt-1 break-all text-base text-muted-foreground">
                <bdi dir="ltr">{contact.email}</bdi>
              </p>
            </div>
          </a>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border p-4">
            <div>
              <p className="text-sm font-semibold">
                {ar ? "تابعنا على السوشيال ميديا" : "Follow us on social media"}
              </p>
              <p className="mt-1 text-base text-muted-foreground">
                <bdi dir="ltr">{contact.instagram_handle}</bdi>
              </p>
            </div>
            <SocialLinks contact={contact} lang={lang} location="contact_page" />
          </div>
          <div className="row-surface-soft p-4">
            <p className="tag-outline min-h-9 px-4">{ar ? "من نحن" : "About us"}</p>
            <p className="type-card-title mt-4">
              {ar
                ? "كل براند عنده قضية، وإحنا بنحقق فيها."
                : "Every brand has a case. We investigate it."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(ar
                ? ["الهوية البصرية", "المحتوى", "إعلانات الأداء"]
                : ["Brand identity", "Content", "Performance advertising"]
              ).map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground"
                >
                  {item}
                </span>
              ))}
            </div>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              {ar
                ? "هوية ومحتوى وأداء، وفريق واحد مسؤول عن النتيجة قدامك."
                : "Identity, content and performance. One team accountable for the result."}
            </p>
            <Link
              to="/$lang/about"
              params={{ lang }}
              className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary hover:underline"
            >
              {ar ? "تعرّف علينا" : "Meet Trio Vibe"}
            </Link>
          </div>
          <BrandCharacter
            src="https://media.triovibe.agency/site/v2/brand/detective-notes.webp"
            tag={ar ? "نقرأ السوق أولًا" : "We read the market first"}
            tagPlacement="caption"
            sizes="(max-width: 640px) 128px, 176px"
            className="mx-auto w-32 sm:w-44"
          />
        </div>
      </div>
    </SectionShell>
  );
}
