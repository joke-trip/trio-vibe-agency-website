import { WhatsAppIcon } from "@/components/ui/brand-select";

export function WhatsAppFloat({ phone, lang }: { phone: string; lang: "en" | "ar" }) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  return (
    <a
      className="whatsapp-float flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-[0_16px_36px_-14px_oklch(72.3%_0.181_48.5/0.8)] transition-transform hover:-translate-y-0.5"
      href={`https://wa.me/${digits}`}
      target="_blank"
      rel="noreferrer"
      aria-label={lang === "ar" ? "تواصل عبر واتساب" : "Chat on WhatsApp"}
    >
      <WhatsAppIcon className="size-5" />
      {lang === "ar" ? "واتساب" : "WhatsApp"}
    </a>
  );
}
