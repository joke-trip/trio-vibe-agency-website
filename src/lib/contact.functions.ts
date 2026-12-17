import { createServerFn } from "@tanstack/react-start";
import { createHash } from "node:crypto";
import { getRequestHeader, getRequestIP } from "@tanstack/react-start/server";
import { appendLeadSource, contactSchema, formatLeadSourceBlock } from "./contact";

// `code` lets the form react precisely: turnstile_* keeps the visitor
// on the form with a clear security-check error (and a widget reset),
// while rate_limited / save_failed / turnstile_misconfigured fall back
// to the WhatsApp/email popout so the brief is never lost.
export const submitBrief = createServerFn({ method: "POST" })
  .inputValidator(contactSchema)
  .handler(async ({ data }) => {
    if (data.company_website) return { ok: true as const };
    // Timing trap: too fast, from the future (clock-forged), or a
    // stale replayed form all drop silently like the honeypot.
    if (
      data.startedAt &&
      (data.startedAt > Date.now() + 60_000 ||
        Date.now() - data.startedAt < 1500 ||
        Date.now() - data.startedAt > 24 * 60 * 60 * 1000)
    )
      return { ok: true as const };
    // Consent is enforced server-side, not just by the checkbox:
    // a direct POST without it must not store a lead.
    if (data.consent !== true)
      return {
        ok: false as const,
        code: "consent_required" as const,
        message: "Please confirm we may reply to your brief.",
      };

    // Turnstile keys are a pair. If only one side is configured the
    // widget can never produce a token the server accepts (or the
    // server can never verify the tokens the widget produces), so
    // fail closed with the WhatsApp/email fallback instead of
    // silently accepting unverified submissions or locking every
    // real visitor out. TURNSTILE_SITE_KEY mirrors the public
    // VITE_TURNSTILE_SITE_KEY value for this server-side check.
    const secret = process.env["TURNSTILE_SECRET_KEY"];
    const siteKey = process.env["TURNSTILE_SITE_KEY"] || process.env["VITE_TURNSTILE_SITE_KEY"];
    if (!secret || !siteKey) {
      return {
        ok: false as const,
        code: "turnstile_misconfigured" as const,
        message: "The security check is not configured. Please use WhatsApp instead.",
      };
    }
    if (secret) {
      if (!data.turnstileToken)
        return {
          ok: false as const,
          code: "turnstile_missing" as const,
          message: "Please complete the security check.",
        };
      try {
        const body = new URLSearchParams({ secret, response: data.turnstileToken });
        const clientIp = getRequestHeader("cf-connecting-ip") ?? getRequestIP();
        if (clientIp) body.set("remoteip", clientIp);
        if (data.event_id && /^[0-9a-f-]{36}$/i.test(data.event_id))
          body.set("idempotency_key", data.event_id);
        const verification = await fetch(
          "https://challenges.cloudflare.com/turnstile/v0/siteverify",
          {
            method: "POST",
            headers: { "content-type": "application/x-www-form-urlencoded" },
            body,
            signal: AbortSignal.timeout(5000),
          },
        );
        const result = (await verification.json()) as {
          success?: boolean;
          action?: string;
          hostname?: string;
        };
        if (
          !verification.ok ||
          !result.success ||
          result.action !== "contact_brief" ||
          !result.hostname ||
          !["triovibe.agency", "www.triovibe.agency"].includes(result.hostname)
        )
          return {
            ok: false as const,
            code: "turnstile_failed" as const,
            message: "Please try the security check again.",
          };
      } catch {
        return {
          ok: false as const,
          code: "turnstile_failed" as const,
          message: "Please try the security check again.",
        };
      }
    }

    // cf-connecting-ip is set by Cloudflare and cannot be spoofed by the
    // client; x-forwarded-for can, which made the rate limit opt-out.
    const identity = `${getRequestHeader("cf-connecting-ip") ?? getRequestIP() ?? "unknown"}|${new Date().toISOString().slice(0, 13)}`;
    const key = createHash("sha256").update(identity).digest("hex");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: allowed, error: throttleError } = await supabaseAdmin.rpc(
      "consume_contact_rate_limit",
      { p_key: key, p_limit: 5 },
    );
    if (throttleError || !allowed)
      return {
        ok: false as const,
        code: "rate_limited" as const,
        message: "Please wait before sending another brief.",
      };

    // Insert through the service-role client only. The public anon
    // role must not be able to insert into contact_submissions
    // directly (that bypassed Turnstile, the honeypot timing check
    // and this rate limit); db/contact-security-and-lead-source.sql
    // revokes that grant and drops the public insert policy.
    const baseRow = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      brand: data.brand,
      market: data.market,
      service_needed: data.service_needed,
      budget_range: data.budget_range,
      utm_source: data.lead_source?.utm_source || null,
    };
    // Structured lead attribution once the columns exist; until the
    // SQL above is applied the insert retries with the labelled
    // message block so no lead is lost on a missing column. The
    // same retry covers the old message check (10–2000 chars,
    // check-violation 23514) rejecting an empty/short optional
    // message until db/contact-message-length.sql is applied
    // manually in Supabase: the attribution block lifts the stored
    // message into the old range, capped at 2000. After that SQL
    // runs, the structured insert stores the message as written.
    const structuredRow = {
      ...baseRow,
      message: data.message,
      intent: data.intent ?? "project",
      utm_medium: data.lead_source?.utm_medium || null,
      utm_campaign: data.lead_source?.utm_campaign || null,
      utm_term: data.lead_source?.utm_term || null,
      utm_content: data.lead_source?.utm_content || null,
      gclid: data.lead_source?.gclid || null,
      fbclid: data.lead_source?.fbclid || null,
      referrer: data.lead_source?.referrer || null,
      landing_page: data.lead_source?.landing_page || null,
      event_id: data.event_id || null,
      consent_at: new Date().toISOString(),
      consent_version: "reply-2026-12",
      marketing_consent: false,
    };
    let { error } = await supabaseAdmin.from("contact_submissions").insert(structuredRow as never);
    if (
      error &&
      (error.code === "PGRST204" ||
        error.code === "42703" ||
        error.code === "23514" ||
        /column/i.test(error.message))
    ) {
      const storedMessage = appendLeadSource(
        data.message,
        formatLeadSourceBlock(data.intent, data.lead_source),
      );
      ({ error } = await supabaseAdmin
        .from("contact_submissions")
        .insert({ ...baseRow, message: storedMessage }));
    }
    if (error && !(error.code === "23505" && data.event_id)) {
      return {
        ok: false as const,
        code: "save_failed" as const,
        message: "We couldn't save your brief. Please try WhatsApp instead.",
      };
    }
    // From here the lead is saved: either this insert landed, or a
    // retry hit the event_id unique index (23505) for a brief saved
    // earlier. ok:true is truthful in both cases. The notification
    // still runs on the duplicate path — if the first attempt saved
    // the lead but its webhook failed, this retry is the chance to
    // deliver it; the receiver dedupes on x-triovibe-event-id.
    const webhook = process.env["CONTACT_NOTIFICATION_WEBHOOK"];
    if (webhook) {
      // Notification only: no click ids, no message body, short timeout.
      // Signed with HMAC-SHA256 when CONTACT_NOTIFICATION_WEBHOOK_SECRET
      // is configured (see contact-webhook.server.ts); unsigned only
      // when no secret is available for the receiver to verify with.
      const { gclid: _g, fbclid: _f, ...leadSource } = data.lead_source ?? {};
      const payload = JSON.stringify({
        event: "new_brief",
        event_id: data.event_id ?? null,
        name: data.name,
        email: data.email,
        phone: data.phone,
        market: data.market,
        service_needed: data.service_needed,
        budget_range: data.budget_range,
        intent: data.intent ?? "project",
        lead_source: leadSource,
      });
      // deliverContactWebhook retries once and logs any failure with
      // the event id instead of swallowing it (a non-2xx used to pass
      // unnoticed); it never throws, so it cannot unsave the lead or
      // turn a saved brief into a reported failure.
      const { deliverContactWebhook } = await import("./contact-webhook.server");
      await deliverContactWebhook(
        webhook,
        payload,
        process.env["CONTACT_NOTIFICATION_WEBHOOK_SECRET"],
        data.event_id,
      );
    }
    return { ok: true as const };
  });
