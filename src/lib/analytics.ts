type AnalyticsEvent =
  | "page_view"
  | "contact_form_start"
  | "contact_form_step_complete"
  | "contact_submit"
  // GA4's standard recommended event for a successfully submitted lead
  // form; Meta's equivalent standard event is Lead (see sendToMeta).
  | "generate_lead"
  | "whatsapp_click"
  | "social_click"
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
  // Lead fires once, from generate_lead; the legacy contact_submit
  // event stays a custom event so the pair never double-counts.
  else if (event === "generate_lead") {
    // eventID lets a future server-side CAPI Lead dedupe against
    // this browser Lead. CAPI itself stays off until the owner
    // activates measurement and provides its secrets.
    const eventId = typeof values["event_id"] === "string" ? values["event_id"] : undefined;
    window.fbq("track", "Lead", values, eventId ? { eventID: eventId } : undefined);
  } else window.fbq("trackCustom", event, values);
  return true;
}

// --- Measurement consent --------------------------------------------------
// Dormant until GA4/Meta IDs are configured (owner decision: both stay
// off until the site is stabilised). When IDs exist, scripts load only
// after an explicit grant; a denial drops queued events and nothing is
// sent. The choice is stored locally, never transmitted by this code.
export type AnalyticsConsent = "granted" | "denied" | "unknown";
const CONSENT_STORAGE_KEY = "tv_analytics_consent";

export function readAnalyticsConsent(): AnalyticsConsent {
  if (typeof window === "undefined") return "unknown";
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : "unknown";
  } catch {
    return "unknown";
  }
}

export function writeAnalyticsConsent(consent: "granted" | "denied") {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, consent);
  } catch {
    /* storage unavailable: consent applies to this page only */
  }
  if (consent === "denied") window.__tvAnalyticsQueue = [];
}

export function trackEvent(event: AnalyticsEvent, values: AnalyticsValues = {}) {
  if (typeof window === "undefined") return;
  if (readAnalyticsConsent() === "denied") return;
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

// --- Lead attribution ---------------------------------------------------
// First-touch capture of where a lead came from, kept in sessionStorage
// so UTM/click-id parameters survive SPA navigation from the landing
// page to the contact form (they are usually gone from the URL by the
// time the form is submitted). This is independent of GA4/Meta: it
// runs and is stored with the lead even while both are unconfigured.
// Field names mirror leadSourceSchema in contact.ts, which validates
// and length-caps everything again on the server.
export type LeadSourceValues = {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term: string;
  utm_content: string;
  gclid: string;
  fbclid: string;
  referrer: string;
  landing_page: string;
};

const LEAD_SOURCE_STORAGE_KEY = "tv_lead_source";
const LEAD_SOURCE_PARAM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
] as const;

const emptyLeadSource = (): LeadSourceValues => ({
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  utm_term: "",
  utm_content: "",
  gclid: "",
  fbclid: "",
  referrer: "",
  landing_page: "",
});

function leadSourceFromCurrentUrl(): LeadSourceValues {
  const values = emptyLeadSource();
  const params = new URLSearchParams(window.location.search);
  for (const key of LEAD_SOURCE_PARAM_KEYS) values[key] = (params.get(key) ?? "").trim();
  // Referrer: origin + path only, never its query string.
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    values.referrer = ref ? `${ref.origin}${ref.pathname}` : "";
  } catch {
    values.referrer = "";
  }
  // Landing page: path + allowlisted campaign params only, so no
  // stray token or personal parameter is stored with the lead.
  const kept = new URLSearchParams();
  for (const key of LEAD_SOURCE_PARAM_KEYS) if (values[key]) kept.set(key, values[key]);
  const qs = kept.toString();
  values.landing_page = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  return values;
}

const hasCampaignParams = (values: LeadSourceValues) =>
  LEAD_SOURCE_PARAM_KEYS.some((key) => values[key]);

export function readLeadSource(): LeadSourceValues {
  if (typeof window === "undefined") return emptyLeadSource();
  let stored = emptyLeadSource();
  try {
    const raw = window.sessionStorage.getItem(LEAD_SOURCE_STORAGE_KEY);
    if (raw) stored = { ...emptyLeadSource(), ...(JSON.parse(raw) as Partial<LeadSourceValues>) };
  } catch {
    /* storage unavailable: fall through to the current URL */
  }
  // Parameters on the current URL (e.g. the visitor landed straight on
  // the contact page from an ad) win over the stored first touch.
  const current = leadSourceFromCurrentUrl();
  if (!hasCampaignParams(current)) {
    return {
      ...stored,
      landing_page: stored.landing_page || current.landing_page,
      referrer: stored.referrer || current.referrer,
    };
  }
  const merged = { ...stored };
  for (const key of LEAD_SOURCE_PARAM_KEYS) if (current[key]) merged[key] = current[key];
  merged.referrer = current.referrer || stored.referrer;
  merged.landing_page = current.landing_page;
  return merged;
}

// Called from the layout on every route: records the first touch of
// the session, and refreshes it when a later arrival carries fresh
// campaign parameters (a new ad click in the same session).
export function captureLeadSource() {
  if (typeof window === "undefined") return;
  try {
    const current = leadSourceFromCurrentUrl();
    const existing = window.sessionStorage.getItem(LEAD_SOURCE_STORAGE_KEY);
    if (existing && !hasCampaignParams(current)) return;
    window.sessionStorage.setItem(LEAD_SOURCE_STORAGE_KEY, JSON.stringify(readLeadSource()));
  } catch {
    /* storage unavailable (private mode etc.): form still reads the URL */
  }
}
