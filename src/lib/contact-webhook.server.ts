import { createHmac } from "node:crypto";

/**
 * HMAC signing for the contact-brief notification webhook.
 *
 * When CONTACT_NOTIFICATION_WEBHOOK_SECRET is configured, every
 * delivery carries:
 *   x-triovibe-timestamp: <unix seconds>
 *   x-triovibe-signature: sha256=<hex HMAC-SHA256(secret, "<timestamp>.<body>")>
 *   x-triovibe-event-id:  <brief event_id, when present>
 * The receiver recomputes the HMAC over the raw body with the shared
 * secret and rejects stale timestamps, so a leaked webhook URL alone
 * cannot forge brief notifications. Without the secret the delivery
 * is unsigned (legacy behaviour for receivers that cannot verify);
 * the payload itself never contains the message body or click ids.
 */
export function signContactWebhook(payload: string, secret: string, timestamp: string): string {
  return `sha256=${createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex")}`;
}

/**
 * Deliver a brief notification after the lead is already saved.
 *
 * The lead row is the source of truth: a webhook failure must never
 * turn a saved brief into a reported failure (the visitor would
 * resend and duplicate it), but it must never be silent either — the
 * old code swallowed network errors and never checked the HTTP
 * status, so a dead receiver lost notifications with no trace. One
 * retry with the same event_id (the receiver can dedupe on
 * x-triovibe-event-id), then a logged failure naming the event so
 * the brief can be found in contact_submissions / Admin.
 */
export async function deliverContactWebhook(
  url: string,
  payload: string,
  secret: string | undefined,
  eventId: string | null | undefined,
  fetchFn: typeof fetch = fetch,
): Promise<boolean> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await fetchFn(url, {
        method: "POST",
        headers: contactWebhookHeaders(payload, secret, eventId),
        signal: AbortSignal.timeout(5000),
        body: payload,
      });
      if (response.ok) return true;
      console.error(
        `[contact-webhook] delivery attempt ${attempt} for event ${eventId ?? "unknown"} returned HTTP ${response.status}; lead is saved in contact_submissions.`,
      );
      // A 4xx will not heal on retry; only transient failures retry.
      if (response.status < 500 && response.status !== 429) return false;
    } catch (error) {
      console.error(
        `[contact-webhook] delivery attempt ${attempt} for event ${eventId ?? "unknown"} failed; lead is saved in contact_submissions:`,
        error instanceof Error ? error.message : error,
      );
    }
  }
  return false;
}

export function contactWebhookHeaders(
  payload: string,
  secret: string | undefined,
  eventId: string | null | undefined,
  nowMs = Date.now(),
): Record<string, string> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (eventId) headers["x-triovibe-event-id"] = eventId;
  if (secret) {
    const timestamp = String(Math.floor(nowMs / 1000));
    headers["x-triovibe-timestamp"] = timestamp;
    headers["x-triovibe-signature"] = signContactWebhook(payload, secret, timestamp);
  }
  return headers;
}
