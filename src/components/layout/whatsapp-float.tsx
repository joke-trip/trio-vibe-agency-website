import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/ui/brand-select";

export function WhatsAppFloat({ phone, lang }: { phone: string; lang: "en" | "ar" }) {
  const digits = phone.replace(/\D/g, "");
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const targets = [...document.querySelectorAll("footer, button[type='submit']")];
    if (!targets.length) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target); });
      setHidden(visible.size > 0);
    }, { threshold: 0.08 });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);
  if (!digits) return null;
  return (
    <a
      className={`whatsapp-float flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-[0_16px_36px_-14px_oklch(72.3%_0.181_48.5/0.8)] hover:-translate-y-0.5 ${hidden ? "is-hidden" : ""}`}
      href={`https://wa.me/${digits}?text=${encodeURIComponent(lang === "ar" ? "أهلًا Trio Vibe، أرغب في بدء مشروع. هل يمكننا التحدث؟" : "Hello Trio Vibe, I would like to start a project. Can we talk?")}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      aria-label={lang === "ar" ? "تواصل عبر واتساب" : "Chat on WhatsApp"}
    >
      <WhatsAppIcon className="size-5" />
      <span className="whatsapp-label">{lang === "ar" ? "واتساب" : "WhatsApp"}</span>
    </a>
  );
}
