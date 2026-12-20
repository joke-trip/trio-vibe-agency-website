import { ArrowUpRight, MessageCircle, Mail, Phone } from "lucide-react";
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
      {/* Get-in-touch qualification, in one line: what the form asks and
          what happens next. The form itself stays first on mobile. */}
      <ol
        aria-label={ar ? "خطوات التواصل" : "How getting in touch works"}
        className="mb-6 flex flex-wrap gap-2.5 sm:mb-8"
      >
        {(ar
          ? ["01 · اختار الخدمة", "02 · حدّد نطاق الميزانية", "03 · نرد خلال يوم عمل واحد"]
          : ["01 · Pick a service", "02 · Set a budget band", "03 · Reply within one business day"]
        ).map((step) => (
          <li
            key={step}
            className="inline-flex min-h-11 items-center rounded-full border border-primary/35 px-4 py-2 text-sm font-bold text-foreground"
          >
            <bdi>{step}</bdi>
          </li>
        ))}
        <li className="inline-flex min-h-11 items-center px-2 py-2 text-sm font-semibold text-muted-foreground">
          {ar
            ? "أو كلمنا واتساب مباشرة من البطاقة اللي تحت."
            : "Or message us on WhatsApp directly, below."}
        </li>
      </ol>
      <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)] lg:gap-10">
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
            className="group panel-surface-soft flex items-center gap-4 border-primary/50 p-5 transition-colors hover:border-primary sm:p-6"
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
              <MessageCircle aria-hidden className="size-7" />
            </span>
            <div className="min-w-0">
              <p className="type-card-title">{ar ? "كلمنا واتساب" : "Message us on WhatsApp"}</p>
              <p className="mt-1 text-sm font-semibold text-muted-foreground">
                {ar ? "بديل مباشر عن النموذج" : "The direct alternative to the form"}
              </p>
              <p className="mt-1 text-base font-bold text-primary">
                <bdi dir="ltr">{contact.phone_display}</bdi>
              </p>
            </div>
            <ArrowUpRight
              aria-hidden
              className="ms-auto size-6 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none rtl:-scale-x-100"
            />
          </a>
          <a
            href={`tel:${contact.phone}`}
            className="flex min-h-14 items-center gap-4 card-surface p-5 transition-colors hover:border-primary"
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
            className="flex min-h-14 items-center gap-4 card-surface p-5 transition-colors hover:border-primary"
          >
            <Mail className="text-primary" />
            <div className="min-w-0">
              <p className="text-sm font-semibold">{ar ? "ابعت إيميل" : "Email us"}</p>
              <p className="mt-1 break-all text-base text-muted-foreground">
                <bdi dir="ltr">{contact.email}</bdi>
              </p>
            </div>
          </a>
          <div className="flex items-center justify-between gap-4 card-surface p-5">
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
          <div className="card-surface p-5 sm:p-6">
            <p className="tag-outline min-h-9 px-4">{ar ? "من نحن" : "About us"}</p>
            <p className="type-title mt-4">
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
