import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import type { AnalyticsSettings } from "@/lib/content.types";
import { flushQueuedAnalytics, trackEvent } from "@/lib/analytics";

export function Analytics({ settings }: { settings: AnalyticsSettings }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  useEffect(() => {
    // Defer third-party analytics until the browser is idle so GA4/Meta
    // never compete with the hero (LCP) on first load.
    let cancelled = false;
    const load = () => {
      if (cancelled) return;
      if (settings.ga4_id && !document.getElementById("ga4-script")) {
        const script = document.createElement("script");
        script.id = "ga4-script";
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(settings.ga4_id)}`;
        document.head.appendChild(script);
        window.dataLayer = window.dataLayer || [];
        window.gtag = function (...args: unknown[]) {
          window.dataLayer.push(args);
        };
        window.gtag("js", new Date());
        window.gtag("config", settings.ga4_id, { send_page_view: false });
      }
      if (settings.meta_pixel_id && !document.getElementById("meta-pixel-script")) {
        const script = document.createElement("script");
        script.id = "meta-pixel-script";
        script.async = true;
        script.src = "https://connect.facebook.net/en_US/fbevents.js";
        document.head.appendChild(script);
        window.fbq =
          window.fbq ||
          function (...args: unknown[]) {
            void args;
          };
        window.fbq("init", settings.meta_pixel_id);
      }
      flushQueuedAnalytics();
    };
    const idle = window.requestIdleCallback?.(load, { timeout: 3000 });
    const timer = idle === undefined ? window.setTimeout(load, 1800) : undefined;
    return () => {
      cancelled = true;
      if (idle !== undefined) window.cancelIdleCallback?.(idle);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [settings.ga4_id, settings.meta_pixel_id]);
  useEffect(() => trackEvent("page_view", { path: pathname }), [pathname]);
  return null;
}

declare global {
  interface Window {
    dataLayer: unknown[];
  }
}
