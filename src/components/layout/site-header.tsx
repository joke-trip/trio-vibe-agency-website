import { AnimatePresence, motion } from "motion/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ShellContent } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { Cta } from "@/components/ui/cta";

export function SiteHeader({ shell }: { shell: ShellContent }) {
  const { lang } = shell;
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState(false);
  const [shrunk, setShrunk] = useState(false);
  useEffect(() => {
    const onScroll = () => setShrunk(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  const labels = lang === "en"
    ? { proof: "Proof", work: "Work", capabilities: "Capabilities", process: "Process", team: "Team", pricing: "Pricing", insights: "Insights", contact: "Contact", start: "Start a project" }
    : { proof: "النتائج", work: "الأعمال", capabilities: "القدرات", process: "المنهج", team: "الفريق", pricing: "الأسعار", insights: "الرؤى", contact: "تواصل", start: "ابدأ مشروعك" };
  const links: [string, string][] = [
    [labels.proof, `/${lang}/#proof`], [labels.work, `/${lang}/work`],
    [labels.capabilities, `/${lang}/#capabilities`], [labels.process, `/${lang}/#process`],
    [labels.team, `/${lang}/#team`], [labels.pricing, `/${lang}/pricing`],
    [labels.insights, `/${lang}/insights`], [labels.contact, `/${lang}/contact`],
  ];
  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-500 ${open ? "border-transparent bg-background py-2" : shrunk ? "glass border-border py-2" : "border-transparent py-3 md:py-4"}`}>
      <div className="container-site flex items-center justify-between gap-3 md:gap-5">
        <Link to="/$lang" params={{ lang }} aria-label={localized({ name_en: shell.brand.name_en, name_ar: shell.brand.name_ar }, "name", lang)} className="relative z-50 block w-40 min-w-0 md:w-44 md:shrink-0">
          {shell.logoUrl ? <img src={shell.logoUrl} alt="Trio Vibe" width="987" height="293" className="h-auto w-full" /> : <span className="text-xl font-bold text-primary">TRIO VIBE</span>}
        </Link>
        <nav className="hidden items-center gap-5 xl:flex" aria-label={lang === "en" ? "Main navigation" : "التنقل الرئيسي"}>
          {links.map(([label, href]) => <a key={href} href={href} className="whitespace-nowrap text-xs font-medium text-muted-foreground transition-colors hover:text-primary">{label}</a>)}
        </nav>
        <div className="relative z-50 flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Language toggle is always visible, desktop and mobile, never inside the menu. */}
          <span className="rounded-full border border-border px-3 py-1.5">
            <LanguageToggle lang={lang} path={pathname} />
          </span>
          <span className="hidden xl:block"><Cta href={`/${lang}/contact`}>{labels.start}</Cta></span>
          <button type="button" onClick={() => setOpen((value) => !value)} className="grid size-11 shrink-0 place-items-center rounded-full border border-border xl:hidden" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open ? <motion.nav initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }} animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} aria-label={lang === "en" ? "Mobile navigation" : "تنقل الجوال"} data-lenis-prevent className="fixed inset-0 z-40 h-dvh flex flex-col overflow-y-auto bg-background px-6 pb-10 pt-28 sm:px-8 xl:hidden">
          {links.map(([label, href], index) => <motion.a key={href} href={href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="border-b border-border py-3.5 font-display text-2xl font-bold sm:text-3xl">{label}</motion.a>)}
          <div className="mt-8">
            <Cta href={`/${lang}/contact`}>{labels.start}</Cta>
          </div>
        </motion.nav> : null}
      </AnimatePresence>
    </header>
  );
}
