import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { WhatsAppIcon } from "@/components/ui/brand-select";
import { trackEvent } from "@/lib/analytics";

export function WhatsAppFloat({ phone, lang }: { phone: string; lang: "en" | "ar" }) {
  const digits = phone.replace(/\D/g, "");
  const [blocked, setBlocked] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  // True while real content (text, links, media) sits under the float's
  // corner: it stays hidden rather than covering it.
  const [covered, setCovered] = useState(false);
  const hidden = blocked || !pastHero || scrolling || covered;
  const floatRef = useRef<HTMLAnchorElement>(null);
  const updateRef = useRef<(() => void) | null>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const pastHeroRef = useRef(false);
  const rescanRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    // Only re-render when the boolean actually flips, not on every
    // scroll event; coalesce bursts into one frame.
    let frame = 0;
    const update = () => {
      frame = 0;
      const next = window.scrollY > window.innerHeight;
      if (next !== pastHeroRef.current) {
        pastHeroRef.current = next;
        setPastHero(next);
      }
    };
    let idle = 0;
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
      // Never sit over copy while the page is moving; reappear when idle.
      setScrolling(true);
      window.clearTimeout(idle);
      idle = window.setTimeout(() => setScrolling(false), 900);
    };
    updateRef.current = update;
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      updateRef.current = null;
      cancelAnimationFrame(frame);
      window.clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  useEffect(() => {
    // Hide while the footer, any form, a submit button, or the home page's final
    // CTA (#start) is on screen — on mobile the float sat over that last
    // call to action and competed with it. Targets are re-scanned when
    // the DOM changes, so SPA navigation into the home page (where #start
    // only exists) is picked up instead of only the first mount.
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
  // for lazily mounted sections. Scroll state is recomputed too: the new
  // page starts at the top, so a stale past-hero flag must not leave the
  // float sitting over its hero.
  useEffect(() => {
    const settle = () => {
      rescanRef.current?.();
      updateRef.current?.();
      setScrolling(false);
    };
    const frame = requestAnimationFrame(settle);
    const timer = setTimeout(settle, 400);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [pathname]);
  // Never cover content: while the float could show, probe what is under
  // its corner. Text, interactive elements and media count as content;
  // plain layout containers and the page background do not. Re-probed on
  // an interval because reveal/carousel motion can slide content under
  // the corner without scrolling or DOM changes.
  useEffect(() => {
    if (!pastHero || blocked || scrolling) return;
    const probe = () => {
      const el = floatRef.current;
      if (!el || typeof document.elementsFromPoint !== "function") return;
      if (document.activeElement === el || el.matches(":hover")) {
        setCovered(false);
        return;
      }
      const box = el.getBoundingClientRect();
      // Probe the resting position, not the hidden state's 6px slide.
      const lift = el.classList.contains("is-hidden") ? 6 : 0;
      const r = {
        left: box.left,
        right: box.right,
        top: box.top - lift,
        bottom: box.bottom - lift,
        width: box.width,
        height: box.height,
      };
      const points: Array<[number, number]> = [
        [r.left + r.width / 2, r.top + r.height / 2],
        [r.left + 8, r.top + 8],
        [r.right - 8, r.top + 8],
        [r.left + 8, r.bottom - 8],
        [r.right - 8, r.bottom - 8],
      ];
      const isContent = (node: Element) => {
        if (node === el || el.contains(node)) return false;
        if (node === document.documentElement || node === document.body) return false;
        if (node.matches("a, button, input, select, textarea, img, video, [role='button']"))
          return true;
        return [...node.childNodes].some(
          (child) => child.nodeType === 3 && (child.textContent?.trim().length ?? 0) > 1,
        );
      };
      const next = points.some(([x, y]) => document.elementsFromPoint(x, y).some(isContent));
      setCovered((prev) => (prev === next ? prev : next));
    };
    probe();
    const timer = window.setInterval(probe, 800);
    return () => window.clearInterval(timer);
  }, [pastHero, blocked, scrolling]);
  if (!digits) return null;
  return (
    <a
      ref={floatRef}
      style={{ width: 48, height: 48, minHeight: 48, padding: 0 }}
      className={`whatsapp-float group flex items-center justify-center rounded-full border border-primary/50 bg-[linear-gradient(150deg,oklch(22%_0.03_48/0.94),oklch(12%_0.012_45/0.94))] text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_20px_44px_-16px_oklch(72.3%_0.181_48.5/0.85)] backdrop-blur-md transition-[transform,opacity,border-color] duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-primary/85 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none ${hidden ? "is-hidden" : ""}`}
      href={`https://wa.me/${digits}?text=${encodeURIComponent(lang === "ar" ? "أهلًا Trio Vibe، أرغب في بدء مشروع. هل يمكننا التحدث؟" : "Hello Trio Vibe, I would like to start a project. Can we talk?")}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      onClick={() => trackEvent("whatsapp_click", { location: "float" })}
      aria-label={lang === "ar" ? "تواصل عبر واتساب" : "Chat on WhatsApp"}
    >
      <span aria-hidden className="whatsapp-disc" style={{ width: 36, height: 36 }}>
        <WhatsAppIcon className="size-6" />
        <span className="whatsapp-online" />
      </span>
    </a>
  );
}
