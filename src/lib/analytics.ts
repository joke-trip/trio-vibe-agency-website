type AnalyticsEvent = "page_view" | "contact_form_start" | "contact_form_step_complete" | "contact_submit" | "whatsapp_click" | "pricing_plan_click" | "case_study_open" | "diagnostic_click" | "pdf_download" | "article_read";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackEvent(event: AnalyticsEvent, values: Record<string, string | number> = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", event, values);
  window.fbq?.("trackCustom", event, values);
}
