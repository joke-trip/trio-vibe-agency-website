import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contactSchema } from "@/lib/contact";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf-8");

const base = {
  name: "Ahmed Samy",
  email: "a@example.com",
  phone: "",
  brand: "Noor Skincare",
  market: "Egypt",
  service_needed: "Media Buying",
  budget_range: "lean",
};

describe("contact message length (relaxed minimum)", () => {
  it("accepts an empty, whitespace-only or short optional message", () => {
    for (const message of ["", "   ", "سلام", "Hi there"]) {
      const parsed = contactSchema.safeParse({ ...base, message });
      expect(parsed.success, JSON.stringify(message)).toBe(true);
      if (parsed.success) expect(parsed.data.message).toBe(message.trim());
    }
    // Omitted entirely defaults to empty.
    const omitted = contactSchema.safeParse({ ...base });
    expect(omitted.success).toBe(true);
    if (omitted.success) expect(omitted.data.message).toBe("");
  });

  it("still caps the message at 2000 characters", () => {
    expect(contactSchema.safeParse({ ...base, message: "x".repeat(2000) }).success).toBe(true);
    const tooLong = contactSchema.safeParse({ ...base, message: "x".repeat(2001) });
    expect(tooLong.success).toBe(false);
    if (!tooLong.success)
      expect(tooLong.error.issues.some((i) => i.path[0] === "message")).toBe(true);
  });

  it("ships a manual SQL that drops the 10-char minimum and keeps the ceiling", () => {
    const sql = read("db/contact-message-length.sql");
    expect(sql).toMatch(/drop constraint/i);
    expect(sql).toContain("contact_submissions_message_len");
    expect(sql).toMatch(/check \(char_length\(message\) <= 2000\)/i);
    // The replacement itself must not re-impose a minimum.
    expect(sql).not.toMatch(/add constraint[\s\S]*?between 10 and 2000/i);
  });

  it("server retries a check-violation insert so short messages save before the SQL runs", () => {
    const fn = read("src/lib/contact.functions.ts");
    expect(fn).toContain('"23514"');
    expect(fn).toContain("appendLeadSource");
  });

  it("form error names the 2000 ceiling in Arabic and English, with no 10-char minimum", () => {
    const form = read("src/components/sections/contact/contact-form.tsx");
    expect(form).toContain(
      "Your message is too long — please keep it to 2,000 characters or less.",
    );
    expect(form).toContain("رسالتك طويلة؛ اختصرها إلى 2000 حرف أو أقل.");
    expect(form).not.toContain("at least 10 characters");
    expect(form).not.toContain("10 حروف على الأقل");
  });
});
