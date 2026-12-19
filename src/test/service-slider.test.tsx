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
    // Embla owns the track transform now; assert the visible slide
    // and progress state instead of pixel/percentage internals.
    const slides = container.querySelectorAll(".service-slide");
    expect(slides[0]).toHaveClass("is-active-slide");
    expect(slides[0]).not.toHaveAttribute("aria-hidden", "true");
    fireEvent.click(screen.getByRole("button", { name: "الخدمة التالية" }));
    expect(slides[1]).toHaveClass("is-active-slide");
    expect(slides[0]).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "اذهب إلى العلامة والتصميم" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  it("returns to the first card when the language switches", () => {
    const { container, rerender } = render(<ServiceSlider lang="ar" />);
    fireEvent.click(screen.getByRole("button", { name: "الخدمة التالية" }));
    fireEvent.click(screen.getByRole("button", { name: "الخدمة التالية" }));
    const slides = container.querySelectorAll(".service-slide");
    expect(slides[2]).toHaveClass("is-active-slide");
    rerender(<ServiceSlider lang="en" />);
    expect(slides[0]).toHaveClass("is-active-slide");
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
    // No visible pause/play button (owner, 2026-12-19); arrows remain.
    expect(screen.queryByRole("button", { name: "Pause slider" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Play slider" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous service" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next service" })).toBeInTheDocument();
  });
});
