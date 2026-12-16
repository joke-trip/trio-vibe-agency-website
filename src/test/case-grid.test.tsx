import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CaseGrid, type CaseFilter } from "@/components/sections/work/case-grid";

// Simplified portfolio grid: every case visible at once as a unified
// card, one service filter with active state, results count and reset.
// No dossier carousel, no file drawer, no drag stepping, no four-way
// service navigation on the portfolio page.
describe("case grid", () => {
  it("shows all twenty cases as unified cards linking to their case pages", () => {
    const { container } = render(<CaseGrid lang="ar" filter="all" onFilterChange={() => {}} />);
    const links = container.querySelectorAll('a[href*="/ar/work/case/"]');
    expect(links).toHaveLength(20);
    expect(screen.getByRole("heading", { name: "MCC" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "INTEXT" })).toBeInTheDocument();
    // Card carries sector, market and a result line.
    expect(container.textContent).toContain("لاندسكيب ومقاولات متخصصة");
    expect(container.textContent).toContain("عقود جديدة مُبلَّغة في 3 أشهر");
    expect(container.textContent).toContain("عرض 20 من 20 حالةً");
    // No dossier/drawer/stepping remnants.
    expect(container.querySelector("[data-case-tab]")).toBeNull();
    expect(screen.queryByRole("button", { name: /الملف التالي|الملف السابق/ })).toBeNull();
    // Images: fixed ratio, explicit dimensions, lazy.
    const img = container.querySelector("img")!;
    expect(img).toHaveAttribute("width", "1440");
    expect(img).toHaveAttribute("height", "900");
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img.className).toContain("aspect-[16/10]");
    expect(img.className).toContain("object-contain");
  });

  it("filters by the one service filter, reports the count and resets", () => {
    const onFilterChange = vi.fn<(filter: CaseFilter) => void>();
    const { container, rerender } = render(
      <CaseGrid lang="en" filter="all" onFilterChange={onFilterChange} />,
    );
    const websites = screen.getByRole("button", { name: /Websites & Apps/ });
    expect(websites).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(websites);
    expect(onFilterChange).toHaveBeenCalledWith("websites-apps");

    // The route owns the value (URL ?service=…); rerender as it would.
    rerender(<CaseGrid lang="en" filter="websites-apps" onFilterChange={onFilterChange} />);
    expect(container.querySelectorAll('a[href*="/en/work/case/"]')).toHaveLength(12);
    expect(container.textContent).toContain("Showing 12 of 20 cases");
    expect(screen.getByRole("button", { name: /Websites & Apps/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: /Reset filter/ }));
    expect(onFilterChange).toHaveBeenLastCalledWith("all");
    rerender(<CaseGrid lang="en" filter="all" onFilterChange={onFilterChange} />);
    expect(container.querySelectorAll('a[href*="/en/work/case/"]')).toHaveLength(20);
    expect(screen.queryByRole("button", { name: /Reset filter/ })).toBeNull();
  });
});
