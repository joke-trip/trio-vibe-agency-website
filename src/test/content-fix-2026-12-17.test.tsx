import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { normalizeArticleBody } from "@/lib/article-body";
import { ogArticleBodies } from "@/lib/og-article-bodies.server";
import { estimateRange, recommendedPlanSlug } from "@/lib/pricing-estimate";
import { ogServiceBySlug, ogServiceIncludes } from "@/lib/og-services";
import { caseDetails } from "@/lib/case-studies-detail";
import { ogCaseGallery } from "@/lib/og-case-gallery";
import { ogClientLogos as clientLogos } from "@/lib/og-client-logos";
import { PricingSection, type Plan } from "@/components/pricing/pricing-section";
import { InsightsIndex } from "@/components/insights/insights-index";
import type { InsightsContent } from "@/lib/content.types";

describe("article lists: bullet + number", () => {
  it("converts flattened numbered items to a real ordered list", () => {
    const body = normalizeArticleBody(
      "Intro\n\n- *1*First thing\n- *2***Label:** second\n\n- **1. Ready:** yes\n- **2. Close:** maybe",
      "en",
    );
    expect(body).toContain("1. First thing");
    expect(body).toContain("2. **Label:** second");
    expect(body).toContain("1. **Ready:** yes");
    expect(body).not.toMatch(/^- \*\*\d/m);
  });

  it("leaves no bullet+number line in any transferred body (ar/en)", () => {
    for (const [slug, bodies] of Object.entries(ogArticleBodies)) {
      for (const lang of ["ar", "en"] as const) {
        const body = normalizeArticleBody(bodies[lang], lang);
        expect(body, `${slug}/${lang}`).not.toMatch(/^\s*[-*]\s+\*\*\d+[.)]/m);
        if (lang === "en") {
          expect(body, slug).not.toContain("«");
          expect(body, slug).not.toContain("»");
          expect(body, slug).not.toMatch(/\d+pages\b/);
        }
      }
    }
  }, 30_000);

  it("keeps PageSpeed as one word in the speed article heading", () => {
    const body = normalizeArticleBody(ogArticleBodies["website-speed-business-decision"]!.ar, "ar");
    expect(body).toContain("## ازاي تقروا تقرير PageSpeed من غير ما تتوهوا");
    expect(body).not.toContain("Page Speed");
  });

  it("uses English quotes and spaced counts in English copy", () => {
    const body = normalizeArticleBody("He said «too expensive» across 11pages of notes.", "en");
    expect(body).toContain("“too expensive”");
    expect(body).toContain("11 pages");
    // Arabic keeps its own quotation marks.
    expect(normalizeArticleBody("قال «غالي»", "ar")).toContain("«غالي»");
  });
});

describe("calculator: identity + monthly conflict", () => {
  it("redirects brand/monthly to the Launch project basis, prices unchanged", () => {
    const est = estimateRange("brand", "EG", "ongoing", "monthly")!;
    expect(est.per).toBe("project");
    expect(est.identityRedirectedToProject).toBe(true);
    expect(est.min).toBe(250);
    expect(est.max).toBe(800);
    expect(recommendedPlanSlug(est)).toBe("launch");
  });

  it("never flags the redirect for other services or timelines", () => {
    expect(
      estimateRange("content", "EG", "ongoing", "monthly")!.identityRedirectedToProject,
    ).toBeUndefined();
    expect(
      estimateRange("brand", "EG", "ongoing", "one-time")!.identityRedirectedToProject,
    ).toBeUndefined();
    expect(estimateRange("brand", "EG", "ongoing", "unsure")!.per).toBe("project");
  });

  it("explains the redirect in the UI and recommends Launch, not Growth", () => {
    const plans: Plan[] = [
      { slug: "launch", name_en: "Launch", name_ar: "الانطلاق", features_en: [], features_ar: [] },
      {
        slug: "growth",
        name_en: "Growth",
        name_ar: "النمو",
        features_en: [],
        features_ar: [],
        most_chosen: true,
      },
      { slug: "partner", name_en: "Partner", name_ar: "الشريك", features_en: [], features_ar: [] },
    ];
    render(<PricingSection lang="ar" plans={plans} whatsapp="201000000000" />);
    const pick = (label: string, option: string) => {
      fireEvent.click(screen.getByRole("combobox", { name: new RegExp("^" + label) }));
      fireEvent.click(screen.getByRole("option", { name: option }));
    };
    pick("الخدمة", "الهوية البصرية");
    pick("السوق", "مصر");
    pick("حجم العمل", "مستمر");
    pick("المدة", "شهري");
    expect(document.body.textContent).toContain("باقة النمو الشهرية لا تشمل إنشاء الهوية");
    expect(document.body.textContent).toContain("الباقة الأنسب مبدئيًا: الانطلاق");
    expect(document.body.textContent).not.toContain("الباقة الأنسب مبدئيًا: النمو");
    const send = screen.getByRole("link", { name: "أرسل طلبي" });
    expect(send.getAttribute("href")).toContain("plan=launch");
    // The written summary (with the redirect note) rides the WhatsApp
    // hand-off; the contact link carries the structured plan=launch.
    const whatsapp = screen.getByRole("link", { name: /WhatsApp/ });
    expect(decodeURIComponent(whatsapp.getAttribute("href")!)).toContain("الهوية مشروع مرة واحدة");
  });
});

describe("SEO service content", () => {
  it("gives seo/local-seo/technical-seo real SEO deliverables in both languages", () => {
    for (const slug of ["seo", "local-seo", "technical-seo"]) {
      const includes = ogServiceIncludes(ogServiceBySlug.get(slug)!);
      const all = [...includes.en, ...includes.ar].join(" ");
      expect(all, slug).toMatch(
        /Search Console|Google Business Profile|Crawl|الزحف|ملف النشاط|كلمات مفتاحية/,
      );
      expect(all, slug).not.toMatch(/saves|shares|الحفظ والمشاركة|نشر بلا نظام/i);
    }
  });

  it("service route depth copy for SEO is about search, not social", () => {
    const source = readFileSync(join(process.cwd(), "src/routes/$lang.services.$slug.tsx"), "utf8");
    const seoDepth = source.slice(
      source.indexOf("const seoDepth"),
      source.indexOf("const depthForService"),
    );
    expect(seoDepth).toContain("Search Console");
    expect(seoDepth).toContain("محركات البحث");
    expect(seoDepth).not.toMatch(/saves, shares|الحفظ والمشاركة/);
  });
});

describe("category H1 does not duplicate the service H1", () => {
  it("renders 'SEO articles' / 'مقالات …' on category pages", () => {
    const content = {
      lang: "en",
      categories: [{ id: "c1", slug: "seo", title_en: "SEO", title_ar: "تحسين محركات البحث" }],
      articles: [],
      media: {},
      total: 0,
      page: 1,
      query: "",
      category: "seo",
      featured: null,
    } as unknown as InsightsContent;
    render(<InsightsIndex content={content} categoryPage />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("SEO articles");
  });
});

describe("case video captions + owned alt data", () => {
  it("ships valid descriptive WebVTT for the Pro English reel (no speech, on-screen text)", () => {
    const captions = caseDetails["proenglish-uae"]!.videoCaptions!;
    for (const vtt of [captions.ar, captions.en]) {
      expect(vtt.startsWith("WEBVTT")).toBe(true);
      const cues = [...vtt.matchAll(/(\d{2}:\d{2}\.\d{3}) --> (\d{2}:\d{2}\.\d{3})/g)];
      expect(cues.length).toBeGreaterThanOrEqual(10);
      expect(cues[0]![1]).toBe("00:00.000");
      expect(cues.at(-1)![2]).toBe("00:35.000");
    }
    expect(captions.ar).toContain("[موسيقى]");
    expect(captions.en).toContain("[Music]");
  });

  it("every owned gallery/logo alt is a real description, never empty", () => {
    for (const images of Object.values(ogCaseGallery))
      for (const image of images) {
        expect(image.alt_en.trim().length, image.src).toBeGreaterThan(8);
        expect(image.alt_ar.trim().length, image.src).toBeGreaterThan(4);
      }
    for (const logo of clientLogos) {
      expect(logo.alt_en.trim().length, logo.src).toBeGreaterThan(8);
      expect(logo.alt_ar.trim().length, logo.src).toBeGreaterThan(4);
    }
    for (const detail of Object.values(caseDetails))
      for (const image of detail.gallery) {
        expect(image.alt_en.trim(), image.src).not.toBe("");
        expect(image.alt_ar.trim(), image.src).not.toBe("");
      }
  });
});
