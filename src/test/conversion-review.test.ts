import { describe, expect, it } from "vitest";
import { contactHref, parseContactPrefill } from "@/lib/contact-prefill";

describe("external review conversion fixes", () => {
  it("carries the diagnostic intent into the contact form", () => {
    expect(parseContactPrefill({ intent: "diagnostic" }).intent).toBe("diagnostic");
    expect(parseContactPrefill({ intent: "bogus" }).intent).toBeUndefined();
    expect(contactHref("ar", { intent: "diagnostic" })).toBe("/ar/contact?intent=diagnostic");
  });
});
