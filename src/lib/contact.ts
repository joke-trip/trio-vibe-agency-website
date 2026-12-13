import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().regex(/^[+()\d\s-]{7,24}$/),
  brand: z.string().trim().min(2).max(120),
  market: z.string().trim().min(2).max(80),
  service_needed: z.string().trim().min(2).max(120),
  budget_range: z.string().trim().min(1).max(80),
  message: z.string().trim().min(10).max(2000),
  company_website: z.string().max(0).optional().or(z.literal("")),
  turnstileToken: z.string().max(3000).optional(),
  startedAt: z.number().int().positive().optional(),
});
export type ContactInput = z.infer<typeof contactSchema>;

export const publicContactFields = ["name", "email", "phone", "brand", "market", "service_needed", "budget_range", "message"] as const;
