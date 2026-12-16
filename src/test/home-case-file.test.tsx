import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Hero } from "@/components/sections/hero";

const section = {
  id: "hero",
  key: "hero",
  eyebrow_en: "Creative & Growth Agency",
  eyebrow_ar: "وكالة إبداع ونمو",
  headline_en: "You imagine. We create.",
  headline_ar: "أنت تتخيّل. نحن نصنع.",
  sub_en: "",
  sub_ar: "",
} as never;

const contact = {
  phone: "",
  phone_display: "",
  whatsapp: "",
  email: "",
  instagram_handle: "",
  instagram_url: "",
  markets_en: ["Egypt", "Saudi Arabia", "UAE"],
  markets_ar: ["مصر", "السعودية", "الإمارات"],
};

describe("home case-file hero", () => {
  it("renders the folder, stage tabs and sheet in English", () => {
    render(<Hero section={section} lang="en" contact={contact} />);

    expect(screen.getByText(/Case file · No\. 2026-001/)).toBeInTheDocument();
    expect(screen.getByText("[ your business ]")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("You imagine.We create.");
    expect(screen.getByRole("heading", { name: /Open the file\./ })).toBeInTheDocument();
    expect(screen.getByText("Identity, on paper.")).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("tab", { name: /Growth/ })[0]!);
    expect(screen.getByText("Growth you can measure.")).toBeInTheDocument();
    expect(screen.getAllByText("+121").length).toBeGreaterThan(1);
  });

  it("renders the same file in Arabic", () => {
    render(<Hero section={section} lang="ar" contact={contact} />);

    expect(screen.getByText(/ملف قضية · رقم 2026-001/)).toBeInTheDocument();
    expect(screen.getByText("[ مشروعك ]")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /افتح الملف\./ })).toBeInTheDocument();
    expect(screen.getByText("هوية على الورق.")).toBeInTheDocument();
  });
});
