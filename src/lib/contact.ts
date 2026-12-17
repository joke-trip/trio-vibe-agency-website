import { z } from "zod";

// Phone OR email is enough to reply — requiring both was needless friction.
// Each is validated only when provided; at least one must be present.
//
// Brand and budget are required on the normal project path, but optional
// on the diagnostic path (intent=diagnostic): someone booking a
// diagnostic may not have a brand or a budget yet, and forcing both was
// blocking exactly the people the diagnostic exists for. When provided
// they are still validated the same way.
// Lead attribution captured from the landing URL (see captureLeadSource
// in analytics.ts). Every field is optional and length-capped: a lead
// must never fail validation because a tracking parameter was long or
// absent. `intent` stays a top-level field because it also drives the
// diagnostic validation rules below.
// Truncate rather than reject: click ids (fbclid especially) can run
// long, and an over-long tracking value must never lose the lead.
const attributionField = (max: number) =>
  z
    .string()
    .trim()
    .optional()
    .default("")
    .transform((v) => v.slice(0, max));
export const leadSourceSchema = z.object({
  utm_source: attributionField(200),
  utm_medium: attributionField(200),
  utm_campaign: attributionField(200),
  utm_term: attributionField(200),
  utm_content: attributionField(200),
  gclid: attributionField(500),
  fbclid: attributionField(500),
  referrer: attributionField(1000),
  landing_page: attributionField(1000),
});
export type LeadSource = z.infer<typeof leadSourceSchema>;

export const contactSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z
      .string()
      .trim()
      .max(160)
      .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "invalid email")
      .default(""),
    phone: z
      .string()
      .trim()
      .max(24)
      .refine((v) => v === "" || /^[+()\d\s-]{7,24}$/.test(v), "invalid phone")
      .default(""),
    brand: z.string().trim().max(120).default(""),
    market: z.string().trim().min(2).max(80),
    service_needed: z.string().trim().min(2).max(400),
    budget_range: z.string().trim().max(80).default(""),
    // Message is optional: empty or short is fine, only the 2000-char
    // ceiling applies. The old database check (10–2000) rejected
    // empty/short messages at save time even though the form calls
    // the field optional; db/contact-message-length.sql relaxes the
    // column to match, and the server retries with the attribution
    // block until that SQL has been applied manually.
    message: z.string().trim().max(2000, "message too long (max 2000 characters)").default(""),
    // Which path the form was opened on. Only "diagnostic" relaxes the
    // brand/budget requirement; anything else keeps full validation.
    intent: z.enum(["diagnostic", "project"]).optional(),
    // Client-generated deduplication id shared by the stored lead,
    // the notification webhook and the (dormant) GA4/Meta lead
    // events, so a future server-side CAPI event can dedupe against
    // the browser Lead instead of double-counting.
    event_id: z.string().trim().max(100).optional(),
    lead_source: leadSourceSchema.optional(),
    // Honeypot: accept a value at validation so the handler can
    // silently drop bot submissions instead of erroring visibly.
    company_website: z.string().max(200).optional().or(z.literal("")),
    // Reply consent ticked in the form; the server stamps the time.
    // Marketing/measurement consent is separate and not collected here.
    consent: z.boolean().optional(),
    consent_version: z.string().trim().max(40).optional(),
    turnstileToken: z.string().max(3000).optional(),
    startedAt: z.number().int().positive().optional(),
  })
  .superRefine((v, ctx) => {
    if (!v.email && !v.phone)
      ctx.addIssue({ code: "custom", message: "phone or email required", path: ["phone"] });
    const diagnostic = v.intent === "diagnostic";
    if (v.brand.length < 2 && (!diagnostic || v.brand.length === 1))
      ctx.addIssue({ code: "custom", message: "brand required", path: ["brand"] });
    if (!v.budget_range && !diagnostic)
      ctx.addIssue({ code: "custom", message: "budget required", path: ["budget_range"] });
  })
  .transform((v) =>
    v.intent === "diagnostic"
      ? {
          ...v,
          // contact_submissions still has NOT NULL / length checks on
          // these columns, so an omitted diagnostic brand/budget is
          // stored as an explicit "not provided" marker (and the
          // existing not-sure budget), never as an invented value.
          // Relaxing the columns themselves needs a migration, which
          // is outside this file.
          brand: v.brand || "غير مُدخلة / Not provided",
          budget_range: v.budget_range || "not-sure",
        }
      : v,
  );
export type ContactInput = z.infer<typeof contactSchema>;

export const publicContactFields = [
  "name",
  "email",
  "phone",
  "brand",
  "market",
  "service_needed",
  "budget_range",
  "message",
] as const;

// contact_submissions only has a dedicated utm_source column today —
// there are no intent / utm_medium / utm_campaign / utm_term /
// utm_content / gclid / fbclid / referrer / landing_page columns and
// no metadata jsonb column (verified against the migrations and the
// generated Supabase types). Until a migration adds those columns, the
// full attribution is appended to the stored message as a labelled
// block so nothing is lost and the insert cannot break on a missing
// column. utm_source is additionally written to its real column.
// When the columns land, store the fields there and drop this block.
const LEAD_SOURCE_LABELS: [keyof LeadSource, string][] = [
  ["utm_source", "utm_source"],
  ["utm_medium", "utm_medium"],
  ["utm_campaign", "utm_campaign"],
  ["utm_term", "utm_term"],
  ["utm_content", "utm_content"],
  ["gclid", "gclid"],
  ["fbclid", "fbclid"],
  ["referrer", "referrer"],
  ["landing_page", "landing_page"],
];

export function formatLeadSourceBlock(
  intent: "diagnostic" | "project" | undefined,
  leadSource: LeadSource | undefined,
): string {
  const lines = [`intent: ${intent ?? "project"}`];
  for (const [key, label] of LEAD_SOURCE_LABELS) {
    const value = leadSource?.[key]?.trim();
    if (value) lines.push(`${label}: ${value}`);
  }
  return `— Lead source / مصدر الليد —\n${lines.join("\n")}`;
}

// The DB caps message at 2000 chars (check constraint + RLS policy).
// The attribution block is kept whole; the visitor's own text is the
// part that gets trimmed, with an ellipsis marking the cut.
export function appendLeadSource(message: string, block: string, maxLength = 2000): string {
  const own = message.trim();
  if (!own) return block.slice(0, maxLength);
  const separator = "\n\n";
  const room = maxLength - block.length - separator.length;
  if (room <= 0) return block.slice(0, maxLength);
  const kept = own.length > room ? `${own.slice(0, Math.max(0, room - 1)).trimEnd()}…` : own;
  return `${kept}${separator}${block}`;
}

/**
 * service_needed is capped at 400 chars (schema + DB check), but the form
 * now offers all 42 services — ticking many would overflow and fail the
 * whole lead. Pack as many titles as fit into service_needed and return
 * the rest as overflow for the message, so nothing the visitor chose is
 * lost and validation still passes.
 */
export function packServiceNeeded(
  titles: string[],
  maxLength = 400,
): { service_needed: string; overflow: string[] } {
  const separator = "، ";
  const kept: string[] = [];
  const overflow: string[] = [];
  let length = 0;
  for (const title of titles) {
    const extra = (kept.length ? separator.length : 0) + title.length;
    if (!overflow.length && length + extra <= maxLength) {
      kept.push(title);
      length += extra;
    } else {
      overflow.push(title);
    }
  }
  return { service_needed: kept.join(separator), overflow };
}
