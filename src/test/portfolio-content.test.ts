import { createElement } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorkArchive } from "@/components/sections/work/work-archive";
import { brandsForSector } from "@/lib/brand-groups";
import { fallbackSectors, sectorDetail } from "@/lib/fallback-content";

// Simplified archive (2026-12-16): one calm section after the case grid
// holding the sector images and the client logos together. One filter
// only (sector) plus one normalised-Arabic search that narrows company
// images and logos at the same time. No company chips, no per-company
// cards, no show-more pagination, and the four former documented cases
// never appear here.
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

function renderArchive() {
  const sectors = fallbackSectors.filter((s) =>
    ["beauty-aesthetics", "construction"].includes(s.slug),
  );
  return render(
    createElement(WorkArchive, {
      sectors,
      counts: { [sectors[0]!.id]: 10, [sectors[1]!.id]: 4 },
      lang: "ar",
    }),
  );
}

describe("work archive", () => {
  it("shows every sector image at once with its company caption, plus the logo wall", async () => {
    const { container } = renderArchive();
    await screen.findByRole("button", { name: /عمل مارفي 1/ });
    // All 10 images visible, no progressive reveal.
    expect(container.querySelectorAll('button[aria-label*="عمل مارفي"]')).toHaveLength(8);
    expect(container.querySelectorAll('button[aria-label*="عمل روزيل"]')).toHaveLength(2);
    expect(container.textContent).toContain("عيادة مارفي — عمل مارفي 1");
    expect(container.textContent).toContain("عرض 10 من 10 صور · 2 شركة · 68 شعارًا");
    expect(screen.queryByRole("button", { name: /عرض المزيد|عرض أقل|هذه الشركة فقط/ })).toBeNull();
    // Logos in the same section, contain-fit with explicit dimensions.
    expect(screen.getByRole("heading", { name: "شركات أخرى عملنا معها" })).toBeInTheDocument();
    const logo = container.querySelector('img[alt*="Pistachio"]')!;
    expect(logo).toHaveAttribute("loading", "lazy");
    expect(logo.className).toContain("object-contain");
    // The removed documented cases never appear in the archive.
    for (const name of ["Reflection Point", "Beauty Select", "Luxury", "خديجة", "حالة موثقة"]) {
      expect(container.textContent).not.toContain(name);
    }
    expect(container.querySelector('a[href*="/work/case/"]')).toBeNull();
  });

  it("has one sector filter with an active state", async () => {
    renderArchive();
    await screen.findByRole("button", { name: /عمل مارفي 1/ });
    const group = screen.getByRole("group", { name: "فلترة الأرشيف حسب القطاع" });
    const chips = group.querySelectorAll("button[aria-pressed]");
    expect(chips).toHaveLength(2);
    expect(chips[0]).toHaveAttribute("aria-pressed", "true");
    expect(chips[1]).toHaveAttribute("aria-pressed", "false");
  });

  it("searches companies and logos together with normalised Arabic", async () => {
    const { container } = renderArchive();
    await screen.findByRole("button", { name: /عمل مارفي 1/ });

    // ة written as ه must still find عيادة مارفي.
    fireEvent.change(screen.getByLabelText("ابحث باسم الشركة"), {
      target: { value: "عياده مارفي" },
    });
    expect(container.querySelectorAll('button[aria-label*="عمل مارفي"]')).toHaveLength(8);
    expect(container.querySelectorAll('button[aria-label*="عمل روزيل"]')).toHaveLength(0);

    // The same box finds a logo by name.
    fireEvent.change(screen.getByLabelText("ابحث باسم الشركة"), {
      target: { value: "pistachio" },
    });
    expect(container.querySelectorAll('button[aria-label*="عمل مارفي"]')).toHaveLength(0);
    expect(container.querySelector('img[alt*="Pistachio"]')).not.toBeNull();

    // Diacritics in the stored name (صيّب) must not hide the logo.
    fireEvent.change(screen.getByLabelText("ابحث باسم الشركة"), {
      target: { value: "صيب" },
    });
    expect(container.querySelector('img[alt*="صيّب"]')).not.toBeNull();

    fireEvent.change(screen.getByLabelText("ابحث باسم الشركة"), {
      target: { value: "شركة غير موجودة" },
    });
    expect(screen.getByText("لا شركة أو شعار بهذا الاسم في هذا القطاع.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "إظهار الكل" }));
    expect(await screen.findByRole("button", { name: /عمل مارفي 1/ })).toBeInTheDocument();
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
