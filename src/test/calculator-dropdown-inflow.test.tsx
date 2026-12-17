import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PricingSection, type Plan } from "@/components/pricing/pricing-section";
import { BrandSelect } from "@/components/ui/brand-select";

const plans: Plan[] = [
  { slug: "launch", name_en: "Launch", name_ar: "الانطلاق", features_en: [], features_ar: [] },
  {
    slug: "growth",
    name_en: "Growth",
    name_ar: "النمو",
    features_en: [],
    features_ar: [],
    most_chosen: true,
  },
  { slug: "partner", name_en: "Partner", name_ar: "الشريك", features_en: [], features_ar: [] },
];

// Desktop two-column calculator: an absolute list covered the label and
// field of the row below (Scope under Service). Every calculator list
// must open in flow at all widths so it pushes the next row down instead
// of hiding it; phones already behaved that way via max-sm:static.
describe("calculator dropdowns open in flow", () => {
  it.each([
    ["en", ["Service", "Market", "Scope", "Timeline", "Your budget range"]],
    ["ar", ["الخدمة", "السوق", "حجم العمل", "المدة", "نطاق ميزانيتك"]],
  ] as const)("keeps every %s list static, never absolute", (lang, labels) => {
    render(<PricingSection lang={lang} plans={plans} />);
    for (const label of labels) {
      const trigger = screen.getByRole("combobox", { name: new RegExp("^" + label) });
      fireEvent.click(trigger);
      const list = screen.getByRole("listbox", { name: new RegExp("^" + label) });
      expect(list.className, label).toContain("static");
      expect(list.className, label).not.toContain("absolute");
      expect(trigger.getAttribute("aria-expanded")).toBe("true");
      fireEvent.click(trigger);
      expect(trigger.getAttribute("aria-expanded")).toBe("false");
    }
  });

  it("keeps keyboard selection and ARIA wiring in flow mode", () => {
    render(<PricingSection lang="en" plans={plans} />);
    const trigger = screen.getByRole("combobox", { name: /^Service/ });
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-activedescendant")).toBeTruthy();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.textContent).toContain("Content & social");
  });

  it("keeps the default overlay (contact country code) with phone in-flow", () => {
    render(
      <BrandSelect
        value="+20"
        onChange={() => {}}
        label="Country"
        placeholder="+20"
        options={[{ value: "+20", label: "+20 Egypt" }]}
      />,
    );
    fireEvent.click(screen.getByRole("combobox", { name: /Country/ }));
    const list = screen.getByRole("listbox", { name: "Country" });
    expect(list.className).toContain("absolute");
    expect(list.className).toContain("max-sm:static");
  });
});
