import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { trackEvent } from "@/lib/analytics";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  useRouterState,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import appCss from "../styles.css?url";
import ibmPlex400 from "@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2?url";
import alexandria700 from "@fontsource/alexandria/files/alexandria-arabic-700-normal.woff2?url";
import poppins600 from "@fontsource/poppins/files/poppins-latin-600-normal.woff2?url";
import poppins700 from "@fontsource/poppins/files/poppins-latin-700-normal.woff2?url";
import { BackgroundGlow } from "@/components/layout/background-glow";
import { armAfterHydration } from "@/lib/arm-after-hydration";
import { SmartLink } from "@/components/ui/internal-link";
import { LOGO_DATA_URI } from "@/lib/logo-data";
import { registerLenis, stopLenisInertia } from "@/lib/smooth-scroll";
import { driveLenis } from "@/lib/gsap";
import { ScrollChoreography } from "@/components/ui/scroll-choreography";
import { presentedArabic } from "@/lib/presented-lang";

function ChromeLinks({ lang }: { lang: "en" | "ar" }) {
  const ar = lang === "ar";
  const links: [string, string][] = [
    [`/${lang}`, ar ? "الرئيسية" : "Home"],
    [`/${lang}/work`, ar ? "معرض الأعمال" : "Portfolio"],
    [`/${lang}/services`, ar ? "الخدمات" : "Services"],
    [`/${lang}/pricing`, ar ? "الأسعار" : "Pricing"],
    [`/${lang}/insights`, ar ? "المقالات" : "Articles"],
    [`/${lang}/contact`, ar ? "تواصل" : "Contact"],
  ];
  return (
    <>
      <header className="px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="mx-auto flex min-h-16 w-full max-w-7xl flex-col justify-center gap-1 rounded-[2rem] border border-primary/30 bg-black/70 px-4 py-3 shadow-card backdrop-blur-md sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:rounded-full sm:px-5">
          <SmartLink
            href={`/${lang}`}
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
          </SmartLink>
          <nav
            aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}
            className="flex max-w-full flex-wrap gap-1 text-sm text-muted-foreground"
          >
            {links.map(([href, label]) => (
              <SmartLink
                key={href}
                href={href}
                className="flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full px-3 transition-colors hover:text-primary"
              >
                {label}
              </SmartLink>
            ))}
            <SmartLink
              href={ar ? "/en" : "/ar"}
              hrefLang={ar ? "en" : "ar"}
              className="flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full px-3 btn-secondary"
            >
              {ar ? "English" : "العربية"}
            </SmartLink>
          </nav>
        </div>
      </header>
    </>
  );
}
function ChromeFooter({ lang }: { lang: "en" | "ar" }) {
  const ar = lang === "ar";
  return (
    <footer className="border-t border-border py-8">
      <div className="container-site flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>© {new Date().getFullYear()} Trio Vibe</span>
        <nav aria-label={ar ? "روابط قانونية" : "Legal links"} className="flex flex-wrap gap-1">
          <SmartLink
            href={`/${lang}/privacy`}
            className="flex min-h-11 items-center px-3 hover:text-primary"
          >
            {ar ? "سياسة الخصوصية" : "Privacy policy"}
          </SmartLink>
          <SmartLink
            href={`/${lang}/terms`}
            className="flex min-h-11 items-center px-3 hover:text-primary"
          >
            {ar ? "الشروط والأحكام" : "Terms"}
          </SmartLink>
          <SmartLink
            href={`/${lang}/contact`}
            className="flex min-h-11 items-center px-3 hover:text-primary"
          >
            {ar ? "تواصل" : "Contact"}
          </SmartLink>
        </nav>
      </div>
    </footer>
  );
}
function useLangTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
function NotFoundComponent() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const lang = pathname.startsWith("/ar") ? "ar" : "en";
  const ar = lang === "ar";
  useLangTitle(ar ? "الصفحة غير موجودة — Trio Vibe" : "Page not found — Trio Vibe");
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a href="#main-content" className="skip-link">
        {ar ? "تخطَّ إلى المحتوى" : "Skip to content"}
      </a>
      <ChromeLinks lang={lang} />
      <main id="main-content" className="grid flex-1 place-items-center px-6 py-16 text-center">
        <div>
          <p className="font-display text-9xl text-primary">404</p>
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
            <SmartLink
              href={`/${lang}/insights`}
              className="inline-flex min-h-12 items-center rounded-full px-6 py-3 btn-secondary"
            >
              {ar ? "تصفح المقالات" : "Browse articles"}
            </SmartLink>
            <a
              href={`https://wa.me/201094262726?text=${encodeURIComponent(ar ? "أهلًا Trio Vibe، وصلت لصفحة غير موجودة وأرغب في الاستفسار عن مشروع." : "Hello Trio Vibe, I landed on a missing page and would like to ask about a project.")}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("whatsapp_click", { location: "not_found" })}
              className="inline-flex min-h-12 items-center rounded-full px-6 py-3 font-semibold btn-secondary"
            >
              {ar ? "اسألنا على واتساب" : "Ask us on WhatsApp"}
            </a>
          </div>
        </div>
      </main>
      <ChromeFooter lang={lang} />
    </div>
  );
}

function ErrorComponent({ reset }: ErrorComponentProps) {
  const router = useRouter();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const lang = pathname.startsWith("/ar") ? "ar" : "en";
  const ar = lang === "ar";
  useLangTitle(ar ? "تعذر تحميل المحتوى — Trio Vibe" : "Content could not load — Trio Vibe");
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a href="#main-content" className="skip-link">
        {ar ? "تخطَّ إلى المحتوى" : "Skip to content"}
      </a>
      <ChromeLinks lang={lang} />
      <main id="main-content" className="grid flex-1 place-items-center px-6 py-16 text-center">
        <div className="max-w-lg">
          <p className="eyebrow">Trio Vibe</p>
          <h1 className="mt-4 type-title">
            {ar ? "تعذر تحميل المحتوى." : "The content could not load."}
          </h1>
          <p className="mt-5 leading-7 text-muted-foreground">
            {ar
              ? "حاول مرة أخرى. إذا كانت خدمة المحتوى متوقفة، فلن نعرض نصًا بديلًا وهميًا مكانها."
              : "Please try again. If the content service is offline, no placeholder copy is shown in its place."}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => {
                router.invalidate();
                reset();
              }}
              className="min-h-12 rounded-full px-6 py-3 font-semibold btn-primary"
            >
              {ar ? "حاول مرة أخرى" : "Try again"}
            </button>
            <SmartLink
              href={`/${lang}`}
              className="inline-flex min-h-12 items-center rounded-full px-6 py-3 btn-secondary"
            >
              {ar ? "الرئيسية" : "Home"}
            </SmartLink>
            {/* Hard-reload escape: client navigation can re-enter the
                same failed loader lane; a plain anchor cannot. */}
            <a
              href={pathname}
              className="inline-flex min-h-12 items-center rounded-full px-6 py-3 btn-secondary"
            >
              {ar ? "إعادة تحميل الصفحة" : "Reload page"}
            </a>
          </div>
        </div>
      </main>
      <ChromeFooter lang={lang} />
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ matches }) => {
    // Language from the deepest match so the Arabic 404/error shell
    // ships an Arabic title in SSR, not the English default.
    const pathname = (matches?.at(-1) as { pathname?: string } | undefined)?.pathname ?? "";
    const ar = pathname.startsWith("/ar");
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        // Matches the shell/manifest background (#050403) so mobile
        // browser chrome blends with the page instead of flashing white.
        { name: "theme-color", content: "#050403" },
        { name: "color-scheme", content: "dark" },
        {
          // Brand-only title: every real page overrides it in its own
          // head and the catch-all owns the 404 title. A language-
          // specific title here surfaced during pending language
          // switches, when the child head had not committed yet and
          // the retained root match still carried the old language
          // (Arabic 404 title flashing on an English switch, iPhone
          // 2026-12-17).
          title: "Trio Vibe",
        },
        {
          name: "description",
          content: ar
            ? "تريو فايب تبني الهويات وأنظمة المحتوى وحملات الأداء للعلامات في مصر والسعودية والإمارات، بأسعار منشورة."
            : "Brand identity, content systems and performance campaigns for brands in Egypt, Saudi Arabia and the UAE, with published pricing.",
        },
        { property: "og:site_name", content: "Trio Vibe" },
      ],
      links: [
        // Preload the fonts the first screen actually paints with so
        // Arabic headings/body do not swap (and shift) after CSS loads.
        ...(ar
          ? [
              {
                rel: "preload",
                as: "font",
                type: "font/woff2",
                href: ibmPlex400,
                crossOrigin: "anonymous" as const,
              },
              {
                rel: "preload",
                as: "font",
                type: "font/woff2",
                href: alexandria700,
                crossOrigin: "anonymous" as const,
              },
              {
                rel: "preload",
                as: "font",
                type: "font/woff2",
                href: poppins600,
                crossOrigin: "anonymous" as const,
              },
            ]
          : [
              {
                rel: "preload",
                as: "font",
                type: "font/woff2",
                href: poppins600,
                crossOrigin: "anonymous" as const,
              },
              {
                rel: "preload",
                as: "font",
                type: "font/woff2",
                href: poppins700,
                crossOrigin: "anonymous" as const,
              },
            ]),
        { rel: "preload", as: "image", type: "image/svg+xml", href: LOGO_DATA_URI, fetchPriority: "high" as const },
        { rel: "stylesheet", href: appCss },
        { rel: "icon", type: "image/svg+xml", href: "/brand/trio-vibe-logo-v3.svg" },
        { rel: "shortcut icon", href: "/favicon.ico" },
        { rel: "manifest", href: "/manifest.webmanifest" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/brand/trio-vibe-icon-180.png" },
        {
          rel: "alternate",
          type: "application/rss+xml",
          title: ar ? "مقالات Trio Vibe" : "Trio Vibe Articles",
          href: ar ? "/rss.xml?lang=ar" : "/rss.xml",
        },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const arabic = useRouterState({ select: presentedArabic });
  // Self-hosted type: Poppins for Latin/digits and IBM Plex Sans
  // Arabic for Arabic glyphs. STV awaits a written webfont licence.
  return (
    <html
      lang={arabic ? "ar" : "en"}
      dir={arabic ? "rtl" : "ltr"}
      suppressHydrationWarning
      style={{ backgroundColor: "#050403" }}
    >
      <head>
        <HeadContent />
        <style
          dangerouslySetInnerHTML={{
            __html:
              ".loading-screen,.loading-screen *{pointer-events:none!important}html.tv-loader-done .loading-screen{display:none!important}.loading-screen{overflow:clip;position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:1.1rem;padding:calc(env(safe-area-inset-top,0px) + 185px) 1.5rem 2rem;background:radial-gradient(circle at 50% 42%,#20150c 0%,#0a0705 58%,#050403 100%);animation:tvLoaderOut .15s cubic-bezier(.16,1,.3,1) .3s forwards}.loading-screen .loading-halo{position:absolute;top:calc(env(safe-area-inset-top,0px) + 235px);left:50%;width:min(560px,120vw);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(249,115,22,.34) 0%,rgba(194,65,12,.16) 42%,transparent 68%);animation:tvLoaderHalo .5s cubic-bezier(.16,1,.3,1) both}.loading-screen .loading-inner{position:relative;display:block}.loading-screen .loading-logo{display:block;width:min(360px,58vw);height:auto;aspect-ratio:3328/891;object-fit:contain;filter:drop-shadow(0 0 18px rgba(249,115,22,.45));animation:none}@media(max-width:640px){.loading-screen{padding-top:calc(env(safe-area-inset-top,0px) + 154px)}.loading-screen .loading-halo{top:calc(env(safe-area-inset-top,0px) + 171px)}.loading-screen .loading-logo{width:min(124px,40vw)}}@media(min-width:641px) and (max-width:1023px){.loading-screen{padding-top:calc(env(safe-area-inset-top,0px) + 170px)}.loading-screen .loading-logo{width:min(320px,74vw)}}.loading-screen .loading-flare{position:absolute;top:46%;left:0;width:100%;height:2px;opacity:0;background:linear-gradient(90deg,transparent,rgba(254,215,170,.95) 50%,transparent);box-shadow:0 0 26px 4px rgba(249,115,22,.75);animation:tvLoaderFlare .5s cubic-bezier(.16,1,.3,1) both}.loading-screen .loading-pct{margin-top:auto;font-family:'Poppins',system-ui,sans-serif;font-size:.82rem;font-weight:600;letter-spacing:.32em;text-indent:.32em;color:#fdba74;font-variant-numeric:tabular-nums;min-height:1em;counter-reset:tvpct var(--tv-pct,0);animation:tvPctCount .5s cubic-bezier(.65,0,.35,1) both}.loading-screen .loading-pct::after{content:counter(tvpct) '%'}@property --tv-pct{syntax:'<integer>';initial-value:0;inherits:false}.loading-screen .loading-bar{width:min(240px,58vw);height:3px;background:rgba(255,255,255,.14);border-radius:99px;overflow:hidden}.loading-screen .loading-bar i{display:block;height:100%;width:100%;border-radius:99px;background:linear-gradient(100deg,#fdba74,#f97316 45%,#c2410c);transform-origin:left center;animation:loading-fill .5s cubic-bezier(.65,0,.35,1) both}@keyframes tvLogoReveal{from{opacity:0}to{opacity:1}}@keyframes tvLoaderHalo{0%{opacity:0;transform:translate(-50%,-50%) scale(.72)}55%{opacity:1}100%{opacity:.85;transform:translate(-50%,-50%) scale(1.08)}}@keyframes tvLoaderFlare{0%,18%{opacity:0;transform:translateX(-55%) scaleX(.35)}48%{opacity:.95;transform:none}78%,100%{opacity:0;transform:translateX(55%) scaleX(.35)}}@keyframes tvPctCount{from{--tv-pct:0}to{--tv-pct:100}}@keyframes loading-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}@keyframes tvLoaderOut{to{opacity:0;visibility:hidden}}@media(prefers-reduced-motion:reduce){.loading-screen{display:none!important}}html,body{margin:0;background:#050403;color:#f5efe6}.tv-bg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:#050403}.tv-city-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 100%}.container-site{width:min(100% - 2.5rem,80rem);margin-inline:auto}img{max-width:100%}",
          }}
        />
      </head>
      <body style={{ backgroundColor: "#050403", color: "#f5efe6" }}>
        <noscript>
          <style>
            {
              ".loading-screen{display:none!important}.reveal-anim,.stagger-anim>.stagger-item{animation:none!important;opacity:1!important;transform:none!important}"
            }
          </style>
        </noscript>
        <div className="loading-screen" aria-hidden="true" dir="ltr" suppressHydrationWarning>
          <span className="loading-halo" />
          <span className="loading-inner">
            <img
              className="loading-logo"
              src={LOGO_DATA_URI}
              alt="Trio Vibe"
              width="3328"
              height="891"
              fetchPriority="high"
              decoding="async"
            />
            <span className="loading-flare" />
          </span>
          <span className="loading-pct" />
          <span className="loading-bar">
            <i />
          </span>
        </div>
        {/* Loader fail-safe, independent of hydration: the intro is pure
            CSS, but on a hard load / reload / Back restore iPhone Safari
            can leave its animation timeline frozen at 0% while the main
            thread is busy hydrating, covering an already-rendered page
            for far longer than the 0.45s the keyframes intend. This
            tiny inline script runs before the app bundle, removes the
            overlay on a short hard deadline, and removes it immediately
            on a BFCache restore (pageshow persisted). Pointer events are
            already none in CSS; this guarantees it never visually
            blocks content either. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var done=false;var hide=function(){done=true;document.documentElement.classList.add('tv-loader-done');var l=document.querySelector('.loading-screen');if(l)l.remove()};setTimeout(hide,700);addEventListener('pageshow',function(e){if(e.persisted)hide()});addEventListener('DOMContentLoaded',function(){setTimeout(hide,450)});var mo=new MutationObserver(function(){if(done){hide();mo.disconnect()}});mo.observe(document.documentElement,{childList:true,subtree:true});setTimeout(function(){mo.disconnect()},3000)})()",
          }}
        />
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    // Smooth-scroll is not needed for the first screen; load it at idle
    // so it stays off the hero/LCP path.
    const start = () => {
      if (cancelled) return;
      import("lenis")
        .then(({ default: Lenis }) => {
          const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
          registerLenis(lenis);
          // driveLenis runs a plain rAF until the GSAP engine
          // idle-loads, then swaps Lenis onto the GSAP ticker with
          // ScrollTrigger.update on every Lenis scroll event
          // (src/lib/gsap.ts). Coarse-pointer/reduced-motion visitors
          // never reach here and keep native scroll.
          const stopDriving = driveLenis(lenis);
          cleanup = () => {
            stopDriving();
            registerLenis(null);
            lenis.destroy();
          };
        })
        .catch(() => undefined);
    };
    const idle = window.requestIdleCallback?.(start, { timeout: 2500 });
    const timer = idle === undefined ? window.setTimeout(start, 1200) : undefined;
    return () => {
      cancelled = true;
      if (idle !== undefined) window.cancelIdleCallback?.(idle);
      if (timer !== undefined) window.clearTimeout(timer);
      cleanup?.();
    };
  }, []);
  // No Lenis glide may carry across a navigation. TanStack scroll
  // restoration scrolls natively (top on push, saved position on
  // back/forward, hash target otherwise), but a Lenis wheel animation
  // still running at click time ignores that native scroll and keeps
  // gliding toward the previous page's target — clicking a footer link
  // mid-glide landed at the new page's footer instead of the top, but
  // only when the glide had not settled yet. Stopping the inertia at
  // onBeforeLoad freezes the old page where the visitor clicked (the
  // position back/forward later restores); stopping it again at
  // onRendered covers a glide started while the new page was loading,
  // after the router's own scroll has run. Preload-on-intent emits
  // neither event, so hovering a link never interrupts scrolling, and
  // article TOC jumps bypass the router, so they keep their Lenis jump.
  useEffect(() => {
    const offBeforeLoad = router.subscribe("onBeforeLoad", stopLenisInertia);
    const offRendered = router.subscribe("onRendered", stopLenisInertia);
    return () => {
      offBeforeLoad();
      offRendered();
    };
  }, [router]);
  // Deploy freshness for long-lived sessions: HTML revalidates on every
  // full navigation, but an iPhone tab / in-app browser kept open (or
  // restored from BFCache) keeps running the JS/CSS bundle it loaded
  // hours ago, so same-day deploys never reached it while a fresh
  // desktop showed them. The bundle knows its own build id
  // (__TV_BUILD_ID__, the commit SHA) and the server answers the same
  // id in x-tv-version, so even the FIRST check after a BFCache
  // restore detects a stale session — seeding "known" from that first
  // HEAD response (the previous behaviour) adopted the new deploy as
  // its own version and never reloaded. Poll on visibility return,
  // window focus, BFCache restore and every minute; reload once per
  // version — never while the visitor is typing in a field.
  useEffect(() => {
    let known: string | null =
      typeof __TV_BUILD_ID__ !== "undefined" && __TV_BUILD_ID__ !== "dev" ? __TV_BUILD_ID__ : null;
    let stopped = false;
    const check = async () => {
      try {
        const res = await fetch(window.location.href, {
          method: "HEAD",
          cache: "no-store",
          credentials: "same-origin",
        });
        const version = res.headers.get("x-tv-version");
        if (!version || stopped) return;
        if (!known) {
          known = version;
          return;
        }
        if (version === known) return;
        const active = document.activeElement;
        const typing =
          active instanceof HTMLInputElement ||
          active instanceof HTMLTextAreaElement ||
          active instanceof HTMLSelectElement ||
          (active instanceof HTMLElement && active.isContentEditable);
        if (typing || document.visibilityState !== "visible") return;
        if (window.sessionStorage.getItem("tv-version-reloaded") === version) return;
        window.sessionStorage.setItem("tv-version-reloaded", version);
        window.location.reload();
      } catch {
        /* offline / transient: next check retries */
      }
    };
    void check();
    const timer = window.setInterval(() => void check(), 60_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) void check();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("focus", onVisible);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("focus", onVisible);
    };
  }, []);
  // Pinch-zoom guard: while the visitor is zoomed in on a phone, the
  // browser re-rasterizes the whole (very long) page at the zoom scale.
  // Full-screen fixed glow layers, the masked dot grid, header backdrop
  // blur and dozens of infinite animations make that repaint heavy
  // enough that mobile Safari/Chrome drop or crash the tab. While
  // visualViewport.scale > 1 we flag <html class="is-zoomed"> and CSS
  // pauses animations and hides the decorative fixed layers; everything
  // returns the moment the zoom is released. Zoom itself stays enabled.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const sync = () => {
      document.documentElement.classList.toggle("is-zoomed", vv.scale > 1.01);
    };
    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
      document.documentElement.classList.remove("is-zoomed");
    };
  }, []);
  // R2 outage fallback: any image served from media.triovibe.agency
  // that fails to load is swapped for a brand-black/orange placeholder
  // (same box, alt text kept) instead of a broken-image icon. One
  // capture-phase listener covers every raw <img>; MediaImage and
  // BrandLogo keep their own onError behaviour on top of this.
  useEffect(() => {
    const placeholder =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Cdefs%3E%3CradialGradient id='g' cx='50%25' cy='38%25' r='75%25'%3E%3Cstop offset='0%25' stop-color='%232b1a0e'/%3E%3Cstop offset='100%25' stop-color='%23050403'/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23g)'/%3E%3Cellipse cx='400' cy='300' rx='190' ry='64' fill='none' stroke='%23f17f21' stroke-opacity='.55' stroke-width='3'/%3E%3Ccircle cx='400' cy='300' r='7' fill='%23f17f21'/%3E%3C/svg%3E";
    const swap = (img: HTMLImageElement) => {
      if (!(img.currentSrc || img.src).includes("media.triovibe.agency")) return;
      if ((img.currentSrc || img.src).includes("/brand-logos/")) return;
      img.removeAttribute("srcset");
      img.src = placeholder;
    };
    // Swapping src/srcset on SSR nodes before the lazy route tree
    // finishes hydrating makes React report an attributes hydration
    // mismatch for every failed image (traced 2026-12-17: case-grid
    // and brand-character imgs on work/contact/about/services).
    // Queue early failures and only mutate the DOM once hydration
    // has settled at idle — same arming pattern as the animation
    // observer below. The fallback still lands, a beat later.
    let armed = false;
    const queued = new Set<HTMLImageElement>();
    const onError = (event: Event) => {
      if (!(event.target instanceof HTMLImageElement)) return;
      if (armed) swap(event.target);
      else queued.add(event.target);
    };
    document.addEventListener("error", onError, true);
    const arm = () => {
      armed = true;
      for (const img of queued) swap(img);
      queued.clear();
      // Images that failed before hydration never fire error again.
      for (const img of document.images) {
        if (img.complete && img.naturalWidth === 0) swap(img);
      }
    };
    const cancelArm = armAfterHydration(arm);
    return () => {
      document.removeEventListener("error", onError, true);
      cancelArm();
    };
  }, []);
  // Pause animations only while their section is offscreen; every visible
  // animation keeps running exactly as designed. The CSS class covers
  // stylesheet animations; WAAPI (element.animate / Motion) animations do
  // not respond to animation-play-state, so they are paused/played here.
  // Only animations this effect paused are ever played again, so a finished
  // one-shot entrance is never restarted by scrolling back to it. Header
  // and loader animations are excluded and always keep running.
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const arabic = useRouterState({ select: presentedArabic });
  useEffect(() => {
    document.documentElement.lang = arabic ? "ar" : "en";
    document.documentElement.dir = arabic ? "rtl" : "ltr";
  }, [arabic]);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pausedByUs = new Set<Animation>();
    const setSectionAnimations = (section: Element, offscreen: boolean) => {
      if (typeof section.getAnimations !== "function") return;
      // Subtree-scoped: never scan every animation in the document per entry.
      for (const animation of section.getAnimations({ subtree: true })) {
        const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;
        if (!target) continue;
        if (target.closest("header, .loading-screen")) continue;
        if (offscreen) {
          if (animation.playState === "running") {
            animation.pause();
            pausedByUs.add(animation);
          }
        } else if (pausedByUs.delete(animation) && animation.playState === "paused") {
          animation.play();
        }
      }
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          (entry.target as HTMLElement).dataset["animOffscreen"] = String(!entry.isIntersecting);
          setSectionAnimations(entry.target, !entry.isIntersecting);
        }
      },
      { rootMargin: "120px 0px" },
    );
    // Defer observing until after hydration settles: toggling
    // .anim-offscreen on SSR nodes before React finishes hydrating the
    // lazy route tree produced hydration-mismatch warnings (footer
    // className) on every public page. Idle start keeps the pause
    // behaviour, just a beat later.
    let armed = false;
    const scan = () =>
      document
        .querySelectorAll("main section, main article, footer")
        .forEach((el) => observer.observe(el));
    const start = () => {
      armed = true;
      scan();
    };
    // Same guard as background-glow (arm-after-hydration.ts): idle or
    // a bare timer can fire while the lazy route tree is still
    // hydrating on slow devices, which is the mismatch above.
    const cancelArm = armAfterHydration(start);
    // Lazy sections mount after the first scan; without a rescan their
    // animations ran offscreen forever. Same armed guard as the
    // background observer so hydration mutations never toggle classes
    // on not-yet-hydrated nodes.
    let queued = false;
    const mo = new MutationObserver(() => {
      if (!armed || queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      cancelArm();
      mo.disconnect();
      observer.disconnect();
      // Never leave an animation stuck paused across a route change.
      for (const animation of pausedByUs) if (animation.playState === "paused") animation.play();
      pausedByUs.clear();
    };
  }, [pathname]);
  useEffect(() => {
    // Anonymous visitors never download Supabase JS (225KB chunk);
    // only a browser holding an auth token needs the listener.
    let hasToken = false;
    try {
      hasToken = Object.keys(window.localStorage).some((k) => k.includes("auth-token"));
    } catch {
      /* private mode */
    }
    if (!hasToken) return;
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;
    void import("@/integrations/supabase/client")
      .then(({ supabase }) => {
        if (cancelled) return;
        unsubscribe = supabase.auth.onAuthStateChange((event) => {
          if (["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) router.invalidate();
        }).data.subscription.unsubscribe;
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [router]);
  // Admin/auth are ssr:false tools: the animated background's
  // reduced-motion/small-screen state differs between the SSR shell
  // and a phone's first client render (hydration mismatch), and it
  // only costs compositing there. Keep it on public pages only.
  const isToolRoute = pathname.startsWith("/admin") || pathname.startsWith("/auth");
  return (
    <QueryClientProvider client={queryClient}>
      {isToolRoute ? null : <BackgroundGlow />}
      {isToolRoute ? null : <ScrollChoreography />}
      <div id="main-content" className="relative z-[1]">
        <Outlet />
      </div>
    </QueryClientProvider>
  );
}
