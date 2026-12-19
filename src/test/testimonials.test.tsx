import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TESTIMONIALS, Testimonials } from "@/components/sections/testimonials";

// jsdom has no layout, so every offset is 0 and Embla's trimmed snaps
// collapse to a single snap — the carousel could never advance in a
// test. Give the viewport/container/slides the geometry a 900px-wide,
// one-per-view layout would have (Embla measures offsetLeft/Width;
// RTL slides overflow to the left, LTR to the right) so snap
// behaviour is exercised for real.
const VIEW_W = 900;
const offsetDescriptors = new Map<string, PropertyDescriptor | undefined>();

beforeEach(() => {
  const size = (el: HTMLElement) => {
    const rtl = el.closest('[dir="rtl"]') !== null;
    if (el.classList.contains("embla-viewport") || el.classList.contains("embla-container")) {
      return { left: 0, width: VIEW_W };
    }
    if (el.classList.contains("embla-slide")) {
      const index = [...(el.parentElement?.children ?? [])].indexOf(el);
      return { left: rtl ? -index * VIEW_W : index * VIEW_W, width: VIEW_W };
    }
    return { left: 0, width: 0 };
  };
  const define = (prop: string, get: (el: HTMLElement) => number) => {
    offsetDescriptors.set(prop, Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop));
    Object.defineProperty(HTMLElement.prototype, prop, {
      configurable: true,
      get() {
        return get(this as HTMLElement);
      },
    });
  };
  define("offsetWidth", (el) => size(el).width);
  define("offsetLeft", (el) => size(el).left);
  define("offsetHeight", () => 320);
  define("offsetTop", () => 0);
  // jsdom reports "" for unset margins; Embla parseFloats the end
  // margin for its edge gap and NaN would poison every snap.
  const original = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((el, pseudo) => {
    const style = original(el, pseudo ?? undefined);
    const getPropertyValue = style.getPropertyValue.bind(style);
    style.getPropertyValue = (prop: string) => {
      const value = getPropertyValue(prop);
      return value === "" && prop.startsWith("margin-") ? "0px" : value;
    };
    return style;
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  for (const [prop, descriptor] of offsetDescriptors) {
    if (descriptor) Object.defineProperty(HTMLElement.prototype, prop, descriptor);
    else Reflect.deleteProperty(HTMLElement.prototype, prop);
  }
  offsetDescriptors.clear();
});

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
      [
        "Mahmoud Osama",
        "https://media.triovibe.agency/site/v2/client-logos/fitness-reps-fitness-gym-logo.webp",
      ],
      [
        "Mina Louis",
        "https://media.triovibe.agency/site/v2/client-logos/innov-hr-solutions-logo.webp",
      ],
      [
        "Eng. Ahmed Al-Qudaihi",
        "https://media.triovibe.agency/site/v2/client-logos/art-creator-decorations-models-saudi-logo.webp",
      ],
      [
        "Dr. Amr Saeed",
        "https://media.triovibe.agency/site/v2/client-logos/dr-amr-saeed-pain-treatment-logo.webp",
      ],
      [
        "Abdullah Saafan",
        "https://media.triovibe.agency/site/v2/case-studies/kanera/kanera-card-480.webp",
      ],
      [
        "Eng. Khattab Al Hazza",
        "https://media.triovibe.agency/site/v2/client-logos/al-hazaa-flour-mills-logo.webp",
      ],
      [
        "Hamad Al Rumahi",
        "https://media.triovibe.agency/site/v2/client-logos/sayyib-cleaning-personal-care-products-logo.webp",
      ],
      [
        "Eng. Yasser El Sheikh",
        "https://media.triovibe.agency/site/v2/case-studies/kgy/kgy-card-480.webp",
      ],
      [
        "Eng. Ahmed Awad",
        "https://media.triovibe.agency/site/v2/client-logos/mother-made-beauty-care-products-logo.webp",
      ],
      [
        "Hany Nezar",
        "https://media.triovibe.agency/site/v2/client-logos/savoury-hospitality-development-logo.webp",
      ],
      [
        "Mamdouh Anani",
        "https://media.triovibe.agency/site/v2/client-logos/jouri-ward-restaurant-cafe-logo.webp",
      ],
      ["Ahmed Saqr", "https://media.triovibe.agency/site/v2/case-studies/kgy/kgy-card-480.webp"],
    ]);
    for (const item of TESTIMONIALS) {
      // Thumbnails live on R2 since public/ was removed from the repo.
      expect(item.image).toMatch(/^https:\/\/media\.triovibe\.agency\/site\/v2\/.+\.webp$/);
    }
  });

  it("advances with the next button in Arabic", () => {
    render(<Testimonials lang="ar" />);
    // Embla owns the track transform now; assert the visible slide,
    // progress dot and counter instead of transform internals.
    expect(screen.getByTestId("testimonials-track")).toBeInTheDocument();
    expect(screen.getByText("01 / 12")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "الشهادة التالية" }));
    expect(screen.getByText("02 / 12")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "اذهب إلى شهادة مينا لويس" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  it("shows English names and controls", () => {
    render(<Testimonials lang="en" />);
    expect(screen.getByText("Mahmoud Osama")).toBeInTheDocument();
    // No visible pause/play button (owner, 2026-12-19); arrows remain.
    expect(screen.queryByRole("button", { name: "Pause testimonials" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Play testimonials" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous testimonial" })).toBeInTheDocument();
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
    expect(
      screen.getByText(/scope they mention reflects the work at the time/),
    ).toBeInTheDocument();
  });
});
