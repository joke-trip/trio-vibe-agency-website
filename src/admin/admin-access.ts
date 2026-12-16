// Admin allowlist matching rules (pure, unit-tested).
//
// The allowlist row is matched by user_id first. The email fallback
// exists only so the owner row seeded by email (db/seed.sql) keeps
// working before its user_id is bound — and it is allowed ONLY when
// the token proves the email is verified. Without that, anyone who
// could register an account with the owner's email (if sign-ups are
// open and confirmation is off) would inherit admin by email match,
// MFA enrolment on their own account included.
//
// On a verified-email match the caller binds admin_users.user_id to
// the token subject, so every later login matches by id alone.

export type AdminClaims = Record<string, unknown>;

function verifiedFlag(value: unknown): boolean {
  return value === true || value === "true";
}

/** True when the JWT claims prove ownership of the email address. */
export function emailIsVerified(claims: AdminClaims): boolean {
  if (verifiedFlag(claims["email_verified"])) return true;
  const userMeta = claims["user_metadata"];
  if (userMeta && typeof userMeta === "object" && verifiedFlag((userMeta as AdminClaims)["email_verified"])) return true;
  const appMeta = claims["app_metadata"];
  if (appMeta && typeof appMeta === "object" && verifiedFlag((appMeta as AdminClaims)["email_verified"])) return true;
  return false;
}

export type AdminMatch =
  | { kind: "user_id" }
  | { kind: "verified_email"; bindUserId: true }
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
  return { kind: "verified_email", bindUserId: true };
}
