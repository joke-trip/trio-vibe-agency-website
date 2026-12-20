import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Proof } from "@/components/sections/proof";

const section = {
  id: "proof",
  key: "proof",
  eyebrow_en: "04 — Trio Vibe in numbers",
  eyebrow_ar: "Trio Vibe بالأرقام",
  headline_en: "Results",
  headline_ar: "النتائج",
  sub_en: "",
  sub_ar: "",
} as never;

describe("home results counters", () => {
  it("shows the approved Arabic counters without the old case cards", () => {
    const { container } = render(
      <Proof compact section={section} cases={[]} media={{}} lang="ar" />,
    );

    expect(screen.getByRole("heading", { name: "04 — Trio Vibe بالأرقام" })).toBeInTheDocument();
    for (const label of ["سنة خبرة", "حملة نفّذناها", "عميل عملنا معه", "إنفاق إعلاني"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect([...container.querySelectorAll(".sr-only")].map((node) => node.textContent)).toEqual([
      "+04",
      "+121",
      "+95",
      "+$120K",
    ]);
    expect(container.textContent).not.toContain("Beauty Select");
    expect(container.textContent).not.toContain("Reflection Point");
    expect(container.textContent).not.toContain("خديجة");
    expect(container.textContent).not.toContain("Luxury");
  });

  it("shows the same counters in English", () => {
    render(<Proof compact section={section} cases={[]} media={{}} lang="en" />);

    expect(screen.getByRole("heading", { name: "04 — Trio Vibe in numbers" })).toBeInTheDocument();
    for (const label of [
      "Years of experience",
      "Campaigns we've run",
      "Clients served",
      "Ad spend",
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });
});
