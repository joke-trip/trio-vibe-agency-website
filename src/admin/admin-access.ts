// Admin allowlist matching rules (pure, unit-tested).
//
// The allowlist row is matched by user_id first. The email fallback
// exists only so an allowlist row seeded by email (db/seed.sql) keeps
// working before its user_id is bound — and it is allowed ONLY when
// the token proves the email is verified. Without that, anyone who
// could register an account with the owner's email (if sign-ups are
// open and confirmation is off) would inherit admin by email match,
// MFA enrolment on their own account included.
//
// `user_metadata` is editable by the user themselves in Supabase, so
// a user_metadata.email_verified flag proves nothing and is never
// accepted here (or in the SQL mirror, private.email_is_verified()).
// Only the top-level claim and app_metadata — neither user-writable —
// count. Existing rows are bound to user_id by migration
// 202612160003, so the primary path needs no email claim at all.
//
// On a verified-email match at aal2 (second factor verified) the
// caller binds admin_users.user_id to the token subject, so every
// later login matches by id alone. Binding is a permanent identity
// claim, so it never happens on an aal1 session: getAdminSession
// (aal1, role/email display + MFA setup) must not bind, even though
// the email is verified. The bind lands on the first aal2 call.

export type AdminClaims = Record<string, unknown>;

function verifiedFlag(value: unknown): boolean {
  return value === true || value === "true";
}

/** True when the JWT claims prove ownership of the email address. */
export function emailIsVerified(claims: AdminClaims): boolean {
  if (verifiedFlag(claims["email_verified"])) return true;
  const appMeta = claims["app_metadata"];
  if (
    appMeta &&
    typeof appMeta === "object" &&
    verifiedFlag((appMeta as AdminClaims)["email_verified"])
  )
    return true;
  return false;
}

export type AdminMatch =
  | { kind: "user_id" }
  | { kind: "verified_email"; bindUserId: boolean }
  | { kind: "denied"; reason: "no_email" | "email_not_verified" };

/**
 * Decide how an allowlist lookup may proceed for these claims.
 * `byIdFound` is the result of the user_id lookup; when false, the
 * email fallback is permitted only for a verified email.
 */
export function adminMatch(claims: AdminClaims, byIdFound: boolean): AdminMatch {
  if (byIdFound) return { kind: "user_id" };
  const email = String(claims["email"] ?? "").trim();
  if (!email) return { kind: "denied", reason: "no_email" };
  if (!emailIsVerified(claims)) return { kind: "denied", reason: "email_not_verified" };
  return { kind: "verified_email", bindUserId: claims["aal"] === "aal2" };
}
