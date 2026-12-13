import { createElement } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PortfolioUnified } from "@/components/sections/work/portfolio-unified";
import { brandsForSector } from "@/lib/brand-groups";
import { fallbackSectors, sectorDetail } from "@/lib/fallback-content";
import type { Media } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";

// The four former documented cases are gone from the Portfolio display:
// no cards, no "documented case" badge, no case counter — even when the
// caller still passes them in `cases`. What remains is sectors →
// companies → images, with company search/filter, a results counter
// and progressive "show more" image reveal.
const { fetchSector } = vi.hoisted(() => {
  const item = (id: string, brandSlug: string, label: string) => ({
    id,
    brand_slug: brandSlug,
    storage_path: `originals/beauty-aesthetics/${id}.jpg`,
    alt_ar: label,
    alt_en: label,
    width: 800,
    height: 1000,
    focal_x: 50,
    focal_y: 50,
    src: `/media/${id}.jpg`,
    webpSrcSet: "",
    avifSrcSet: "",
  });
  const items = [
    ...Array.from({ length: 8 }, (_, i) =>
      item(`marvy-${i + 1}`, "marvy-clinic", `عمل مارفي ${i + 1}`),
    ),
    ...Array.from({ length: 2 }, (_, i) => item(`rosel-${i + 1}`, "rosel", `عمل روزيل ${i + 1}`)),
  ];
  return {
    fetchSector: vi.fn(async () => ({ items, total: items.length })),
  };
});

vi.mock("@tanstack/react-start", () => ({
  useServerFn: () => fetchSector,
}));
vi.mock("@/lib/pages.functions", () => ({ getSectorContent: vi.fn() }));

const removedCases = [
  {
    id: "c1",
    slug: "reflection-point",
    title_en: "Reflection Point",
    title_ar: "Reflection Point",
  },
  { id: "c2", slug: "beauty-select", title_en: "Beauty Select", title_ar: "Beauty Select" },
  { id: "c3", slug: "luxury", title_en: "Luxury", title_ar: "Luxury" },
  { id: "c4", slug: "khadija", title_en: "Khadija", title_ar: "خديجة" },
] as unknown as Tables<"cases">[];

function renderPortfolio() {
  const sectors = fallbackSectors.filter((s) =>
    ["beauty-aesthetics", "construction"].includes(s.slug),
  );
  return render(
    createElement(PortfolioUnified, {
      sectors,
      counts: { [sectors[0]!.id]: 10, [sectors[1]!.id]: 4 },
      cases: removedCases,
      caseCovers: {},
      media: {} as Record<string, Media>,
      lang: "ar",
    }),
  );
}

describe("portfolio sectors and companies", () => {
  it("never renders the four removed cases, their badge or a case counter", async () => {
    const { container } = renderPortfolio();
    await screen.findByRole("heading", { name: "عيادة مارفي" });
    for (const name of [
      "Reflection Point",
      "Beauty Select",
      "Luxury",
      "Khadija",
      "خديجة",
      "حالة موثقة",
    ]) {
      expect(container.textContent).not.toContain(name);
    }
    expect(container.querySelector('a[href*="/work/case/"]')).toBeNull();
  });

  it("shows company cards with a results counter and reveals images progressively", async () => {
    const { container } = renderPortfolio();
    await screen.findByRole("heading", { name: "عيادة مارفي" });
    expect(screen.getByRole("heading", { name: "روزيل" })).toBeInTheDocument();
    // First page per company: 6 of Marvy's 8 + both of Rosel's.
    expect(container.textContent).toContain("عرض 8 من 10 من الصور · 2 من 2 شركة");
    expect(container.querySelectorAll('button[aria-label*="عمل مارفي"]')).toHaveLength(6);

    fireEvent.click(screen.getByRole("button", { name: /عرض المزيد من صور عيادة مارفي/ }));
    expect(container.querySelectorAll('button[aria-label*="عمل مارفي"]')).toHaveLength(8);
    expect(container.textContent).toContain("عرض 10 من 10 من الصور · 2 من 2 شركة");

    fireEvent.click(screen.getByRole("button", { name: "عرض أقل" }));
    expect(container.querySelectorAll('button[aria-label*="عمل مارفي"]')).toHaveLength(6);
  });

  it("searches companies by name and reports an empty result clearly", async () => {
    const { container } = renderPortfolio();
    await screen.findByRole("heading", { name: "عيادة مارفي" });

    fireEvent.change(screen.getByLabelText("ابحث باسم الشركة"), { target: { value: "روزيل" } });
    expect(screen.queryByRole("heading", { name: "عيادة مارفي" })).toBeNull();
    expect(screen.getByRole("heading", { name: "روزيل" })).toBeInTheDocument();
    expect(container.textContent).toContain("عرض 2 من 2 من الصور · 1 من 2 شركة");

    fireEvent.change(screen.getByLabelText("ابحث باسم الشركة"), {
      target: { value: "شركة غير موجودة" },
    });
    expect(screen.getByText("لا شركة بهذا الاسم في هذا القطاع.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "إظهار كل الشركات" }));
    expect(await screen.findByRole("heading", { name: "عيادة مارفي" })).toBeInTheDocument();
  });

  it("every sector carries grouped companies, so no sector box is empty", () => {
    expect(fallbackSectors).toHaveLength(8);
    for (const sector of fallbackSectors) {
      expect(brandsForSector(sector.slug).length).toBeGreaterThan(0);
    }
  });

  it("every sector has its own way-of-working description in both languages", () => {
    const introsAr = fallbackSectors.map((s) => s.intro_ar);
    const introsEn = fallbackSectors.map((s) => s.intro_en);
    expect(new Set(introsAr).size).toBe(8);
    expect(new Set(introsEn).size).toBe(8);
    for (const sector of fallbackSectors) {
      expect(sector.intro_ar.length).toBeGreaterThan(80);
      expect(sector.intro_en.length).toBeGreaterThan(80);
      const detail = sectorDetail[sector.slug]!;
      expect(detail.focus_ar.length).toBeGreaterThan(120);
      expect(detail.focus_en.length).toBeGreaterThan(120);
      expect(detail.points_ar).toHaveLength(4);
      expect(detail.points_en).toHaveLength(4);
    }
  });
});
