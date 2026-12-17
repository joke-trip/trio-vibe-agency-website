import { describe, expect, it } from "vitest";
import { contactSchema } from "@/lib/contact";

const brief = {
  name: "Test visitor",
  brand: "Test brand",
  email: "visitor@example.com",
  phone: "",
  market: "Egypt",
  service_needed: "Logo Design",
  budget_range: "not-sure",
  message: "",
};

describe("contact persistence contract", () => {
  it("allows optional empty project details, with a 2000-character maximum", () => {
    expect(contactSchema.safeParse(brief).success).toBe(true);
    expect(contactSchema.safeParse({ ...brief, message: "a".repeat(2000) }).success).toBe(true);
    expect(contactSchema.safeParse({ ...brief, message: "a".repeat(2001) }).success).toBe(false);
  });

  it("allows multiple services beyond the legacy 120-character limit, up to 400", () => {
    expect(contactSchema.safeParse({ ...brief, service_needed: "a".repeat(400) }).success).toBe(
      true,
    );
    expect(contactSchema.safeParse({ ...brief, service_needed: "a".repeat(401) }).success).toBe(
      false,
    );
  });
});
