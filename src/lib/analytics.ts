type AnalyticsEvent =
  | "page_view"
  | "contact_form_start"
  | "contact_form_step_complete"
  | "contact_submit"
  | "whatsapp_click"
  | "pricing_plan_click"
  | "case_study_open"
  | "diagnostic_click"
  | "pdf_download"
  | "article_read";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    __tvAnalyticsQueue?: [AnalyticsEvent, Record<string, string | number>][];
  }
}

export function trackEvent(event: AnalyticsEvent, values: Record<string, string | number> = {}) {
  if (typeof window === "undefined") return;
  // Analytics scripts load at idle (off the LCP path); queue early events
  // so page_view / first clicks are not lost, capped to stay tiny.
  if (!window.gtag && !window.fbq) {
    const queue = window.__tvAnalyticsQueue ?? (window.__tvAnalyticsQueue = []);
    if (queue.length < 20) queue.push([event, values]);
    return;
  }
  window.gtag?.("event", event, values);
  window.fbq?.("trackCustom", event, values);
}

export function flushQueuedAnalytics() {
  if (typeof window === "undefined") return;
  const queue = window.__tvAnalyticsQueue ?? [];
  window.__tvAnalyticsQueue = [];
  for (const [event, values] of queue) trackEvent(event, values);
}
