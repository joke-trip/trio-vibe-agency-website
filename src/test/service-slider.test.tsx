import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ServiceSlider } from "@/components/sections/service-slider";

describe("service case-files slider", () => {
  it("shows all five services in Arabic and advances with the next button", () => {
    const { container } = render(<ServiceSlider lang="ar" />);

    for (const title of ["شراء الإعلانات", "إدارة السوشيال ميديا", "تطوير المواقع", "بناء العلامة والهوية", "استشارات تسويقية"]) {
      expect(screen.getByRole("heading", { name: title, hidden: true })).toBeInTheDocument();
    }
    const track = container.querySelector(".evidence-board > div:nth-child(2)") as HTMLElement;
    expect(track.style.transform).toContain("0%");
    fireEvent.click(screen.getByRole("button", { name: "الخدمة التالية" }));
    expect(track.style.transform).toContain("-100%");
    expect(screen.getByRole("button", { name: "اذهب إلى إدارة السوشيال ميديا" })).toHaveAttribute("aria-current", "true");
  });

  it("shows the requested English service names", () => {
    render(<ServiceSlider lang="en" />);

    for (const title of ["Media Buying", "Social Media Management", "Web Development", "Branding", "Consultant"]) {
      expect(screen.getByRole("heading", { name: title, hidden: true })).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "Pause slider" })).toBeInTheDocument();
  });
});
