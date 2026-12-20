import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { WhatsAppIcon } from "@/components/ui/brand-select";
import { trackEvent } from "@/lib/analytics";

// Persistent WhatsApp (Buzzing-style rebuild): visible from page load
// and while scrolling — no past-hero gate, no scroll-idle fade, no
// content probe. It only steps aside while a bigger competing action
// is on screen (footer with its oversized WhatsApp CTA, a form/submit,
// the home final CTA #start, or an open dialog/mobile menu), so it
// never covers the action it would duplicate. Size/position stay
// pinned by .whatsapp-float in styles.css (48px, safe-area aware).
export function WhatsAppFloat({ phone, lang }: { phone: string; lang: "en" | "ar" }) {
  const digits = phone.replace(/\D/g, "");
  const [blocked, setBlocked] = useState(false);
  const hidden = blocked;
  const rescanRef = useRef<(() => void) | null>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  useEffect(() => {
    // Hide while the footer, any form, a submit button, or the home
    // page's final CTA (#start) is on screen — those carry their own
    // WhatsApp/start actions. Targets are re-scanned when the DOM
    // changes, so SPA navigation into the home page (where #start only
    // exists) is picked up instead of only the first mount.
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        });
        setBlocked(visible.size > 0);
      },
      { threshold: 0.08 },
    );
    const scan = () => {
      const targets = [
        ...document.querySelectorAll(
          "footer, form, button[type='submit'], #start, [role='dialog'], .mobile-menu",
        ),
      ];
      const current = new Set(targets);
      visible.forEach((el) => {
        if (!current.has(el)) {
          visible.delete(el);
          observer.unobserve(el);
        }
      });
      targets.forEach((target) => observer.observe(target));
      setBlocked(visible.size > 0);
    };
    scan();
    // Re-scanning the whole document on every DOM mutation is wasteful:
    // most mutations (carousels, counters, menus) never add a blocker.
    // Only rescan when an added/removed node is, or contains, one of the
    // blocker selectors; route changes rescan via the effect below.
    const BLOCKER = "footer, form, button[type='submit'], #start, [role='dialog'], .mobile-menu";
    const touchesBlocker = (node: Node) =>
      node instanceof Element && (node.matches(BLOCKER) || node.querySelector(BLOCKER) !== null);
    let queued = false;
    const mutations = new MutationObserver((records) => {
      if (queued) return;
      const relevant = records.some(
        (record) =>
          [...record.addedNodes].some(touchesBlocker) ||
          [...record.removedNodes].some(touchesBlocker),
      );
      if (!relevant) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    });
    mutations.observe(document.body, { childList: true, subtree: true });
    rescanRef.current = scan;
    return () => {
      mutations.disconnect();
      observer.disconnect();
      rescanRef.current = null;
    };
  }, []);
  // SPA navigation swaps the page (and its footer/forms/#start) without a
  // remount; rescan once the new route has painted, plus a delayed pass
  // for lazily mounted sections.
  useEffect(() => {
    const settle = () => {
      rescanRef.current?.();
    };
    const frame = requestAnimationFrame(settle);
    const timer = setTimeout(settle, 400);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [pathname]);
  if (!digits) return null;
  return (
    <a
      style={{ width: 48, height: 48, minHeight: 48, padding: 0 }}
      className={`whatsapp-float group flex items-center justify-center rounded-full border-2 border-primary/70 bg-[#050403] text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_20px_44px_-14px_oklch(72.3%_0.181_48.5/0.9)] transition-[transform,opacity,border-color] duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-primary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none ${hidden ? "is-hidden" : ""}`}
      href={`https://wa.me/${digits}?text=${encodeURIComponent(lang === "ar" ? "أهلًا Trio Vibe، أرغب في بدء مشروع. هل يمكننا التحدث؟" : "Hello Trio Vibe, I would like to start a project. Can we talk?")}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      onClick={() => trackEvent("whatsapp_click", { location: "float" })}
      aria-label={lang === "ar" ? "تواصل عبر واتساب" : "Chat on WhatsApp"}
    >
      {/* Soft orange pulse ring so the persistent float reads at a
          glance; transform/opacity only, off for reduced motion. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 animate-ping rounded-full border border-primary/50 [animation-duration:2.6s] motion-reduce:hidden"
      />
      <span aria-hidden className="whatsapp-disc" style={{ width: 36, height: 36 }}>
        <WhatsAppIcon className="size-6" />
        <span className="whatsapp-online" />
      </span>
    </a>
  );
}
