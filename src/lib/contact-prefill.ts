// Structured hand-off from the budget calculator (and plan cards) to the
// contact form. The calculator sends discrete params — service, market,
// budget, scope, timeline, plan — so the form can pre-select the real
// service/market/budget controls instead of only dropping text into the
// message textarea. The human-readable summary rides along as `summary`
// and still lands in the message as a supplement, never as the only fill.

export type ContactPrefill = {
  service?: string | undefined;
  market?: string | undefined;
  budget?: string | undefined;
  scope?: string | undefined;
  timeline?: string | undefined;
  plan?: string | undefined;
  intent?: string | undefined;
  summary?: string | undefined;
};

const SERVICES = ["brand", "content", "performance", "full", "strategy", "web"];
const MARKETS = ["EG", "SA", "AE"];
const SCOPES = ["starter", "ongoing", "scale"];
const TIMELINES = ["one-time", "monthly", "unsure"];
const PLANS = ["launch", "growth", "partner"];
const INTENTS = ["diagnostic"];

// Calculator budget codes -> contact-form budget values.
export const BUDGET_TO_FORM: Record<string, string> = {
  low: "lean",
  lean: "lean",
  mid: "mid",
  high: "advanced",
  advanced: "advanced",
  "not-sure": "not-sure",
};

// Calculator market codes -> contact-form market labels, per language.
export const MARKET_LABELS: Record<string, { en: string; ar: string }> = {
  EG: { en: "Egypt", ar: "مصر" },
  SA: { en: "Saudi Arabia", ar: "السعودية" },
  AE: { en: "UAE", ar: "الإمارات" },
};

// Calculator service -> capability titles to pre-check in the form
// (matched against title_en or title_ar; "full" checks one core
// capability per discipline). If a title is missing from the DB rows the
// form falls back to the first capability of that discipline.
export const SERVICE_CAPABILITIES: Record<string, { discipline: string; titles: string[] }[]> = {
  strategy: [
    {
      discipline: "Strategy",
      titles: ["Marketing Strategy", "استراتيجية التسويق", "أبحاث السوق والمنافسين"],
    },
  ],
  web: [{ discipline: "Web", titles: ["Website Design & Development", "تصميم وتطوير المواقع"] }],
  brand: [{ discipline: "Brand", titles: ["Brand Identity", "الهوية البصرية"] }],
  content: [
    {
      discipline: "Content",
      titles: [
        "Content Creation",
        "صناعة المحتوى",
        "Social Media Management",
        "إدارة السوشيال ميديا",
      ],
    },
  ],
  performance: [
    {
      discipline: "Performance",
      titles: [
        "Media Buying",
        "الميديا باينج",
        "ميديا باينج",
        "شراء الإعلانات",
        "Paid Advertising",
        "الإعلانات المدفوعة",
      ],
    },
  ],
  full: [
    { discipline: "Brand", titles: ["Brand Identity", "الهوية البصرية"] },
    { discipline: "Content", titles: ["Content Creation", "صناعة المحتوى"] },
    {
      discipline: "Performance",
      titles: ["Media Buying", "الميديا باينج", "ميديا باينج", "شراء الإعلانات"],
    },
  ],
};

const pick = (value: string | undefined, allowed: string[]) =>
  value && allowed.includes(value) ? value : undefined;

/** Validate raw search params into a safe prefill (unknown codes dropped). */
export function parseContactPrefill(raw: ContactPrefill): ContactPrefill {
  const summary = (raw.summary ?? "").trim().slice(0, 500);
  // Legacy links stuffed the whole summary (or a bare code) into ?budget=.
  const legacyBudget =
    raw.budget && BUDGET_TO_FORM[raw.budget.toLowerCase()] ? raw.budget.toLowerCase() : undefined;
  const legacySummary =
    !summary && raw.budget && !legacyBudget ? raw.budget.trim().slice(0, 500) : "";
  // Legacy internal-code summaries (brand · EG · starter · low) never
  // reach the client as message text.
  const looksLikeCodes = /^[a-z0-9\-·\s]+$/i.test(legacySummary) && legacySummary.includes("·");
  return {
    service: pick(raw.service, SERVICES),
    market: pick(raw.market, MARKETS),
    budget: legacyBudget,
    scope: pick(raw.scope, SCOPES),
    timeline: pick(raw.timeline, TIMELINES),
    plan: pick(raw.plan, PLANS),
    intent: pick(raw.intent, INTENTS),
    summary: summary || (looksLikeCodes ? "" : legacySummary) || undefined,
  };
}

/** Build the /contact href the calculator and plan cards link to. */
export function contactHref(lang: string, prefill: ContactPrefill): string {
  const params = new URLSearchParams();
  for (const key of [
    "service",
    "market",
    "scope",
    "timeline",
    "budget",
    "plan",
    "intent",
  ] as const) {
    const value = prefill[key];
    if (value) params.set(key, value);
  }
  // The free-text summary made contact URLs hundreds of characters
  // (article/case titles, URL-encoded Arabic) on every page that links
  // to contact. Structured codes already pre-fill the form, so the
  // summary only rides along when it is the sole hand-off (the typed
  // goal box), capped short. parseContactPrefill still accepts legacy
  // summary links.
  if (!params.size && prefill.summary) params.set("summary", prefill.summary.trim().slice(0, 120));
  const query = params.toString();
  return `/${lang}/contact${query ? `?${query}` : ""}`;
}
