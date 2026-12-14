import { createServerFn } from "@tanstack/react-start";
import { createHash } from "node:crypto";
import { getRequestIP } from "@tanstack/react-start/server";
import { contactSchema } from "./contact";
import { createPublicClient } from "./public-client.server";
import { describeError } from "./log-error";

export const submitBrief = createServerFn({ method: "POST" })
  .inputValidator(contactSchema)
  .handler(async ({ data }) => {
    if (data.company_website) return { ok: true as const };
    if (data.startedAt && Date.now() - data.startedAt < 1500) return { ok: true as const };
    const secret = process.env["TURNSTILE_SECRET_KEY"];
    if (secret) {
      if (!data.turnstileToken) {
        // The form never sends a token: contact-form.tsx builds its payload
        // without turnstileToken. If this line appears in the log, the secret
        // is set and every brief is being refused.
        console.error("[contact] Turnstile secret is set but the form sent no token; every brief will be refused.");
        return { ok: false as const, message: "Please complete the security check." };
      }
      const body = new URLSearchParams({ secret, response: data.turnstileToken });
      const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body,
      });
      const result = await verification.json() as { success?: boolean };
      if (!verification.ok || !result.success) return { ok: false as const, message: "Please try the security check again." };
    }
    const identity = `${getRequestIP({ xForwardedFor: true }) ?? "unknown"}|${new Date().toISOString().slice(0, 13)}`;
    const key = createHash("sha256").update(identity).digest("hex");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: allowed, error: throttleError } = await supabaseAdmin.rpc("consume_contact_rate_limit", { p_key: key, p_limit: 5 });
    if (throttleError) {
      console.error("[contact] rate-limit rpc failed:", describeError(throttleError));
      return { ok: false as const, message: "We couldn't save your brief. Please try WhatsApp instead." };
    }
    if (!allowed) return { ok: false as const, message: "Please wait before sending another brief." };
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const { error } = await client.from("contact_submissions").insert({
      name: data.name, email: data.email, phone: data.phone, brand: data.brand, market: data.market, service_needed: data.service_needed,
      budget_range: data.budget_range, message: data.message,
    });
    if (error) {
      // describeError keeps code, message, details and hint, which is a
      // superset of the code and message the previous line logged.
      console.error("[contact] insert into contact_submissions failed:", describeError(error));
      return { ok: false as const, message: "We couldn't save your brief. Please try WhatsApp instead." };
    }
    const webhook = process.env["CONTACT_NOTIFICATION_WEBHOOK"];
    if (webhook) {
      await fetch(webhook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ event: "new_brief", name: data.name, email: data.email, phone: data.phone, market: data.market, service_needed: data.service_needed, budget_range: data.budget_range }) }).catch((cause) => console.error("[contact] notification webhook failed:", describeError(cause)));
    }
    return { ok: true as const };
  });
