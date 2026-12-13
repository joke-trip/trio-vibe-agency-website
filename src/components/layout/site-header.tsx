import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Mail } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/brand-select";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ShellContent } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { Cta } from "@/components/ui/cta";

// Main menu = pages only (one logic). Mobile: full-screen drawer with blur,
// sliding fade, staggered large links, hamburger morphing to X, sector
// shortcuts under Work, full-width CTA, WhatsApp/email, focus trap, Esc and
// backdrop close, scroll lock, safe-area padding.
export function SiteHeader({ shell }: { shell: ShellContent }) {
  const { lang } = shell;
  const ar = lang === "ar";
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState(false);
  const [shrunk, setShrunk] = useState(false);
  const reduced = useReducedMotion();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setShrunk(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const drawer = drawerRef.current;
    const focusables = () => drawer
      ? [...drawer.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")]
      : [];
    const timer = setTimeout(() => focusables()[0]?.focus(), reduced ? 0 : 320);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { close(); return; }
      if (e.key !== "Tab") return;
      const items = [toggleRef.current, ...focusables()].filter(Boolean) as HTMLElement[];
      if (!items.length) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, reduced]);

  const labels = ar
    ? { home: "الرئيسية", work: "الأعمال", services: "الخدمات", pricing: "الأسعار", insights: "المقالات", contact: "تواصل", start: "ابدأ مشروعك", sectors: "الأعمال حسب القطاع", menu: "القائمة" }
    : { home: "Home", work: "Work", services: "Services", pricing: "Pricing", insights: "Articles", contact: "Contact", start: "Start a project", sectors: "Work by sector", menu: "Menu" };
  const links = [
    { label: labels.home, to: "/$lang" as const, params: { lang }, href: `/${lang}` },
    { label: labels.work, to: "/$lang/work" as const, params: { lang }, href: `/${lang}/work` },
    { label: labels.services, to: "/$lang/services" as const, params: { lang }, href: `/${lang}/services` },
    { label: labels.pricing, to: "/$lang/pricing" as const, params: { lang }, href: `/${lang}/pricing` },
    { label: labels.insights, to: "/$lang/insights" as const, params: { lang }, href: `/${lang}/insights` },
    { label: labels.contact, to: "/$lang/contact" as const, params: { lang }, href: `/${lang}/contact` },
  ];
  const isActive = (href: string) => href === `/${lang}`
    ? pathname === href || pathname === `${href}/`
    : pathname.startsWith(href);
  const whatsappDigits = (shell.contact.whatsapp || shell.contact.phone).replace(/\D/g, "");
  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,padding,border-color] duration-500 ${open ? "border-transparent bg-transparent py-2" : shrunk ? "glass border-border py-2" : "border-transparent py-3 md:py-4"}`}>
      <div className="container-site flex items-center justify-between gap-3 md:gap-5">
        <Link to="/$lang" params={{ lang }} aria-label={localized({ name_en: shell.brand.name_en, name_ar: shell.brand.name_ar }, "name", lang)} className="relative z-[60] block w-24 min-w-0 min-[360px]:w-36 sm:w-40 md:w-44 md:shrink-0">
          {shell.logoUrl
            ? <img src={shell.logoUrl} alt="Trio Vibe" width="987" height="293" fetchPriority="high" className="h-auto w-full" />
            : <span className="text-xl font-bold text-primary">TRIO VIBE</span>}
        </Link>
        <nav className="hidden items-center gap-6 lg:flex" aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}>
          {links.map((link) => (
            <Link key={link.href} to={link.to} params={link.params} aria-current={isActive(link.href) ? "page" : undefined} className={`whitespace-nowrap text-sm font-medium transition-colors hover:text-primary ${isActive(link.href) ? "text-primary" : "text-muted-foreground"}`}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="relative z-[60] flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="rounded-full border border-border bg-background/60 px-2 py-0.5 backdrop-blur-sm">
            <LanguageToggle lang={lang} path={pathname} />
          </span>
          <span className="hidden lg:block"><Cta href={`/${lang}/contact`}>{labels.start}</Cta></span>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => (open ? close() : setOpen(true))}
            className="grid size-11 shrink-0 place-items-center rounded-full border border-border bg-background/60 backdrop-blur-sm lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? (ar ? "إغلاق القائمة" : "Close menu") : (ar ? "فتح القائمة" : "Open menu")}
          >
            <span aria-hidden className="relative block h-4 w-5">
              <motion.span className="absolute inset-x-0 top-0 h-0.5 rounded-full bg-current" animate={open ? { y: 7, rotate: 45 } : { y: 0, rotate: 0 }} transition={{ duration: reduced ? 0 : 0.3, ease }} />
              <motion.span className="absolute inset-x-0 top-[7px] h-0.5 rounded-full bg-current" animate={open ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }} transition={{ duration: reduced ? 0 : 0.2, ease }} />
              <motion.span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-current" animate={open ? { y: -7, rotate: -45 } : { y: 0, rotate: 0 }} transition={{ duration: reduced ? 0 : 0.3, ease }} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <>
            <motion.button
              type="button"
              aria-label={ar ? "إغلاق القائمة" : "Close menu"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.3 }}
              onClick={close}
              className="fixed inset-0 z-40 cursor-default bg-black/60 backdrop-blur-md lg:hidden"
            />
            <motion.nav
              ref={drawerRef}
              id="mobile-menu"
              aria-label={ar ? "تنقل الجوال" : "Mobile navigation"}
              data-lenis-prevent
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: ar ? "-8%" : "8%", clipPath: "inset(0 0 100% 0)" }}
              animate={{ opacity: 1, x: 0, clipPath: "inset(0 0 0% 0)" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
              transition={{ duration: reduced ? 0 : 0.34, ease }}
              className="fixed inset-0 z-50 flex h-dvh flex-col overflow-y-auto bg-background/92 px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-[calc(5.5rem+env(safe-area-inset-top))] backdrop-blur-xl sm:px-8 lg:hidden"
            >
              <p className="eyebrow mb-2">{labels.menu}</p>
              <div className="flex flex-col">
                {links.map((link, index) => (
                  <motion.div
                    key={link.href}
                    initial={reduced ? false : { opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduced ? 0 : 0.06 + index * 0.055, duration: 0.45, ease }}
                  >
                    <Link
                      to={link.to}
                      params={link.params}
                      aria-current={isActive(link.href) ? "page" : undefined}
                      className={`group flex min-h-14 items-center justify-between gap-3 border-b border-border py-3 font-display text-[1.75rem] font-bold leading-tight ${isActive(link.href) ? "text-primary" : ""}`}
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="size-6 shrink-0 text-primary opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100" />
                    </Link>
                    {link.href === `/${lang}/work` && shell.sectors?.length ? (
                      <div className="border-b border-border py-4">
                        <p className="eyebrow mb-3">{labels.sectors}</p>
                        <div className="flex flex-wrap gap-2">
                          {shell.sectors.map((sector) => (
                            <Link
                              key={sector.slug}
                              to="/$lang/work/$sector"
                              params={{ lang, sector: sector.slug }}
                              className="flex min-h-11 items-center rounded-full border border-border bg-card/70 px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
                            >
                              {ar ? sector.name_ar : sector.name_en}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </motion.div>
                ))}
              </div>
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduced ? 0 : 0.38, duration: 0.45, ease }}
                className="mt-auto pt-8"
              >
                <Cta href={`/${lang}/contact`} className="w-full">{labels.start}</Cta>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {whatsappDigits ? (
                    <a href={`https://wa.me/${whatsappDigits}`} target="_blank" rel="noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-card/70 px-4 text-sm font-semibold transition-colors hover:border-primary hover:text-primary">
                      <WhatsAppIcon className="size-5 text-primary" />{ar ? "واتساب" : "WhatsApp"}
                    </a>
                  ) : null}
                  {shell.contact.email ? (
                    <a href={`mailto:${shell.contact.email}`} className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-card/70 px-4 text-sm font-semibold transition-colors hover:border-primary hover:text-primary">
                      <Mail className="size-5 text-primary" />{ar ? "البريد" : "Email"}
                    </a>
                  ) : null}
                </div>
              </motion.div>
            </motion.nav>
          </>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
