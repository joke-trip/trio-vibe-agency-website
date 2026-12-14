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

type AnalyticsValues = Record<string, string | number>;

// One queued event, with a pending flag per measurement system. GA4 and
// Meta load independently (and either may be unconfigured), so an event
// delivered to one system must stay queued for the other instead of
// being dropped just because the first system was ready earlier.
type QueuedAnalyticsEvent = {
  event: AnalyticsEvent;
  values: AnalyticsValues;
  gaPending: boolean;
  metaPending: boolean;
};

// Standard Meta Pixel stub shape: calls made before fbevents.js loads
// are kept in `queue` and replayed by the real pixel, in order.
export type FbqStub = ((...args: unknown[]) => void) & {
  queue: unknown[][];
  callMethod?: ((...args: unknown[]) => void) | undefined;
  loaded: boolean;
  version: string;
  push: FbqStub;
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: FbqStub;
    _fbq?: FbqStub;
    __tvAnalyticsQueue?: QueuedAnalyticsEvent[];
  }
}

const QUEUE_LIMIT = 20;

// GA4 page_view needs the full page context, captured when the event
// happens (not when a queued event is flushed, possibly on a later page).
function withPageContext(event: AnalyticsEvent, values: AnalyticsValues): AnalyticsValues {
  if (event !== "page_view") return values;
  const language =
    (typeof values["language"] === "string" && values["language"]) ||
    document.documentElement.lang ||
    window.location.pathname.split("/").filter(Boolean)[0] ||
    "";
  return {
    ...values,
    page_path: values["page_path"] ?? values["path"] ?? window.location.pathname,
    page_location: values["page_location"] ?? window.location.href,
    page_title: values["page_title"] ?? document.title,
    ...(language ? { language } : {}),
  };
}

function sendToGa(event: AnalyticsEvent, values: AnalyticsValues): boolean {
  if (!window.gtag) return false;
  window.gtag("event", event, values);
  return true;
}

function sendToMeta(event: AnalyticsEvent, values: AnalyticsValues): boolean {
  if (!window.fbq) return false;
  // Standard Meta events where one exists: PageView for page views and
  // Lead for a successfully submitted contact form. Everything else
  // stays a custom event under its existing name.
  if (event === "page_view") window.fbq("track", "PageView");
  else if (event === "contact_submit") window.fbq("track", "Lead", values);
  else window.fbq("trackCustom", event, values);
  return true;
}

export function trackEvent(event: AnalyticsEvent, values: AnalyticsValues = {}) {
  if (typeof window === "undefined") return;
  // Analytics scripts load at idle (off the LCP path); queue early events
  // so page_view / first clicks are not lost, capped to stay tiny. With
  // no GA4/Pixel IDs configured nothing ever loads and this stays inert:
  // events only sit in the capped in-memory queue, nothing is sent.
  const enriched = withPageContext(event, values);
  const gaPending = !sendToGa(event, enriched);
  const metaPending = !sendToMeta(event, enriched);
  if (!gaPending && !metaPending) return;
  const queue = window.__tvAnalyticsQueue ?? (window.__tvAnalyticsQueue = []);
  if (queue.length < QUEUE_LIMIT) queue.push({ event, values: enriched, gaPending, metaPending });
}

export function flushQueuedAnalytics() {
  if (typeof window === "undefined") return;
  const queue = window.__tvAnalyticsQueue ?? [];
  // Deliver each event to whichever systems are ready now and keep it
  // queued for any system that is not, so flushing early (or with only
  // one system configured) never loses the other system's copy.
  window.__tvAnalyticsQueue = queue.filter((queued) => {
    if (queued.gaPending) queued.gaPending = !sendToGa(queued.event, queued.values);
    if (queued.metaPending) queued.metaPending = !sendToMeta(queued.event, queued.values);
    return queued.gaPending || queued.metaPending;
  });
}
