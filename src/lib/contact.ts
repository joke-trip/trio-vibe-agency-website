import { z } from "zod";

// Phone OR email is enough to reply — requiring both was needless friction.
// Each is validated only when provided; at least one must be present.
//
// Brand and budget are required on the normal project path, but optional
// on the diagnostic path (intent=diagnostic): someone booking a
// diagnostic may not have a brand or a budget yet, and forcing both was
// blocking exactly the people the diagnostic exists for. When provided
// they are still validated the same way.
export const contactSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().max(160).refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "invalid email").default(""),
    phone: z.string().trim().max(24).refine((v) => v === "" || /^[+()\d\s-]{7,24}$/.test(v), "invalid phone").default(""),
    brand: z.string().trim().max(120).default(""),
    market: z.string().trim().min(2).max(80),
    service_needed: z.string().trim().min(2).max(400),
    budget_range: z.string().trim().max(80).default(""),
    message: z.string().trim().max(2000).default(""),
    // Which path the form was opened on. Only "diagnostic" relaxes the
    // brand/budget requirement; anything else keeps full validation.
    intent: z.enum(["diagnostic", "project"]).optional(),
    company_website: z.string().max(0).optional().or(z.literal("")),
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

export const publicContactFields = ["name", "email", "phone", "brand", "market", "service_needed", "budget_range", "message"] as const;
