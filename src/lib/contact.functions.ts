import { createServerFn } from "@tanstack/react-start";
import { createHash } from "node:crypto";
import { getRequestIP } from "@tanstack/react-start/server";
import { appendLeadSource, contactSchema, formatLeadSourceBlock } from "./contact";
import { createPublicClient } from "./public-client.server";

// `code` lets the form react precisely: turnstile_* keeps the visitor
// on the form with a clear security-check error (and a widget reset),
// while rate_limited / save_failed fall back to the WhatsApp/email
// popout so the brief is never lost.
export const submitBrief = createServerFn({ method: "POST" })
  .inputValidator(contactSchema)
  .handler(async ({ data }) => {
    if (data.company_website) return { ok: true as const };
    if (data.startedAt && Date.now() - data.startedAt < 1500) return { ok: true as const };
    const secret = process.env["TURNSTILE_SECRET_KEY"];
    if (secret) {
      if (!data.turnstileToken) return { ok: false as const, code: "turnstile_missing" as const, message: "Please complete the security check." };
      const body = new URLSearchParams({ secret, response: data.turnstileToken });
      const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body,
      });
      const result = await verification.json() as { success?: boolean };
      if (!verification.ok || !result.success) return { ok: false as const, code: "turnstile_failed" as const, message: "Please try the security check again." };
    }
    const identity = `${getRequestIP({ xForwardedFor: true }) ?? "unknown"}|${new Date().toISOString().slice(0, 13)}`;
    const key = createHash("sha256").update(identity).digest("hex");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: allowed, error: throttleError } = await supabaseAdmin.rpc("consume_contact_rate_limit", { p_key: key, p_limit: 5 });
    if (throttleError || !allowed) return { ok: false as const, code: "rate_limited" as const, message: "Please wait before sending another brief." };
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    // Lead attribution: utm_source has a real column; intent and the
    // remaining UTM/click-id/referrer/landing fields have no columns
    // yet, so they are appended to the stored message as a labelled
    // block (see formatLeadSourceBlock in contact.ts) instead of
    // breaking the insert on unknown columns.
    const storedMessage = appendLeadSource(data.message, formatLeadSourceBlock(data.intent, data.lead_source));
    const { error } = await client.from("contact_submissions").insert({
      name: data.name, email: data.email, phone: data.phone, brand: data.brand, market: data.market, service_needed: data.service_needed,
      budget_range: data.budget_range, message: storedMessage,
      utm_source: data.lead_source?.utm_source || null,
    });
    if (error) return { ok: false as const, code: "save_failed" as const, message: "We couldn't save your brief. Please try WhatsApp instead." };
    const webhook = process.env["CONTACT_NOTIFICATION_WEBHOOK"];
    if (webhook) {
      await fetch(webhook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ event: "new_brief", name: data.name, email: data.email, phone: data.phone, market: data.market, service_needed: data.service_needed, budget_range: data.budget_range, intent: data.intent ?? "project", lead_source: data.lead_source ?? null }) }).catch(() => undefined);
    }
    return { ok: true as const };
  });
