type AnalyticsEvent = "page_view" | "contact_submit" | "whatsapp_click" | "pdf_download" | "article_read";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackEvent(event: AnalyticsEvent, values: Record<string, string> = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", event, values);
  window.fbq?.("trackCustom", event, values);
}
