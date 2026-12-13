import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, HeadContent, Scripts, useRouterState, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import appCss from "../styles.css?url";
import { BackgroundGlow } from "@/components/layout/background-glow";

function NotFoundComponent() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const lang = pathname.startsWith("/ar") ? "ar" : "en";
  return <main className="grid min-h-screen place-items-center bg-background px-6 text-center"><div><p className="font-display text-9xl text-primary">404</p><h1 className="mt-5 font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">{lang === "en" ? "This page moved on." : "هذه الصفحة غير موجودة."}</h1><p className="mt-4 text-muted-foreground">{lang === "en" ? "The work and insights are still here." : "الأعمال والرؤى ما زالت هنا."}</p><Link to="/$lang" params={{ lang }} className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 text-primary-foreground">{lang === "en" ? "Back to Trio Vibe" : "العودة إلى Trio Vibe"}</Link></div></main>;
}

function ErrorComponent({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return <main className="grid min-h-screen place-items-center bg-background px-6 text-center"><div className="max-w-lg"><p className="eyebrow">Trio Vibe</p><h1 className="mt-4 font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">The content could not load.</h1><p className="mt-5 leading-7 text-muted-foreground">Please try again. If the content service is offline, no placeholder copy is shown in its place.</p><div className="mt-8 flex justify-center gap-3"><button onClick={() => { router.invalidate(); reset(); }} className="rounded-full bg-primary px-6 py-3 text-primary-foreground">Try again</button><a href="/en" className="rounded-full border border-border px-6 py-3">Home</a></div></div></main>;
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [{ charSet: "utf-8" }, { name: "viewport", content: "width=device-width, initial-scale=1" }, { property: "og:site_name", content: "Trio Vibe" }],
    links: [
      { rel: "stylesheet", href: appCss }, { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" }, { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Changa:wght@500;600;700;800&family=Fraunces:ital,opsz,wght@1,9..144,400;1,9..144,600&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Readex+Pro:wght@500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const arabic = pathname.startsWith("/ar");
  return <html lang={arabic ? "ar" : "en"} dir={arabic ? "rtl" : "ltr"} suppressHydrationWarning><head><HeadContent /></head><body><div className="loading-screen" aria-hidden="true"><span className="loading-halo" /><span className="loading-inner"><span className="font-display text-4xl font-bold text-primary">Trio Vibe</span><span className="loading-flare" /></span><span className="loading-bar"><i /></span></div>{children}<Scripts /></body></html>;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup: (() => void) | undefined;
    import("lenis").then(({ default: Lenis }) => {
      const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
      let frame = 0;
      const raf = (time: number) => { lenis.raf(time); frame = requestAnimationFrame(raf); };
      frame = requestAnimationFrame(raf);
      cleanup = () => { cancelAnimationFrame(frame); lenis.destroy(); };
    }).catch(() => undefined);
    return () => cleanup?.();
  }, []);
  useEffect(() => supabase.auth.onAuthStateChange((event) => {
    if (["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) router.invalidate();
  }).data.subscription.unsubscribe, [router]);
  return <QueryClientProvider client={queryClient}><BackgroundGlow /><div className="relative z-[1]"><Outlet /></div></QueryClientProvider>;
}
