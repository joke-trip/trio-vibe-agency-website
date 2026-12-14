import { existsSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TESTIMONIALS, Testimonials } from "@/components/sections/testimonials";

describe("client testimonials carousel", () => {
  it("carries all twelve testimonials in Arabic and English, adapted to Trio Vibe", () => {
    expect(TESTIMONIALS).toHaveLength(12);
    for (const item of TESTIMONIALS) {
      expect(item.quote_ar.length).toBeGreaterThan(20);
      expect(item.quote_en.length).toBeGreaterThan(20);
      expect(item.name_ar).not.toBe("");
      expect(item.name_en).not.toBe("");
      // The previous agency name must not survive the adaptation.
      expect(item.quote_ar).not.toMatch(/\bOG\b/);
      expect(item.quote_en).not.toMatch(/\bOG\b/);
    }
  });

  it("keeps the old site's exact client thumbnail pairing for every quote", () => {
    expect(TESTIMONIALS.map((item) => [item.name_en, item.image])).toEqual([
      ["Mahmoud Osama", "/client-logos/fitness-reps-fitness-gym-logo.svg"],
      ["Mina Louis", "/client-logos/innov-hr-solutions-logo.svg"],
      ["Eng. Ahmed Al-Qudaihi", "/client-logos/art-creator-decorations-models-saudi-logo.svg"],
      ["Dr. Amr Saeed", "/client-logos/dr-amr-saeed-pain-treatment-logo.svg"],
      ["Abdullah Saafan", "/case-studies/kanera/kanera-card-480.svg"],
      ["Eng. Khattab Al Hazza", "/client-logos/al-hazaa-flour-mills-logo.svg"],
      ["Hamad Al Rumahi", "/client-logos/sayyib-cleaning-personal-care-products-logo.svg"],
      ["Eng. Yasser El Sheikh", "/case-studies/kgy/kgy-card-480.svg"],
      ["Ahmed Saqr", "/case-studies/kgy/kgy-card-480.svg"],
      ["Eng. Ahmed Awad", "/client-logos/mother-made-beauty-care-products-logo.svg"],
      ["Hany Nezar", "/client-logos/savoury-hospitality-development-logo.svg"],
      ["Mamdouh Anani", "/client-logos/jouri-ward-restaurant-cafe-logo.svg"],
    ]);
    for (const item of TESTIMONIALS) {
      expect(existsSync(join(process.cwd(), "public", item.image))).toBe(true);
    }
  });

  it("advances with the next button in Arabic", () => {
    render(<Testimonials lang="ar" />);
    const track = screen.getByTestId("testimonials-track");
    expect(track.style.transform).toContain("0%");
    fireEvent.click(screen.getByRole("button", { name: "الشهادة التالية" }));
    expect(track.style.transform).toContain("-100%");
    expect(screen.getByRole("button", { name: "اذهب إلى شهادة مينا لويس" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  it("shows English names and controls", () => {
    render(<Testimonials lang="en" />);
    expect(screen.getByText("Mahmoud Osama")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pause testimonials" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next testimonial" })).toBeInTheDocument();
  });
});
