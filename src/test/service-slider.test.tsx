import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ServiceSlider } from "@/components/sections/service-slider";

// Buzzing-style restructure 2026-12-20: services are six numbered rows
// 01-06, all visible at once — no carousel slides, arrows or autoplay.
describe("service numbered rows", () => {
  it("shows all six service areas numbered 01-06 in Arabic", () => {
    const { container } = render(<ServiceSlider lang="ar" />);

    for (const title of [
      "استراتيجية العلامة والهوية",
      "الإخراج الإبداعي",
      "صناعة المحتوى",
      "إنتاج الفيديو",
      "حملات السوشيال ميديا",
      "الإعلانات والحملات الرقمية",
    ]) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    }
    for (const number of ["01", "02", "03", "04", "05", "06"]) {
      expect(screen.getByText(number)).toBeInTheDocument();
    }
    // Tag chips keep linking to the existing sub-services, and each row
    // keeps its group link.
    expect(screen.getByRole("link", { name: "تموضع" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /افتح هذا الملف/ })).toHaveLength(6);
    expect(container.querySelectorAll(".service-slide")).toHaveLength(0);
  });

  it("shows the requested English service names with no slider controls", () => {
    const { rerender } = render(<ServiceSlider lang="ar" />);
    rerender(<ServiceSlider lang="en" />);

    for (const title of [
      "Brand Strategy & Identity",
      "Creative Direction",
      "Content Creation",
      "Video Production",
      "Social Media Campaigns",
      "Advertising & Digital Campaigns",
    ]) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    }
    expect(screen.getAllByRole("link", { name: /Open this file/ })).toHaveLength(6);
    // No carousel controls at all: no pause/play, no prev/next arrows.
    expect(screen.queryByRole("button", { name: "Pause slider" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Play slider" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Previous service" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Next service" })).not.toBeInTheDocument();
  });
});
