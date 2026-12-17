import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { trackEvent } from "@/lib/analytics";
import { LOGO_DATA_URI } from "@/lib/logo-data";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, Mail, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/brand-select";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ShellContent } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { Cta } from "@/components/ui/cta";

// Investigation-board header: glass evidence panel on desktop with case-file
// numbers, an orange thread + pin indicator that slides (transform only) to the
// active / hovered link, an orange glow that trails the cursor, and a
// Portfolio dropdown previewing the sector case files. Mobile keeps the
// full-screen drawer, now with an evidence-tape strip, a vertical orange thread
// through pinned case numbers. Language toggle stays visible, links are
// min-h-11 (44px), everything is reduced-motion safe and RTL/LTR aware.
// Arabic counted nouns via CLDR plural categories (same pattern as
// src/lib/url.ts): 1 قطاع، 2 قطاع، 3-10 قطاعات، 11-99 قطاعًا، 100+ قطاع.
const arPlural = new Intl.PluralRules("ar");
function countedWord(
  count: number,
  ar: boolean,
  forms: {
    one: string;
    two: string;
    few: string;
    many: string;
    other: string;
    enOne: string;
    enMany: string;
  },
) {
  if (!ar) return count === 1 ? forms.enOne : forms.enMany;
  return forms[arPlural.select(count) as "one" | "two" | "few" | "many" | "other"] ?? forms.other;
}
const sectorWord = (n: number, ar: boolean) =>
  countedWord(n, ar, {
    one: "قطاع",
    two: "قطاع",
    few: "قطاعات",
    many: "قطاعًا",
    other: "قطاع",
    enOne: "sector",
    enMany: "sectors",
  });
const pageWord = (n: number, ar: boolean) =>
  countedWord(n, ar, {
    one: "صفحة",
    two: "صفحة",
    few: "صفحات",
    many: "صفحةً",
    other: "صفحة",
    enOne: "page",
    enMany: "pages",
  });

export function SiteHeader({ shell }: { shell: ShellContent }) {
  const { lang } = shell;
  const ar = lang === "ar";
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState(false);
  // Pre-hydration menu: SSR ships a checkbox + label + static link panel
  // (CSS-only, no JS) so a tap before hydration opens a safe nav instead
  // of hitting a dead button. On mount the fallback unmounts and any
  // already-open state transfers into the real drawer.
  const [hydrated, setHydrated] = useState(false);
  const preMenuRef = useRef<HTMLInputElement>(null);
  const [shrunk, setShrunk] = useState(false);
  const [dropClosed, setDropClosed] = useState(false);
  // Pointer/keyboard presence inside the Portfolio dropdown wrapper is
  // tracked in refs below (the panel opens via CSS :hover/:focus-within).
  const dropHoverRef = useRef(false);
  const dropFocusRef = useRef(false);
  // Mirrors hover/focus presence as state only so the trigger can report
  // aria-expanded truthfully; the refs stay the scroll-handler source.
  const [dropActive, setDropActive] = useState(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [thread, setThread] = useState({ x: 0, w: 0, show: false });
  const reduced = useReducedMotion();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  // Sticky header: it never hides on scroll (nav + CTA stay reachable,
  // focus is never dropped); past 40px it shrinks — tighter bar padding,
  // smaller logo, closer to the top — while every target stays >= 44px.
  useEffect(() => {
    let ticking = false;
    const onScroll = (event?: Event) => {
      // The dropdown must not stay open over the content while the page
      // scrolls under the fixed header. Ignore scrolls inside the panel's
      // own list (they do not move the page). Focus inside the dropdown
      // also exempts the scroll: tabbing from the trigger into the panel
      // makes the browser/Lenis scroll the focused row into view, and
      // closing on that scroll dropped focus to <body> and made every
      // sector link unreachable by keyboard (2026-12-17 review, P1).
      if (event && event.target === document && !dropFocusRef.current) {
        setDropClosed((closed) => (closed ? closed : true));
      }
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        setShrunk(window.scrollY > 40);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const previousPathnameRef = useRef(pathname);
  useEffect(() => {
    // Only an actual pathname change is a navigation. Mount, StrictMode
    // effect replay and header remounts all rerun this with the same
    // pathname; closing then cancels a menu opened on the first tap
    // through the pre-hydration fallback (observed on hard load).
    if (previousPathnameRef.current === pathname) return;
    previousPathnameRef.current = pathname;
    setOpen(false);
    (window as unknown as { __tvMenuOpen?: boolean }).__tvMenuOpen = false;
    // Navigating (including clicking a sector row) closes the dropdown;
    // it only re-arms once pointer AND focus have both left the wrapper,
    // so :hover/:focus-within cannot reopen it over the new page.
    setDropClosed(true);
    setHoverIndex(null);
  }, [pathname]);

  // Declared after the pathname effect so its mount run cannot close a
  // menu the visitor already opened through the pre-hydration fallback.
  useEffect(() => {
    // The header can remount while the route shell settles; the first
    // mount unmounts the checkbox fallback, so a checked state read
    // there is recorded on window for the next mount to pick up instead
    // of silently closing a menu opened on the first tap.
    if (
      preMenuRef.current?.checked ||
      (window as unknown as { __tvMenuOpen?: boolean }).__tvMenuOpen
    ) {
      (window as unknown as { __tvMenuOpen?: boolean }).__tvMenuOpen = true;
      setOpen(true);
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (open) (window as unknown as { __tvMenuOpen?: boolean }).__tvMenuOpen = true;
  }, [open]);

  const close = useCallback(() => {
    setOpen(false);
    (window as unknown as { __tvMenuOpen?: boolean }).__tvMenuOpen = false;
    toggleRef.current?.focus();
  }, []);
  // Link activation closes the drawer without stealing focus back to the
  // burger: clicking the current page's link changes no pathname, so the
  // pathname effect alone left the menu open over the same page.
  const closeMenu = useCallback(() => {
    setOpen(false);
    (window as unknown as { __tvMenuOpen?: boolean }).__tvMenuOpen = false;
  }, []);

  // Growing past the lg breakpoint while the drawer is open hides the
  // burger (lg:hidden) but kept body scroll locked forever. Close the
  // menu as soon as the desktop layout takes over; the open effect's
  // cleanup restores scroll.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (query.matches) {
        setOpen(false);
        (window as unknown as { __tvMenuOpen?: boolean }).__tvMenuOpen = false;
      }
    };
    onChange();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!open) return;
    if (drawerRef.current) {
      drawerRef.current.scrollTop = 0;
      drawerRef.current.scrollLeft = 0;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const drawer = drawerRef.current;
    const focusables = () =>
      drawer ? [...drawer.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")] : [];
    const timer = setTimeout(
      () => focusables()[0]?.focus({ preventScroll: true }),
      reduced ? 0 : 320,
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [toggleRef.current, ...focusables()].filter(Boolean) as HTMLElement[];
      if (!items.length) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    // Modal drawer: everything behind it (page, footer, float, and the
    // header bar's own logo/language/CTA/skip link) leaves the tab order
    // and hit testing until it closes. The burger stays live as the
    // close control; the Tab trap above remains as a backstop.
    const inerted = [
      ...document.querySelectorAll<HTMLElement>("main, footer, .whatsapp-float"),
      ...(headerRef.current?.querySelectorAll<HTMLElement>(
        ".skip-link, .hdr-logo, .hdr-lang, .hdr-cta",
      ) ?? []),
    ].filter((el) => !el.hasAttribute("inert"));
    inerted.forEach((el) => el.setAttribute("inert", ""));
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      inerted.forEach((el) => el.removeAttribute("inert"));
    };
  }, [open, close, reduced]);

  const labels = ar
    ? {
        home: "الرئيسية",
        work: "معرض الأعمال",
        services: "الخدمات",
        about: "من نحن",
        pricing: "الأسعار",
        insights: "المقالات",
        contact: "تواصل",
        start: "ابدأ مشروعك",
        sectors: "معرض الأعمال حسب القطاع",
        menu: "القائمة",
        allWork: "كل معرض الأعمال",
        tape: "أدلة — ملفات القضايا — TRIO VIBE — ",
        current: "أنت هنا",
        skip: "تخطَّ إلى المحتوى",
      }
    : {
        home: "Home",
        work: "Portfolio",
        services: "Services",
        about: "About us",
        pricing: "Pricing",
        insights: "Articles",
        contact: "Contact",
        start: "Start a project",
        sectors: "Portfolio by sector",
        menu: "Menu",
        allWork: "All Portfolio",
        tape: "EVIDENCE — CASE FILES — TRIO VIBE — ",
        current: "You are here",
        skip: "Skip to content",
      };
  const links = [
    { label: labels.home, to: "/$lang" as const, params: { lang }, href: `/${lang}` },
    { label: labels.work, to: "/$lang/work" as const, params: { lang }, href: `/${lang}/work` },
    {
      label: labels.services,
      to: "/$lang/services" as const,
      params: { lang },
      href: `/${lang}/services`,
    },
    { label: labels.about, to: "/$lang/about" as const, params: { lang }, href: `/${lang}/about` },
    {
      label: labels.pricing,
      to: "/$lang/pricing" as const,
      params: { lang },
      href: `/${lang}/pricing`,
    },
    {
      label: labels.insights,
      to: "/$lang/insights" as const,
      params: { lang },
      href: `/${lang}/insights`,
    },
    {
      label: labels.contact,
      to: "/$lang/contact" as const,
      params: { lang },
      href: `/${lang}/contact`,
    },
  ];
  const isActive = (href: string) =>
    href === `/${lang}` ? pathname === href || pathname === `${href}/` : pathname.startsWith(href);
  const activeIndex = links.findIndex((link) => isActive(link.href));
  const targetIndex = hoverIndex ?? activeIndex;
  const caseNo = (index: number) => String(index + 1).padStart(2, "0");
  const whatsappDigits = (shell.contact.whatsapp || shell.contact.phone).replace(/\D/g, "");
  const ease = [0.16, 1, 0.3, 1] as const;

  // Red thread + pin: measured from the target link, animated with
  // transform only (translateX + scaleX on a 100px base, pin translateX).
  useEffect(() => {
    const measure = () => {
      const el = targetIndex >= 0 ? linkRefs.current[targetIndex] : null;
      const nav = navRef.current;
      if (!el || !nav) {
        setThread((t) => ({ ...t, show: false }));
        return;
      }
      // Rects relative to the nav (links sit inside relative wrappers, so
      // offsetLeft would be wrapper-relative); divide out the shrunk scale.
      const navRect = nav.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const scale = nav.offsetWidth ? navRect.width / nav.offsetWidth : 1;
      setThread({ x: (elRect.left - navRect.left) / scale, w: elRect.width / scale, show: true });
    };
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => window.removeEventListener("resize", measure);
  }, [targetIndex, pathname, lang]);

  // Orange glow trailing the cursor across the header. CSS variables
  // inherit, so writing them on every pointermove recalculates styles for
  // the whole header subtree; coalesce to one write per animation frame.
  const glowFrameRef = useRef(0);
  const glowPointRef = useRef<{ x: number; y: number } | null>(null);
  const onHeaderPointerMove = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== "mouse" || !headerRef.current) return;
    glowPointRef.current = { x: e.clientX, y: e.clientY };
    if (glowFrameRef.current) return;
    glowFrameRef.current = requestAnimationFrame(() => {
      glowFrameRef.current = 0;
      const point = glowPointRef.current;
      const header = headerRef.current;
      if (!point || !header) return;
      const rect = header.getBoundingClientRect();
      header.style.setProperty("--hdr-glow-x", `${point.x - rect.left}px`);
      header.style.setProperty("--hdr-glow-y", `${point.y - rect.top}px`);
    });
  };
  useEffect(() => () => cancelAnimationFrame(glowFrameRef.current), []);

  const sectors = shell.sectors ?? [];
  const currentSector = sectors.find((sector) => pathname === `/${lang}/work/${sector.slug}`);
  const currentLabel = currentSector
    ? ar
      ? currentSector.name_ar
      : currentSector.name_en
    : (links[activeIndex]?.label ?? labels.menu);

  const renderDesktopLink = (link: (typeof links)[number], index: number) => {
    const active = isActive(link.href);
    const hasDrop = link.href === `/${lang}/work` && sectors.length > 0;
    const anchor = (
      <Link
        ref={(el) => {
          linkRefs.current[index] = el;
        }}
        to={link.to}
        params={link.params}
        activeOptions={{ exact: true }}
        aria-current={active ? "page" : undefined}
        aria-expanded={hasDrop ? dropActive && !dropClosed : undefined}
        aria-controls={hasDrop ? "hdr-sector-panel" : undefined}
        onMouseEnter={() => setHoverIndex(index)}
        onFocus={() => setHoverIndex(index)}
        onClick={hasDrop ? () => setDropClosed(true) : undefined}
        className={`hdr-link flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[0.85rem] font-medium transition-colors duration-200 hover:text-foreground focus-visible:text-foreground xl:text-sm ${active ? "is-active text-primary" : "text-muted-foreground"}`}
      >
        {/* Case-file numbers return at 2xl, where the header container
            widens past the page container (styles.css) to fit them; the
            link padding stays at px-3.5 at xl too, because px-4 made the
            English nav overflow its pill at 1280 and under the language
            pill at 2xl, clipping item 07. */}
        <span aria-hidden dir="ltr" className="hdr-case-no hidden 2xl:block">
          {caseNo(index)}
        </span>
        <span className="px-[0.12em] leading-[1.65]">{link.label}</span>
        {hasDrop ? <ChevronDown aria-hidden className="hdr-chevron size-3.5 shrink-0" /> : null}
      </Link>
    );
    if (!hasDrop)
      return (
        <span key={link.href} className="relative flex">
          {anchor}
        </span>
      );
    return (
      <span
        key={link.href}
        className="hdr-has-drop relative flex"
        onMouseEnter={() => {
          dropHoverRef.current = true;
          setDropActive(true);
          // Fresh entry re-arms a panel closed by scroll/navigation;
          // Escape keeps it closed because the pointer never left.
          setDropClosed(false);
        }}
        onMouseLeave={() => {
          dropHoverRef.current = false;
          if (!dropFocusRef.current) {
            setDropActive(false);
            setDropClosed(false);
          }
        }}
        onFocus={(e) => {
          dropFocusRef.current = true;
          setDropActive(true);
          // Only a focus arriving from outside re-arms; Escape returning
          // focus to the trigger (relatedTarget inside) must stay closed.
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropClosed(false);
        }}
        onBlur={(e) => {
          if (e.currentTarget.contains(e.relatedTarget as Node)) return;
          dropFocusRef.current = false;
          if (!dropHoverRef.current) {
            setDropActive(false);
            setDropClosed(false);
          }
        }}
      >
        {anchor}
        <span
          id="hdr-sector-panel"
          className="hdr-dropdown"
          role="group"
          aria-label={labels.sectors}
          style={{
            width: "min(21rem,92vw)",
            ...(dropClosed
              ? { opacity: 0, visibility: "hidden" as const, pointerEvents: "none" as const }
              : null),
          }}
        >
          <span className="hdr-dropdown-panel">
            <span aria-hidden className="hdr-drop-pin hdr-drop-pin-a" />
            <span aria-hidden className="hdr-drop-pin hdr-drop-pin-b" />
            <Link
              to="/$lang/work"
              params={{ lang }}
              onClick={() => setDropClosed(true)}
              className="hdr-drop-head flex min-h-11 items-center gap-2 px-5"
            >
              <span className="px-[0.12em] text-sm font-bold leading-[1.65]">{labels.allWork}</span>
              {/* The shell only carries the sector list, so the count is
                  labelled as sectors (its real source), not case files. */}
              <span className="hdr-case-no hdr-case-no-lg inline-flex items-baseline gap-1">
                <bdi dir="ltr">{String(sectors.length).padStart(2, "0")}</bdi>
                <span>{sectorWord(sectors.length, ar)}</span>
              </span>
            </Link>
            <span className="hdr-drop-list">
              {sectors.map((sector, sectorIndex) => (
                <Link
                  key={sector.slug}
                  to="/$lang/work/$sector"
                  params={{ lang, sector: sector.slug }}
                  aria-current={pathname === `/${lang}/work/${sector.slug}` ? "page" : undefined}
                  onClick={() => setDropClosed(true)}
                  className="hdr-drop-row group/row flex min-h-11 items-center gap-2.5 px-4 py-1 text-sm font-medium leading-snug text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:text-foreground"
                >
                  <span aria-hidden className="hdr-drop-dot" />
                  <span aria-hidden dir="ltr" className="hdr-case-no">
                    {caseNo(sectorIndex)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <bdi>{localized(sector, "name", lang)}</bdi>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 shrink-0 text-primary opacity-0 transition-opacity duration-200 group-hover/row:opacity-100 group-focus-visible/row:opacity-100 rtl:-scale-x-100"
                  />
                </Link>
              ))}
            </span>
          </span>
        </span>
      </span>
    );
  };

  return (
    <header
      ref={headerRef}
      onPointerMove={onHeaderPointerMove}
      className={`site-header pointer-events-none fixed inset-x-0 top-0 z-50 ${open ? "is-open" : shrunk ? "is-shrunk" : ""}`}
    >
      {/* Skip link: pages render <main> without an id (routes are outside
          this file), so focus the first <main> directly on activation. */}
      <a
        href="#main-content"
        className="skip-link"
        onClick={(e) => {
          const main = document.querySelector("main");
          if (!main) return;
          e.preventDefault();
          main.setAttribute("tabindex", "-1");
          main.focus({ preventScroll: true });
          main.scrollIntoView({ block: "start" });
        }}
      >
        {labels.skip}
      </a>
      {!hydrated ? (
        <>
          <input
            ref={preMenuRef}
            id="prehydration-menu-toggle"
            type="checkbox"
            autoComplete="off"
            className="prehydration-menu-toggle"
            aria-label={ar ? "فتح القائمة" : "Open menu"}
          />
          <nav
            className="prehydration-menu pointer-events-auto fixed inset-0 z-40 flex-col overflow-y-auto overscroll-contain bg-[#050403] px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-[calc(6rem+env(safe-area-inset-top))] lg:hidden"
            aria-label={ar ? "تنقل الجوال" : "Mobile navigation"}
          >
            <label
              htmlFor="prehydration-menu-toggle"
              className="type-body mb-2 flex min-h-11 cursor-pointer items-center justify-between border-b border-border font-bold"
            >
              <span className="min-w-0">
                {labels.current}: <span className="text-primary">{currentLabel}</span>
              </span>
              <X aria-hidden className="size-6 shrink-0 text-primary" strokeWidth={2.5} />
            </label>
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`type-card-title flex min-h-11 items-center border-b border-border px-3 py-1.5 ${isActive(link.href) ? "border-transparent" : "text-foreground"}`}
              >
                {link.label}
              </a>
            ))}
            <a
              href={`/${lang}/contact`}
              className="mt-4 flex min-h-12 items-center justify-center rounded-full px-6 font-semibold btn-primary"
            >
              {labels.start}
            </a>
          </nav>
          {/* Capture a first tap before hydration: React can reset the
              checkbox's checked property while hydrating, before the
              transfer effect reads it, silently closing the menu the
              visitor just opened. This runs at parse time. */}
          <script
            dangerouslySetInnerHTML={{
              __html:
                "(function(){var t=document.getElementById('prehydration-menu-toggle');if(!t)return;var sync=function(){window.__tvMenuOpen=!!t.checked};sync();t.addEventListener('change',sync)})()",
            }}
          />
        </>
      ) : null}
      <div className="container-site">
        <div
          style={{
            marginTop:
              shrunk && !open
                ? "calc(0.5rem + env(safe-area-inset-top))"
                : "calc(0.75rem + env(safe-area-inset-top))",
          }}
          className={`hdr-bar pointer-events-auto relative z-[60] flex items-center justify-between gap-3 rounded-2xl border px-3 transition-[background-color,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none lg:gap-3 lg:px-3 xl:gap-4 xl:px-4 ${shrunk && !open ? "py-1" : "py-2"} border-primary/35 bg-[#050403] shadow-[0_18px_44px_-18px_rgb(0_0_0/0.9)]`}
        >
          <span aria-hidden className="hdr-glow" />
          <span aria-hidden className="hdr-thread-line" />
          <Link
            to="/$lang"
            params={{ lang }}
            onClick={closeMenu}
            aria-label={localized(
              { name_en: shell.brand.name_en, name_ar: shell.brand.name_ar },
              "name",
              lang,
            )}
            className={`hdr-logo relative z-[60] flex min-h-11 min-w-0 shrink items-center md:shrink-0 ${shrunk && !open ? "w-24 min-[400px]:w-28 sm:w-36 md:w-40 lg:w-28 xl:w-36" : "w-28 min-[400px]:w-32 sm:w-40 md:w-44 lg:w-32 xl:w-36"}`}
          >
            <img
              src={LOGO_DATA_URI}
              alt="Trio Vibe"
              width="3328"
              height="891"
              fetchPriority="high"
              decoding="async"
              className="h-auto w-full"
            />
            <span aria-hidden className="hdr-logo-pin" />
          </Link>

          <nav
            ref={navRef}
            className="hdr-nav relative hidden min-w-0 items-center gap-0 lg:flex xl:gap-0.5"
            aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}
            onMouseLeave={() => setHoverIndex(null)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setHoverIndex(null);
            }}
            onKeyDown={(e) => {
              const wrap = (e.target as HTMLElement).closest(".hdr-has-drop");
              if (!wrap) return;
              // Escape closes the Portfolio dropdown from the trigger or
              // any row inside it, and focus returns to the trigger.
              if (e.key === "Escape") {
                e.preventDefault();
                setDropClosed(true);
                setHoverIndex(null);
                linkRefs.current[links.findIndex((l) => l.href === `/${lang}/work`)]?.focus();
                return;
              }
              // APG disclosure-nav keys: ArrowDown on the trigger enters
              // the panel; ArrowUp/Down move between rows (wrapping back
              // to the trigger), Home/End jump to first/last row. Tab
              // order is untouched — every row stays tabbable.
              if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
              const rows = [...wrap.querySelectorAll<HTMLAnchorElement>(".hdr-dropdown a")];
              if (!rows.length) return;
              e.preventDefault();
              setDropClosed(false);
              const trigger = linkRefs.current[links.findIndex((l) => l.href === `/${lang}/work`)];
              const current = rows.indexOf(document.activeElement as HTMLAnchorElement);
              if (e.key === "Home") rows[0]?.focus();
              else if (e.key === "End") rows[rows.length - 1]?.focus();
              else if (e.key === "ArrowDown")
                (current < 0 ? rows[0] : (rows[current + 1] ?? trigger))?.focus();
              else
                (current < 0
                  ? rows[rows.length - 1]
                  : current === 0
                    ? trigger
                    : rows[current - 1]
                )?.focus();
            }}
          >
            <span
              aria-hidden
              className="hdr-thread"
              style={{
                opacity: thread.show ? 1 : 0,
                transform: `translateX(${thread.x + 10}px) scaleX(${Math.max(thread.w - 20, 0) / 100})`,
              }}
            />
            <span
              aria-hidden
              className="hdr-pin"
              style={{
                opacity: thread.show ? 1 : 0,
                transform: `translateX(${thread.x + thread.w / 2}px) translateX(-50%)`,
              }}
            />
            {links.map(renderDesktopLink)}
          </nav>

          <div className="relative z-[60] flex shrink-0 items-center gap-2 sm:gap-3 lg:gap-2 xl:gap-3">
            <span className="hdr-lang rounded-full border border-border bg-[#050403] px-1.5">
              <span aria-hidden className="hdr-lang-pin" />
              <LanguageToggle lang={lang} path={pathname} />
            </span>
            <span className="hidden xl:block">
              <Cta href={`/${lang}/contact`} className="hdr-cta whitespace-nowrap px-5">
                {labels.start}
              </Cta>
            </span>
            <span className="relative shrink-0 lg:hidden">
              <button
                ref={toggleRef}
                type="button"
                tabIndex={hydrated ? 0 : -1}
                aria-hidden={hydrated ? undefined : true}
                onClick={() => (open ? close() : setOpen(true))}
                className={`hdr-burger relative grid size-11 shrink-0 place-items-center rounded-full border border-primary/50 bg-[#050403] shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_10px_26px_-12px_oklch(72.3%_0.181_48.5/0.8)] transition-[border-color,transform] duration-200 hover:border-primary active:scale-[0.97] lg:hidden ${hydrated ? "" : "pointer-events-none"}`}
                aria-expanded={open}
                aria-haspopup="dialog"
                aria-controls="mobile-menu"
                aria-label={
                  open ? (ar ? "إغلاق القائمة" : "Close menu") : ar ? "فتح القائمة" : "Open menu"
                }
              >
                <span aria-hidden className="hdr-burger-pin" />
                {open ? (
                  <X aria-hidden className="size-6 text-primary" strokeWidth={2.5} />
                ) : (
                  <span aria-hidden className="relative block h-4 w-5">
                    <span className="absolute inset-x-0 top-0 h-[2.5px] rounded-full bg-foreground" />
                    <span className="absolute end-0 top-[7px] h-[2.5px] w-[68%] rounded-full bg-primary shadow-[0_0_10px_oklch(72.3%_0.181_48.5/0.9)]" />
                    <span className="absolute bottom-0 end-0 h-[2.5px] w-[84%] rounded-full bg-primary" />
                  </span>
                )}
              </button>
              {!hydrated ? (
                <label
                  htmlFor="prehydration-menu-toggle"
                  aria-hidden
                  className="prehydration-menu-label absolute inset-0 z-10 cursor-pointer rounded-full transition-transform duration-150 active:scale-[0.97]"
                >
                  <span aria-hidden className="prehydration-menu-close">
                    <X className="size-6" strokeWidth={2.5} />
                  </span>
                </label>
              ) : null}
            </span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <>
            <motion.button
              key="mobile-menu-backdrop"
              type="button"
              aria-label={ar ? "إغلاق القائمة" : "Close menu"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{
                opacity: 0,
                pointerEvents: "none",
                visibility: "hidden",
                transitionEnd: { display: "none" },
              }}
              transition={{ duration: reduced ? 0 : 0.16 }}
              onClick={close}
              tabIndex={-1}
              className="hdr-backdrop pointer-events-auto fixed inset-0 z-40 cursor-default bg-black/80 lg:hidden"
            />
            <motion.nav
              key="mobile-menu-drawer"
              ref={drawerRef}
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label={ar ? "تنقل الجوال" : "Mobile navigation"}
              data-lenis-prevent
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                reduced
                  ? {
                      opacity: 0,
                      pointerEvents: "none",
                      visibility: "hidden",
                      transitionEnd: { display: "none" },
                    }
                  : {
                      opacity: 0,
                      y: -12,
                      pointerEvents: "none",
                      visibility: "hidden",
                      transitionEnd: { display: "none" },
                    }
              }
              transition={{ duration: reduced ? 0 : 0.16, ease }}
              className="mobile-menu hdr-menu pointer-events-auto fixed inset-0 z-50 flex h-dvh flex-col overflow-y-auto overscroll-contain bg-[#050403] px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-[calc(6rem+env(safe-area-inset-top))] sm:px-8 lg:hidden"
            >
              <div aria-hidden dir="ltr" className="hdr-tape">
                <span className="hdr-tape-track">
                  <span>{labels.tape.repeat(4)}</span>
                  <span>{labels.tape.repeat(4)}</span>
                </span>
              </div>
              <p className="eyebrow mb-1 mt-3 flex items-center gap-3">
                <span className="min-w-0">
                  {labels.current}: <span className="text-foreground">{currentLabel}</span>
                </span>
                <span
                  aria-hidden
                  className="hdr-case-no hdr-case-no-lg ms-auto inline-flex items-baseline gap-1"
                >
                  <bdi dir="ltr">{String(links.length).padStart(2, "0")}</bdi>
                  <span>{pageWord(links.length, ar)}</span>
                </span>
              </p>
              <div className="hdr-menu-links relative flex flex-col [&>*]:shrink-0">
                {links.map((link, index) => (
                  <motion.div
                    key={link.href}
                    initial={reduced ? false : { opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduced ? 0 : 0.04 + index * 0.04, duration: 0.3, ease }}
                  >
                    <Link
                      to={link.to}
                      params={link.params}
                      activeOptions={{ exact: true }}
                      onClick={closeMenu}
                      aria-current={isActive(link.href) ? "page" : undefined}
                      className={`hdr-menu-link group relative flex min-h-11 items-center gap-3 border-b border-border py-1.5 pe-3 ps-11 font-display text-[1.25rem] font-bold leading-tight ${isActive(link.href) ? "is-active border-transparent" : "text-foreground"}`}
                    >
                      <span aria-hidden className="hdr-menu-pin" />
                      <span aria-hidden dir="ltr" className="hdr-case-no hdr-case-no-menu">
                        {caseNo(index)}
                      </span>
                      <span className="min-w-0 flex-1">{link.label}</span>
                      <ArrowUpRight
                        aria-hidden
                        className={`size-6 shrink-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 rtl:-scale-x-100 ${isActive(link.href) ? "text-primary-foreground opacity-100" : "text-primary opacity-0"}`}
                      />
                    </Link>
                  </motion.div>
                ))}
              </div>
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduced ? 0 : 0.3, duration: 0.3, ease }}
                className="mt-4"
              >
                <Cta href={`/${lang}/contact`} onClick={closeMenu} className="w-full">
                  {labels.start}
                </Cta>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {whatsappDigits ? (
                    <a
                      href={`https://wa.me/${whatsappDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        trackEvent("whatsapp_click", { location: "mobile_menu" });
                        closeMenu();
                      }}
                      className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#14100c] text-foreground px-4 text-sm font-semibold btn-secondary"
                    >
                      <WhatsAppIcon className="size-5 text-primary" />
                      {ar ? "واتساب" : "WhatsApp"}
                    </a>
                  ) : null}
                  {shell.contact.email ? (
                    <a
                      href={`mailto:${shell.contact.email}`}
                      onClick={closeMenu}
                      className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#14100c] text-foreground px-4 text-sm font-semibold btn-secondary"
                    >
                      <Mail className="size-5 text-primary" />
                      {ar ? "البريد" : "Email"}
                    </a>
                  ) : null}
                </div>
              </motion.div>
              {sectors.length ? (
                <div className="menu-sectors border-b border-border py-3">
                  <p className="eyebrow mb-3">{labels.sectors}</p>
                  <div className="flex flex-wrap gap-2">
                    {sectors.map((sector, sectorIndex) => (
                      <Link
                        key={sector.slug}
                        to="/$lang/work/$sector"
                        params={{ lang, sector: sector.slug }}
                        onClick={closeMenu}
                        aria-current={
                          pathname === `/${lang}/work/${sector.slug}` ? "page" : undefined
                        }
                        className="hdr-sector-chip flex min-h-11 items-center gap-1.5 rounded-full bg-[#14100c] text-foreground px-3 py-1.5 text-sm font-medium btn-secondary"
                      >
                        <span aria-hidden dir="ltr" className="hdr-case-no">
                          {caseNo(sectorIndex)}
                        </span>
                        <bdi>{localized(sector, "name", lang)}</bdi>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </motion.nav>
          </>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
