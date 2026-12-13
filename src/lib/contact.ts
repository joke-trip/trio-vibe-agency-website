import { z } from "zod";

// Phone OR email is enough to reply — requiring both was needless friction.
// Each is validated only when provided; at least one must be present.
export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().max(160).refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "invalid email").default(""),
  phone: z.string().trim().max(24).refine((v) => v === "" || /^[+()\d\s-]{7,24}$/.test(v), "invalid phone").default(""),
  brand: z.string().trim().min(2).max(120),
  market: z.string().trim().min(2).max(80),
  service_needed: z.string().trim().min(2).max(400),
  budget_range: z.string().trim().min(1).max(80),
  message: z.string().trim().max(2000).default(""),
  company_website: z.string().max(0).optional().or(z.literal("")),
  turnstileToken: z.string().max(3000).optional(),
  startedAt: z.number().int().positive().optional(),
}).refine((v) => Boolean(v.email || v.phone), { message: "phone or email required", path: ["phone"] });
export type ContactInput = z.infer<typeof contactSchema>;

export const publicContactFields = ["name", "email", "phone", "brand", "market", "service_needed", "budget_range", "message"] as const;
