import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CaseStudies } from "@/components/sections/work/case-studies";

describe("case-study dossier board", () => {
  it("opens one file at a time and swaps it from the drawer", () => {
    render(<CaseStudies lang="ar" />);

    expect(screen.getByRole("heading", { name: "INTEXT" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /افتح ملف القضية/ })).toHaveLength(20);
    fireEvent.click(screen.getByRole("button", { name: /01 MCC .*افتح ملف القضية/ }));
    expect(screen.getByRole("heading", { name: "MCC" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /افتح الملف كاملًا/ })).toHaveAttribute(
      "href",
      "/ar/work/case/mcc-security",
    );
  });

  it("filters the drawer by service area", () => {
    render(<CaseStudies lang="en" />);
    fireEvent.click(screen.getAllByRole("button", { name: /Websites & Apps/ })[0]!);
    expect(screen.getAllByRole("button", { name: /open the case file/ })).toHaveLength(12);
    fireEvent.click(screen.getAllByRole("button", { name: /Marketing & Strategy/ })[0]!);
    expect(screen.getAllByRole("button", { name: /open the case file/ })).toHaveLength(11);
  });
});

import { beforeAfterPairs } from "@/components/sections/work/before-after-pairs";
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
