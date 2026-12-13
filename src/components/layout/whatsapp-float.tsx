import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/ui/brand-select";

export function WhatsAppFloat({ phone, lang }: { phone: string; lang: "en" | "ar" }) {
  const digits = phone.replace(/\D/g, "");
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => setHidden(Boolean(entry?.isIntersecting)), { threshold: 0.08 });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  if (!digits) return null;
  return (
    <a
      className={`whatsapp-float flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-[0_16px_36px_-14px_oklch(72.3%_0.181_48.5/0.8)] hover:-translate-y-0.5 ${hidden ? "is-hidden" : ""}`}
      href={`https://wa.me/${digits}`}
      target="_blank"
      rel="noreferrer"
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      aria-label={lang === "ar" ? "تواصل عبر واتساب" : "Chat on WhatsApp"}
    >
      <WhatsAppIcon className="size-5" />
      {lang === "ar" ? "واتساب" : "WhatsApp"}
    </a>
  );
}
