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
      ["Mahmoud Osama", "https://media.triovibe.agency/site/v1/client-logos/fitness-reps-fitness-gym-logo.svg"],
      ["Mina Louis", "https://media.triovibe.agency/site/v1/client-logos/innov-hr-solutions-logo.svg"],
      ["Eng. Ahmed Al-Qudaihi", "https://media.triovibe.agency/site/v1/client-logos/art-creator-decorations-models-saudi-logo.svg"],
      ["Dr. Amr Saeed", "https://media.triovibe.agency/site/v1/client-logos/dr-amr-saeed-pain-treatment-logo.svg"],
      ["Abdullah Saafan", "https://media.triovibe.agency/site/v1/case-studies/kanera/kanera-card-480.svg"],
      ["Eng. Khattab Al Hazza", "https://media.triovibe.agency/site/v1/client-logos/al-hazaa-flour-mills-logo.svg"],
      ["Hamad Al Rumahi", "https://media.triovibe.agency/site/v1/client-logos/sayyib-cleaning-personal-care-products-logo.svg"],
      ["Eng. Yasser El Sheikh", "https://media.triovibe.agency/site/v1/case-studies/kgy/kgy-card-480.svg"],
      ["Eng. Ahmed Awad", "https://media.triovibe.agency/site/v1/client-logos/mother-made-beauty-care-products-logo.svg"],
      ["Hany Nezar", "https://media.triovibe.agency/site/v1/client-logos/savoury-hospitality-development-logo.svg"],
      ["Mamdouh Anani", "https://media.triovibe.agency/site/v1/client-logos/jouri-ward-restaurant-cafe-logo.svg"],
      ["Ahmed Saqr", "https://media.triovibe.agency/site/v1/case-studies/kgy/kgy-card-480.svg"],
    ]);
    for (const item of TESTIMONIALS) {
      expect(existsSync(join(process.cwd(), "public", item.image.split("/site/v1/")[1]!))).toBe(true);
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

describe("testimonials review 7.2 fixes", () => {
  it("never shows the two KGY cards back to back and alt text names the mark", () => {
    const images = TESTIMONIALS.map((item) => item.image);
    for (let i = 1; i < images.length; i++) expect(images[i]).not.toBe(images[i - 1]);
    for (const item of TESTIMONIALS) {
      expect(item.image_alt_en).not.toMatch(/original site|thumbnail/i);
      expect(item.image_alt_ar).not.toMatch(/الموقع القديم|مصغرة/);
    }
  });

  it("keeps hidden slides out of the tab order and frames quote scope", () => {
    const { container } = render(<Testimonials lang="en" />);
    const buttons = [...container.querySelectorAll("button")].filter((b) =>
      /Read full testimonial|Show less/.test(b.textContent ?? ""),
    );
    expect(buttons.length).toBeGreaterThan(1);
    expect(buttons.filter((b) => b.getAttribute("tabindex") === "-1").length).toBeGreaterThan(0);
    expect(screen.getByText(/scope they mention reflects the work at the time/)).toBeInTheDocument();
  });
});
