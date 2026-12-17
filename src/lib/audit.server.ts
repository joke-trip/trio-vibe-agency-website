// Append-only audit trail writes for admin operations.
//
// audit_logs exists (migration 202612150001, append-only trigger,
// editors may insert rows where actor_user_id = auth.uid()) but no
// code ever wrote to it. Every admin mutation now records who did
// what to which entity. Payloads are deliberately minimal: changed
// key names and a few non-sensitive identifiers (slug/status), never
// article bodies, contact PII, or secrets — the log must not become
// a second copy of the data it protects.
//
// Failure policy: best-effort with a loud server log. Failing the
// admin edit because the audit insert failed would lock the owner
// out of their own CMS if the policy/grants drift; the mutation
// itself is already authorized by RLS + MFA + allowlist. The log
// line makes a broken audit path visible in Worker logs.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";

type AuditContext = {
  supabase: SupabaseClient<Database>;
  userId: string;
  claims: Record<string, unknown>;
};

const SAFE_KEYS = ["slug", "slug_en", "status", "visible", "role", "active", "key", "language"];

export function auditMetadata(
  values: Record<string, unknown> | undefined,
  extra?: Record<string, unknown>,
): Record<string, unknown> {
  const metadata: Record<string, unknown> = { ...extra };
  if (values) {
    metadata["changed_keys"] = Object.keys(values).sort();
    for (const key of SAFE_KEYS) {
      if (values[key] !== undefined) metadata[key] = values[key];
    }
  }
  return metadata;
}

export async function writeAuditLog(
  context: AuditContext,
  entry: {
    action: string;
    entityType: string;
    entityId?: string | null;
    values?: Record<string, unknown>;
    extra?: Record<string, unknown>;
  },
): Promise<boolean> {
  try {
    const { error } = await context.supabase.from("audit_logs").insert({
      actor_user_id: context.userId,
      actor_email: String(context.claims["email"] ?? "") || null,
      action: entry.action.slice(0, 64),
      entity_type: entry.entityType.slice(0, 64),
      entity_id: entry.entityId ? String(entry.entityId).slice(0, 200) : null,
      metadata: auditMetadata(entry.values, entry.extra) as Json,
    });
    if (error) {
      console.error(
        `[audit] insert failed for ${entry.action} ${entry.entityType}:`,
        error.message,
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error(`[audit] insert threw for ${entry.action} ${entry.entityType}:`, error);
    return false;
  }
}
