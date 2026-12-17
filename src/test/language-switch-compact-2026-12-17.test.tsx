import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageToggle } from "@/components/layout/language-toggle";

const read = (path: string) => readFileSync(path, "utf8");

// The old two-segment pill measured 111.6×53px on phones — taller
// than the 44px burger, wider than the logo image, and it set the
// header bar height. The switch is now one calm glass pill showing
// the target language: 38px visual height inside a 44px touch target.
describe("compact language switch 2026-12-17", () => {
  it("shows only the target language and keeps the current path", () => {
    const { unmount } = render(<LanguageToggle lang="ar" path="/ar/pricing" />);
    const toEn = screen.getByRole("link", { name: "Switch to English" });
    expect(toEn).toHaveAttribute("href", "/en/pricing");
    expect(toEn).toHaveTextContent("EN");
    expect(toEn).not.toHaveTextContent("عربي");
    unmount();

    render(<LanguageToggle lang="en" path="/en/work" />);
    const toAr = screen.getByRole("link", { name: "التبديل إلى العربية" });
    expect(toAr).toHaveAttribute("href", "/ar/work");
    expect(toAr).toHaveTextContent("عربي");
    expect(toAr).not.toHaveTextContent("EN");
  });

  it("keeps a 44px touch target around a 38px visual pill", () => {
    const toggle = read("src/components/layout/language-toggle.tsx");
    expect(toggle).toContain("min-h-11 min-w-11");
    expect(toggle).toContain("h-[38px]");
    expect(toggle).toContain("lg:h-10");
    expect(toggle).toContain("active:scale-[0.97]");
    expect(toggle).toContain("focus-visible:ring-2");
    // No full-orange active segment shouting over the header.
    expect(toggle).not.toContain("--gradient-cta");
  });

  it("drops the old segmented shell from the header", () => {
    const header = read("src/components/layout/site-header.tsx");
    expect(header).not.toContain('className="hdr-lang');
    expect(header).toContain("[data-lang-switch]");
  });
});
