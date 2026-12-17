import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { RouteLink as Link } from "@/components/ui/internal-link";
import type { AnalyticsSettings } from "@/lib/content.types";
import {
  captureLeadSource,
  flushQueuedAnalytics,
  readAnalyticsConsent,
  trackEvent,
  writeAnalyticsConsent,
  type AnalyticsConsent,
  type FbqStub,
} from "@/lib/analytics";

// Measurement is prepared but NOT activated here: both systems load only
// when their ID is present in settings AND the visitor has granted
// consent. With empty IDs (the current, owner-ordered state) no script
// is added, no stub is installed, no consent banner shows and nothing
// is sent. Cloudflare/GA4/Meta Pixel activation stays stopped until
// the owner orders it after the site is stabilised.
export function Analytics({ settings }: { settings: AnalyticsSettings }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const configured = Boolean(settings.ga4_id || settings.meta_pixel_id);
  const [consent, setConsent] = useState<AnalyticsConsent>("unknown");
  const [consentReady, setConsentReady] = useState(false);
  useEffect(() => {
    setConsent(readAnalyticsConsent());
    setConsentReady(true);
  }, []);
  useEffect(() => {
    if (!configured || consent !== "granted") return;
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
        // Consent Mode: denied by default, granted only by the
        // visitor's explicit choice above, before config.
        window.gtag("consent", "default", {
          ad_storage: "denied",
          analytics_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied",
        });
        window.gtag("consent", "update", {
          ad_storage: "granted",
          analytics_storage: "granted",
          ad_user_data: "granted",
          ad_personalization: "granted",
        });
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
        // call (consent, init, then the queued PageView/Lead/custom
        // events flushed below) is kept in fbq.queue and replayed in
        // order by the real pixel once it loads.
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
        window.fbq("consent", "grant");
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
  }, [configured, consent, settings.ga4_id, settings.meta_pixel_id]);
  useEffect(() => {
    // Lead attribution first-touch (UTM/click ids/referrer/landing
    // page) for the contact form. Runs regardless of GA4/Meta IDs:
    // it only writes sessionStorage, nothing is sent anywhere.
    captureLeadSource();
  }, [pathname]);
  useEffect(() => {
    // One page_view per route: GA4 receives page_location, page_title
    // and language; Meta receives the standard PageView (see
    // trackEvent). Before consent/load this is queued, not sent; a
    // denial drops it (see writeAnalyticsConsent).
    trackEvent("page_view", {
      path: pathname,
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
      language: document.documentElement.lang || pathname.split("/").filter(Boolean)[0] || "",
    });
  }, [pathname]);

  if (!configured || !consentReady || consent !== "unknown") return null;
  const ar = pathname.startsWith("/ar");
  const choose = (next: "granted" | "denied") => {
    writeAnalyticsConsent(next);
    setConsent(next);
  };
  return (
    <div
      role="region"
      aria-label={ar ? "موافقة القياس" : "Measurement consent"}
      className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-xl rounded-2xl border border-border bg-card/95 p-4 shadow-2xl backdrop-blur sm:inset-x-6 sm:bottom-6"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <p className="text-sm leading-6 text-muted-foreground">
        {ar
          ? "نستخدم قياس الزيارات والإعلانات لفهم ما يفيد العملاء. تقدر توافق أو ترفض، والموقع يشتغل في الحالتين."
          : "We use visit and ads measurement to understand what helps clients. You can accept or decline; the site works either way."}{" "}
        <Link
          to="/$lang/privacy"
          params={{ lang: ar ? "ar" : "en" }}
          className="font-semibold text-primary underline underline-offset-4"
        >
          {ar ? "سياسة الخصوصية" : "Privacy policy"}
        </Link>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => choose("granted")}
          className="min-h-11 rounded-full px-5 font-semibold btn-primary"
        >
          {ar ? "موافق" : "Accept"}
        </button>
        <button
          type="button"
          onClick={() => choose("denied")}
          className="min-h-11 rounded-full px-5 font-semibold btn-secondary"
        >
          {ar ? "رفض" : "Decline"}
        </button>
      </div>
    </div>
  );
}

declare global {
  interface Window {
    dataLayer: unknown[];
  }
}
