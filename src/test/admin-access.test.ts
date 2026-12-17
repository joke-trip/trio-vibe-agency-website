import { describe, expect, it } from "vitest";
import { adminMatch, emailIsVerified } from "@/admin/admin-access";

describe("admin allowlist matching", () => {
  it("matches by user_id regardless of email claims", () => {
    expect(adminMatch({}, true)).toEqual({ kind: "user_id" });
    expect(adminMatch({ email: "abdoooha131ssan@gmail.com" }, true)).toEqual({ kind: "user_id" });
  });

  it("denies the email fallback when the email is not verified", () => {
    // The impersonation case: an account registered under the
    // owner's email without proving ownership of it.
    expect(adminMatch({ email: "abdoooha131ssan@gmail.com" }, false)).toEqual({
      kind: "denied",
      reason: "email_not_verified",
    });
    expect(
      adminMatch({ email: "abdoooha131ssan@gmail.com", email_verified: false }, false),
    ).toEqual({ kind: "denied", reason: "email_not_verified" });
    expect(
      adminMatch(
        { email: "abdoooha131ssan@gmail.com", user_metadata: { email_verified: false } },
        false,
      ),
    ).toEqual({ kind: "denied", reason: "email_not_verified" });
  });

  it("allows a verified email but binds user_id only after MFA (aal2)", () => {
    expect(adminMatch({ email: "abdoooha131ssan@gmail.com", email_verified: true }, false)).toEqual(
      { kind: "verified_email", bindUserId: false },
    );
    expect(
      adminMatch(
        { email: "abdoooha131ssan@gmail.com", app_metadata: { email_verified: true } },
        false,
      ),
    ).toEqual({ kind: "verified_email", bindUserId: false });
    expect(
      adminMatch({ email: "abdoooha131ssan@gmail.com", email_verified: "true" }, false),
    ).toEqual({ kind: "verified_email", bindUserId: false });
  });

  it("binds user_id only on an aal2 (MFA) session", () => {
    expect(
      adminMatch({ email: "abdoooha131ssan@gmail.com", email_verified: true, aal: "aal2" }, false),
    ).toEqual({ kind: "verified_email", bindUserId: true });
    expect(
      adminMatch({ email: "abdoooha131ssan@gmail.com", email_verified: true, aal: "aal1" }, false),
    ).toEqual({ kind: "verified_email", bindUserId: false });
  });

  it("denies when there is no email claim at all", () => {
    expect(adminMatch({ email_verified: true }, false)).toEqual({
      kind: "denied",
      reason: "no_email",
    });
  });

  it("never accepts user_metadata.email_verified (user-editable in Supabase)", () => {
    // The impersonation case: register a future allowlisted email,
    // set the flag by hand, enrol own MFA. Must stay denied.
    expect(
      adminMatch(
        { email: "abdoooha131ssan@gmail.com", user_metadata: { email_verified: true } },
        false,
      ),
    ).toEqual({ kind: "denied", reason: "email_not_verified" });
    expect(emailIsVerified({ user_metadata: { email_verified: true } })).toBe(false);
    expect(emailIsVerified({ user_metadata: "nope" })).toBe(false);
  });

  it("emailIsVerified only accepts explicit true flags", () => {
    expect(emailIsVerified({})).toBe(false);
    expect(emailIsVerified({ email_verified: "yes" })).toBe(false);
    expect(emailIsVerified({ email_verified: true })).toBe(true);
    expect(emailIsVerified({ app_metadata: { email_verified: true } })).toBe(true);
  });
});
