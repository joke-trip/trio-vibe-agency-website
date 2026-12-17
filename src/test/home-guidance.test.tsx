import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HomeGuidance, HomeSituations } from "@/components/sections/home-guidance";

describe("homepage guidance from the previous agency site", () => {
  it("lets Arabic visitors choose a situation without events", () => {
    const { container } = render(
      <>
        <HomeSituations lang="ar" />
        <HomeGuidance lang="ar" />
      </>,
    );
    expect(
      screen.getByRole("heading", { name: "العميل لا يطلب خدمة. يطلب تغييرًا في النتيجة." }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "البيع للشركات" }));
    expect(screen.getByRole("heading", { name: "البيع للشركات" })).toBeInTheDocument();
    expect(screen.getByText("بروفايل شركة وعروض تقديمية")).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/فعاليات|معارض|أجنحة/);
    expect(
      screen.getByRole("heading", { name: "مشروع محدد، أو فريق تسويق مستمر." }),
    ).toBeInTheDocument();
  });

  it("folds later FAQ questions on phones without removing any", () => {
    render(<HomeGuidance lang="ar" />);
    const later = screen.getByRole("button", { name: "الدفع بيتم إزاي؟" });
    // Folded (mobile) but still in the DOM and shown on desktop.
    expect(later.parentElement?.className).toContain("hidden");
    expect(later.parentElement?.className).toContain("lg:block");
    fireEvent.click(screen.getByRole("button", { name: "عرض كل الأسئلة (7)" }));
    expect(later.parentElement?.className).not.toContain("hidden");
    fireEvent.click(later);
    expect(screen.getByText(/العرض النهائي بيصدر كتابةً/)).toBeInTheDocument();
  });

  it("shows the four adapted service situations in English", () => {
    render(<HomeSituations lang="en" />);
    for (const title of [
      "Starting or launching",
      "Growing what already sells",
      "Entering a new market",
      "Selling to companies",
      "Refreshing the brand",
    ]) {
      expect(screen.getByRole("button", { name: title })).toBeInTheDocument();
    }
  });
});
