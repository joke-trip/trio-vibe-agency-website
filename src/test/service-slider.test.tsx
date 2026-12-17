import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ServiceSlider } from "@/components/sections/service-slider";

describe("service case-files slider", () => {
  it("shows all four service areas in Arabic and advances with the next button", () => {
    const { container } = render(<ServiceSlider lang="ar" />);

    for (const title of [
      "التسويق والاستراتيجية",
      "العلامة والتصميم",
      "المحتوى والتسويق الرقمي",
      "المواقع والتطبيقات",
    ]) {
      expect(screen.getByRole("heading", { name: title, hidden: true })).toBeInTheDocument();
    }
    const track = container.querySelector(".evidence-board > div:nth-child(2)") as HTMLElement;
    expect(track.style.transform).toContain("0%");
    fireEvent.click(screen.getByRole("button", { name: "الخدمة التالية" }));
    expect(track.style.transform).toContain("-100%");
    expect(screen.getByRole("button", { name: "اذهب إلى العلامة والتصميم" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  it("returns to the first card when the language switches", () => {
    const { container, rerender } = render(<ServiceSlider lang="ar" />);
    fireEvent.click(screen.getByRole("button", { name: "الخدمة التالية" }));
    fireEvent.click(screen.getByRole("button", { name: "الخدمة التالية" }));
    const track = container.querySelector(".evidence-board > div:nth-child(2)") as HTMLElement;
    expect(track.style.transform).toContain("-200%");
    rerender(<ServiceSlider lang="en" />);
    expect(track.style.transform).toContain("0%");
    expect(screen.getByRole("button", { name: "Go to Marketing & Strategy" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  it("shows the requested English service names", () => {
    render(<ServiceSlider lang="en" />);

    for (const title of [
      "Marketing & Strategy",
      "Branding & Design",
      "Content & Digital Marketing",
      "Websites & Apps",
    ]) {
      expect(screen.getByRole("heading", { name: title, hidden: true })).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "Pause slider" })).toBeInTheDocument();
  });
});
