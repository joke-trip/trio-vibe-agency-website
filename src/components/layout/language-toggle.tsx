export function LanguageToggle({ lang, path = "" }: { lang: "en" | "ar"; path?: string }) {
  const clean = path.replace(/^\/(en|ar)(?=\/|$)/, "");
  return (
    <nav className="lang-toggle" aria-label="Language">
      <a href={`/ar${clean}`} aria-current={lang === "ar" ? "page" : undefined} className={`inline-flex min-h-11 items-center px-2 py-1 ${lang === "ar" ? "text-primary font-semibold" : "opacity-70"}`}>عربي</a>
      <span aria-hidden>|</span>
      <a href={`/en${clean}`} aria-current={lang === "en" ? "page" : undefined} className={`inline-flex min-h-11 items-center px-2 py-1 ${lang === "en" ? "text-primary font-semibold" : "opacity-70"}`}>EN</a>
    </nav>
  );
}
