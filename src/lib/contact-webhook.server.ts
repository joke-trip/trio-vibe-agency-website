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
