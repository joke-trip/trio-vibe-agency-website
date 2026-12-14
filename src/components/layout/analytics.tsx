import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import type { AnalyticsSettings } from "@/lib/content.types";
import { captureLeadSource, flushQueuedAnalytics, trackEvent, type FbqStub } from "@/lib/analytics";

// Measurement is prepared but NOT activated here: both systems load only
// when their ID is present in settings. With empty IDs (the current
// state) no script is added, no stub is installed and nothing is sent.
export function Analytics({ settings }: { settings: AnalyticsSettings }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  useEffect(() => {
    // Defer third-party analytics until the browser is idle so GA4/Meta
    // never compete with the hero (LCP) on first load.
    let cancelled = false;
    const load = () => {
      if (cancelled) return;
      if (settings.ga4_id && !document.getElementById("ga4-script")) {
        // Install the dataLayer/gtag stub before the script so calls
        // made while gtag.js downloads are queued, not lost.
        window.dataLayer = window.dataLayer || [];
        window.gtag =
          window.gtag ||
          function (...args: unknown[]) {
            window.dataLayer.push(args);
          };
        window.gtag("js", new Date());
        // send_page_view stays off: the page_view effect below is the
        // single source, so SPA route changes are counted once each.
        window.gtag("config", settings.ga4_id, { send_page_view: false });
        const script = document.createElement("script");
        script.id = "ga4-script";
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(settings.ga4_id)}`;
        document.head.appendChild(script);
      }
      if (settings.meta_pixel_id && !document.getElementById("meta-pixel-script")) {
        // Standard Meta Pixel stub, installed before fbevents.js: every
        // call (init first, then the queued PageView/Lead/custom events
        // flushed below) is kept in fbq.queue and replayed in order by
        // the real pixel once it loads. The previous stub discarded its
        // arguments, so init and every early event were silently lost.
        if (!window.fbq) {
          const fbq = function (...args: unknown[]) {
            if (fbq.callMethod) fbq.callMethod(...args);
            else fbq.queue.push(args);
          } as FbqStub;
          fbq.queue = [];
          fbq.loaded = true;
          fbq.version = "2.0";
          fbq.push = fbq;
          window.fbq = fbq;
          window._fbq = window._fbq || fbq;
        }
        window.fbq("init", settings.meta_pixel_id);
        const script = document.createElement("script");
        script.id = "meta-pixel-script";
        script.async = true;
        script.src = "https://connect.facebook.net/en_US/fbevents.js";
        document.head.appendChild(script);
      }
      // Flush after init/config so queued events (the first PageView
      // included) reach each system in the right order. Events for a
      // system that is still unconfigured stay queued, undelivered.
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
  useEffect(() => {
    // Lead attribution first-touch (UTM/click ids/referrer/landing
    // page) for the contact form. Runs regardless of GA4/Meta IDs:
    // it only writes sessionStorage, nothing is sent anywhere.
    captureLeadSource();
  }, [pathname]);
  useEffect(() => {
    // One page_view per route: GA4 receives page_location, page_title
    // and language; Meta receives the standard PageView (see
    // trackEvent). Before the idle load this is queued, not lost.
    trackEvent("page_view", {
      path: pathname,
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
      language: document.documentElement.lang || pathname.split("/").filter(Boolean)[0] || "",
    });
  }, [pathname]);
  return null;
}

declare global {
  interface Window {
    dataLayer: unknown[];
  }
}
