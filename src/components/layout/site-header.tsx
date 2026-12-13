import { AnimatePresence, motion } from "motion/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ShellContent } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import { switchLanguagePath } from "@/lib/url";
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
  const labels = lang === "en"
    ? { proof: "Proof", work: "Work", capabilities: "Capabilities", process: "Process", team: "Team", insights: "Insights", contact: "Contact", start: "Start a project" }
    : { proof: "النتائج", work: "الأعمال", capabilities: "القدرات", process: "المنهج", team: "الفريق", insights: "الرؤى", contact: "تواصل", start: "ابدأ مشروعك" };
  const links = [
    [labels.proof, `/${lang}#proof`], [labels.work, `/${lang}/work`],
    [labels.capabilities, `/${lang}/services/brand`], [labels.process, `/${lang}#process`],
    [labels.team, `/${lang}#team`], [labels.insights, `/${lang}/insights`], [labels.contact, `/${lang}/contact`],
  ];
  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-500 ${shrunk ? "glass border-border py-2" : "border-transparent py-4"}`}>
      <div className="container-site flex items-center justify-between gap-5">
        <Link to="/$lang" params={{ lang }} aria-label={localized({ name_en: shell.brand.name_en, name_ar: shell.brand.name_ar }, "name", lang)} className="relative z-50 block w-36 md:w-44">
          {shell.logoUrl ? <img src={shell.logoUrl} alt="Trio Vibe" width="987" height="293" className="h-auto w-full" /> : <span className="text-xl font-bold text-primary">TRIO VIBE</span>}
        </Link>
        <nav className="hidden items-center gap-6 xl:flex" aria-label={lang === "en" ? "Main navigation" : "التنقل الرئيسي"}>
          {links.map(([label, href]) => <a key={href} href={href} className="text-[11px] font-medium text-muted-foreground transition-colors hover:text-primary">{label}</a>)}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <a href={switchLanguagePath(pathname, lang === "en" ? "ar" : "en")} className="rounded-full border border-border px-4 py-2 text-xs font-semibold hover:border-primary" aria-label={lang === "en" ? "Switch to Arabic" : "التبديل إلى الإنجليزية"}>{lang === "en" ? "AR" : "EN"}</a>
          <Cta href={`/${lang}/contact`}>{labels.start}</Cta>
        </div>
        <button onClick={() => setOpen((value) => !value)} className="relative z-50 grid size-11 place-items-center rounded-full border border-border lg:hidden" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <AnimatePresence>
        {open ? <motion.nav initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }} animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="fixed inset-0 flex flex-col justify-center bg-background px-8 lg:hidden">
          {links.map(([label, href], index) => <motion.a key={href} href={href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="border-b border-border py-4 font-display text-4xl">{label}</motion.a>)}
          <a href={switchLanguagePath(pathname, lang === "en" ? "ar" : "en")} className="mt-8 text-primary">{lang === "en" ? "العربية" : "English"}</a>
        </motion.nav> : null}
      </AnimatePresence>
    </header>
  );
}
