import { createFileRoute, Link, notFound, redirect, useRouterState } from "@tanstack/react-router";
import { getRedirect } from "@/lib/seo.functions";
import { LOGO_DATA_URI } from "@/lib/logo-data";

// Catch-all: known legacy paths redirect, everything else is a real 404.
// The notFoundComponent lives here (not only on the root) so this 404
// carries the same skip link as every other template — the root 404 had
// none (2026-12-17 review, P3). Copy mirrors the root 404 exactly.
function NotFoundComponent() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const lang = pathname.startsWith("/ar") ? "ar" : "en";
  const ar = lang === "ar";
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a href="#main-content" className="skip-link">
        {ar ? "تخطَّ إلى المحتوى" : "Skip to content"}
      </a>
      <header className="px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="mx-auto flex min-h-16 w-full max-w-7xl flex-col justify-center gap-1 rounded-[2rem] border border-primary/30 bg-black/70 px-4 py-3 shadow-card backdrop-blur-md sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:rounded-full sm:px-5">
          <Link
            to="/$lang"
            params={{ lang }}
            className="flex min-h-11 items-center"
            aria-label="Trio Vibe"
          >
            <img
              src={LOGO_DATA_URI}
              alt="Trio Vibe"
              width={160}
              height={43}
              className="h-9 w-auto object-contain"
            />
          </Link>
          <nav
            aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}
            className="no-scrollbar -mx-1 flex max-w-full flex-nowrap gap-1 overflow-x-auto px-1 text-sm text-muted-foreground sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            {(
              [
                ["/$lang", ar ? "الرئيسية" : "Home"],
                ["/$lang/work", ar ? "معرض الأعمال" : "Portfolio"],
                ["/$lang/services", ar ? "الخدمات" : "Services"],
                ["/$lang/pricing", ar ? "الأسعار" : "Pricing"],
                ["/$lang/insights", ar ? "المقالات" : "Articles"],
                ["/$lang/contact", ar ? "تواصل" : "Contact"],
              ] as const
            ).map(([to, label]) => (
              <Link
                key={to}
                to={to}
                params={{ lang }}
                className="flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full px-3 transition-colors hover:text-primary"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="grid flex-1 place-items-center px-6 py-16 text-center"
      >
        <div>
          <p aria-hidden className="font-display text-9xl text-primary">
            404
          </p>
          <h1 className="mt-5 type-title">
            {ar ? "هذه الصفحة غير موجودة." : "This page moved on."}
          </h1>
          <p className="mt-4 text-muted-foreground">
            {ar
              ? "ربما تغير الرابط. معرض الأعمال والخدمات والمقالات ما زالت هنا."
              : "The link may have changed. The portfolio, services and articles are still here."}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/$lang"
              params={{ lang }}
              className="inline-flex min-h-12 items-center rounded-full px-6 py-3 font-semibold btn-primary"
            >
              {ar ? "العودة إلى الرئيسية" : "Back to Trio Vibe"}
            </Link>
            <Link
              to="/$lang/insights"
              params={{ lang }}
              className="inline-flex min-h-12 items-center rounded-full px-6 py-3 btn-secondary"
            >
              {ar ? "تصفح المقالات" : "Browse articles"}
            </Link>
            <a
              href={`https://wa.me/201094262726?text=${encodeURIComponent(ar ? "أهلًا Trio Vibe، وصلت لصفحة غير موجودة وأرغب في الاستفسار عن مشروع." : "Hello Trio Vibe, I landed on a missing page and would like to ask about a project.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center rounded-full px-6 py-3 font-semibold btn-secondary"
            >
              {ar ? "اسألنا على واتساب" : "Ask us on WhatsApp"}
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}

export const Route = createFileRoute("/$")({
  loader: async ({ location }) => {
    const match = await getRedirect({ data: { path: location.pathname } });
    if (match)
      throw redirect({ href: match.new_path, code: match.status_code as 301 | 302 | 307 | 308 });
    throw notFound();
  },
  notFoundComponent: NotFoundComponent,
  head: ({ match }) => {
    const ar = (match as { pathname?: string }).pathname?.startsWith("/ar");
    return {
      meta: [
        { title: ar ? "الصفحة غير موجودة — Trio Vibe" : "Page not found — Trio Vibe" },
        { name: "robots", content: "noindex" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
});
