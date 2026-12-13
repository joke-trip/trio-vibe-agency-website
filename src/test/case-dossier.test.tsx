import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CaseStudies } from "@/components/sections/work/case-studies";

describe("case-study dossier board", () => {
  it("opens one file at a time and swaps it from the drawer", () => {
    render(<CaseStudies lang="ar" />);

    // Default open file is the strongest performance case.
    expect(screen.getByRole("heading", { name: "Egypt National Expo" })).toBeInTheDocument();
    expect(screen.getByText("4M")).toBeInTheDocument();
    // All ten files sit in the drawer.
    expect(screen.getAllByRole("button", { name: /افتح ملف/ })).toHaveLength(10);

    fireEvent.click(screen.getByRole("button", { name: "افتح ملف 01: Zoser Tech" }));
    expect(screen.getByRole("heading", { name: "Zoser Tech" })).toBeInTheDocument();
    expect(screen.queryByText("4M")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /افتح الملف كاملًا/ })).toHaveAttribute(
      "href",
      "/ar/work/case/zoser-tech-egypt",
    );
  });

  it("filters the drawer by performance and scope", () => {
    render(<CaseStudies lang="en" />);

    fireEvent.click(screen.getByRole("button", { name: /Web & design/ }));
    expect(screen.getAllByRole("button", { name: /Open file/ })).toHaveLength(5);
    expect(screen.getByRole("heading", { name: "Zoser Tech" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Performance/ }));
    expect(screen.getAllByRole("button", { name: /Open file/ })).toHaveLength(5);
    expect(screen.getByRole("heading", { name: "Egypt National Expo" })).toBeInTheDocument();
  });
});

import { beforeAfterPairs } from "@/components/sections/work/before-after";
import { caseDetails } from "@/lib/case-studies-detail";

describe("before/after pairs", () => {
  it("derives the four real Pro English pairs and none elsewhere", () => {
    expect(beforeAfterPairs(caseDetails["proenglish-uae"]!.gallery).map((p) => p.key)).toEqual([
      "home", "courses", "course-page", "mobile",
    ]);
    expect(beforeAfterPairs(caseDetails["zoser-tech-egypt"]!.gallery)).toEqual([]);
    expect(beforeAfterPairs(caseDetails["life-ev"]!.gallery)).toEqual([]);
  });
});
