import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/ui/brand-select";
import { trackEvent } from "@/lib/analytics";

export function WhatsAppFloat({ phone, lang }: { phone: string; lang: "en" | "ar" }) {
  const digits = phone.replace(/\D/g, "");
  const [blocked, setBlocked] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const hidden = blocked || !pastHero;
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.85);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    const targets = [...document.querySelectorAll("footer, button[type='submit']")];
    if (!targets.length) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target); });
      setBlocked(visible.size > 0);
    }, { threshold: 0.08 });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);
  if (!digits) return null;
  return (
    <a
      className={`whatsapp-float group flex min-h-[3.4rem] items-center gap-2.5 rounded-full border border-primary/50 bg-[linear-gradient(150deg,oklch(22%_0.03_48/0.94),oklch(12%_0.012_45/0.94))] py-1.5 pe-5 ps-1.5 font-display text-sm font-bold text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_20px_44px_-16px_oklch(72.3%_0.181_48.5/0.85)] backdrop-blur-md transition-[transform,border-color,box-shadow] duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-primary/85 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_26px_52px_-16px_oklch(72.3%_0.181_48.5/1)] active:scale-95 ${hidden ? "is-hidden" : ""}`}
      href={`https://wa.me/${digits}?text=${encodeURIComponent(lang === "ar" ? "أهلًا Trio Vibe، أرغب في بدء مشروع. هل يمكننا التحدث؟" : "Hello Trio Vibe, I would like to start a project. Can we talk?")}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      onClick={() => trackEvent("whatsapp_click", { location: "float" })}
      aria-label={lang === "ar" ? "تواصل عبر واتساب" : "Chat on WhatsApp"}
    >
      <span aria-hidden className="whatsapp-disc">
        <WhatsAppIcon className="size-5" />
        <span className="whatsapp-online" />
      </span>
      <span className="whatsapp-label flex flex-col items-start leading-tight">
        <span>{lang === "ar" ? "واتساب" : "WhatsApp"}</span>
        <span className="text-[0.62rem] font-semibold text-primary">{lang === "ar" ? "رد خلال يوم عمل" : "Reply in one business day"}</span>
      </span>
      <span aria-hidden className="cta-pin" />
    </a>
  );
}
