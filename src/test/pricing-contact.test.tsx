import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  budgetFitKind,
  estimateRange,
  planRecommendation,
  PLAN_RANGES_ESTIMATE,
  recommendedPlanSlug,
} from "@/lib/pricing-estimate";
import { packServiceNeeded } from "@/lib/contact";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { contactHref, parseContactPrefill } from "@/lib/contact-prefill";
import { PricingSection, type Plan } from "@/components/pricing/pricing-section";
import { ContactForm, CONTACT_SERVICES } from "@/components/sections/contact/contact-form";
import { Contact } from "@/components/sections/contact";
import type { Tables } from "@/integrations/supabase/types";

vi.mock("@tanstack/react-start", () => ({
  useServerFn: () => vi.fn(async () => ({ ok: true })),
}));
vi.mock("@/lib/contact.functions", () => ({ submitBrief: vi.fn() }));

describe("budget calculator logic", () => {
  it("never undercuts the Launch plan ($250–800) or exceeds $3,000", () => {
    for (const service of ["brand", "content", "performance", "full"])
      for (const market of ["EG", "SA", "AE"])
        for (const scope of ["starter", "ongoing", "scale"])
          for (const timeline of ["one-time", "monthly", "unsure"]) {
            const est = estimateRange(service, market, scope, timeline)!;
            expect(est.min).toBeGreaterThanOrEqual(est.per === "month" ? 400 : 250);
            expect(est.max).toBeGreaterThanOrEqual(est.per === "month" ? 1200 : 800);
            expect(est.max).toBeLessThanOrEqual(3000);
            expect(est.min).toBeLessThan(est.max);
          }
  });

  it("returns no estimate until service, market, scope and timeline are set", () => {
    expect(estimateRange("brand", "EG", "starter", "")).toBeNull();
    expect(estimateRange("brand", "EG", "", "one-time")).toBeNull();
    expect(estimateRange("", "EG", "starter", "one-time")).toBeNull();
    expect(estimateRange("brand", "", "starter", "one-time")).toBeNull();
  });

  it("only claims full coverage when the budget bottom reaches the estimate top", () => {
    const launch = { min: 250, max: 800, per: "project" as const };
    expect(budgetFitKind(launch, "low")).toBe("covers-low-end"); // $250–800 = Launch
    expect(budgetFitKind(launch, "mid")).toBe("covers-low-end"); // $400–1,200 = Growth
    expect(budgetFitKind(launch, "high")).toBe("full"); // $1,000–3,000 = Partner
    const big = { min: 1000, max: 3000, per: "month" as const };
    expect(budgetFitKind(big, "low")).toBe("below");
    expect(budgetFitKind(big, "mid")).toBe("may-reach-low-end");
    expect(budgetFitKind(big, "high")).toBe("covers-low-end");
    expect(budgetFitKind(launch, "")).toBe("");
  });
});

describe("calculator -> contact hand-off", () => {
  it("keeps structured params and drops unknown codes", () => {
    expect(
      parseContactPrefill({
        service: "brand",
        market: "EG",
        budget: "low",
        scope: "starter",
        timeline: "one-time",
        plan: "launch",
        summary: "x",
      }),
    ).toEqual({
      service: "brand",
      market: "EG",
      budget: "low",
      scope: "starter",
      timeline: "one-time",
      plan: "launch",
      summary: "x",
    });
    expect(
      parseContactPrefill({ service: "hax", market: "XX", budget: "brand · EG · starter · low" })
        .summary,
    ).toBeUndefined();
    expect(contactHref("ar", { service: "brand", market: "EG", budget: "low" })).toBe(
      "/ar/contact?service=brand&market=EG&budget=low",
    );
  });
});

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

function pick(label: string, option: string | RegExp) {
  fireEvent.click(
    screen.getByRole("combobox", {
      name: new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
    }),
  );
  fireEvent.click(screen.getByRole("option", { name: option }));
}

describe("PricingSection plan carousel", () => {
  it("starts on the first plan and resets there on language switch", () => {
    const { container, rerender } = render(
      <PricingSection teaser lang="ar" plans={plans} whatsapp="201000000000" />,
    );
    const row = container.querySelector("#pricing-plans") as HTMLElement;
    expect(row.scrollLeft).toBe(0);
    row.scrollLeft = -320;
    rerender(<PricingSection teaser lang="en" plans={plans} whatsapp="201000000000" />);
    expect(row.scrollLeft).toBe(0);
  });
});

describe("PricingSection calculator", () => {
  it("shows no send button early, floors at Launch, and links structured params", () => {
    render(<PricingSection lang="ar" plans={plans} whatsapp="201000000000" />);
    expect(screen.queryByRole("link", { name: "أرسل طلبي" })).toBeNull();
    pick("الخدمة", "الهوية البصرية");
    pick("السوق", "مصر");
    pick("حجم العمل", "بداية");
    // Timeline still missing: still no estimate/send.
    expect(screen.queryByRole("link", { name: "أرسل طلبي" })).toBeNull();
    pick("المدة", "مشروع مرة واحدة");
    pick("نطاق ميزانيتك (اختياري)", /250/);
    expect(document.body.textContent).toContain("$250 – $800");
    expect(document.body.textContent).not.toContain("EGP");
    expect(document.body.textContent).not.toContain("× 0.");
    expect(document.body.textContent).toContain("قد لا يغطي حدّه الأعلى");
    const send = screen.getByRole("link", { name: "أرسل طلبي" });
    const href = send.getAttribute("href")!;
    expect(href).toContain("service=brand");
    expect(href).toContain("market=EG");
    expect(href).toContain("scope=starter");
    expect(href).toContain("timeline=one-time");
    expect(href).toContain("budget=low");
    expect(href).toContain("plan=launch");
  });
});

const capabilities = [
  { id: "c1", discipline: "Brand", title_en: "Brand Identity", title_ar: "الهوية البصرية" },
  { id: "c2", discipline: "Content", title_en: "Content Creation", title_ar: "صناعة المحتوى" },
  { id: "c3", discipline: "Performance", title_en: "Media Buying", title_ar: "شراء الإعلانات" },
] as unknown as Tables<"capabilities">[];

describe("ContactForm", () => {
  it("pre-fills service/market/budget controls, folds steps, blocks jumping", () => {
    const { container } = render(
      <ContactForm
        lang="ar"
        capabilities={capabilities}
        initial={{ service: "performance", market: "SA", budget: "high", summary: "ملخص الحاسبة" }}
      />,
    );
    // Steps 2-4 actually folded; consent/submit inside final review step 4.
    expect(container.querySelector("#contact-step-2-body")!.className).toContain("hidden");
    expect(container.querySelector("#contact-step-3-body")!.className).toContain("hidden");
    expect(container.querySelector("#contact-step-4-body")!.className).toContain("hidden");
    expect(
      container
        .querySelector("#contact-step-4-body")!
        .contains(screen.getByRole("button", { name: "إرسال الطلب", hidden: true })),
    ).toBe(true);
    // Calculator summary is separate/editable, not dumped into message.
    expect(
      (screen.getByLabelText(/علامتك واقفة فين/, { selector: "textarea" }) as HTMLTextAreaElement)
        .value,
    ).toBe("");
    expect((screen.getByLabelText(/ملخص الحاسبة/) as HTMLTextAreaElement).value).toBe(
      "ملخص الحاسبة",
    );
    // Structured prefill landed on the real controls.
    expect((screen.getByLabelText("السعودية") as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText(/3,000/) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText("شراء الإعلانات") as HTMLInputElement).checked).toBe(true);
    // Egyptian placeholder is a real-format example; SA market prefilled +966.
    expect(screen.getByRole("combobox", { name: /كود الدولة/ }).textContent).toContain("+966");

    // No jumping: clicking step 3 with step 1 empty stays on step 1.
    fireEvent.click(screen.getByRole("button", { name: /الميزانية والتفاصيل/ }));
    expect(container.querySelector("#contact-step-3-body")!.className).toContain("hidden");
    expect(container.querySelector("#contact-step-1-body")!.className).not.toContain("hidden");
    expect(screen.getByLabelText(/^اسمك/).className).toContain("border-red-400");

    // Complete step 1 with a valid Egyptian mobile, then walk forward.
    fireEvent.change(screen.getByLabelText(/^اسمك/), { target: { value: "أحمد" } });
    fireEvent.change(screen.getByLabelText(/^العلامة \/ اسم نشاطك/), {
      target: { value: "علامتي" },
    });
    fireEvent.change(screen.getByLabelText(/^رقم الهاتف/), { target: { value: "1012345678" } });
    fireEvent.change(screen.getByLabelText(/^البريد الإلكتروني/), {
      target: { value: "a@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "تابع إلى مشروعك" }));
    expect(container.querySelector("#contact-step-2-body")!.className).not.toContain("hidden");
    expect(screen.getByRole("button", { name: /عنك/ }).textContent).toContain("مكتمل");
    fireEvent.click(screen.getByRole("button", { name: "تابع إلى الميزانية والتفاصيل" }));
    expect(container.querySelector("#contact-step-3-body")!.className).not.toContain("hidden");
    fireEvent.change(screen.getByLabelText(/علامتك واقفة فين/, { selector: "textarea" }), {
      target: { value: "علامة قائمة تحتاج محتوى وإعلانات" },
    });
    fireEvent.click(screen.getByRole("button", { name: "راجع قبل الإرسال" }));
    expect(container.querySelector("#contact-step-4-body")!.className).not.toContain("hidden");
    expect(document.body.textContent).toContain("يوم عمل واحد");

    // Submit is enabled without consent and validates on submit.
    const submit = screen.getByRole("button", {
      name: "إرسال الطلب",
      hidden: true,
    }) as HTMLButtonElement;
    expect(submit.disabled).toBe(false);
    fireEvent.click(submit);
    expect(screen.getByText("علّم على خانة الموافقة عشان تبعت طلبك.")).toBeTruthy();
  });

  it("accepts email alone without phone, and offers not-sure service", () => {
    render(<ContactForm lang="ar" capabilities={capabilities} />);
    fireEvent.change(screen.getByLabelText(/^اسمك/), { target: { value: "أحمد" } });
    fireEvent.change(screen.getByLabelText(/^العلامة \/ اسم نشاطك/), {
      target: { value: "علامتي" },
    });
    fireEvent.change(screen.getByLabelText(/^البريد الإلكتروني/), {
      target: { value: "a@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "تابع إلى مشروعك" }));
    expect(screen.getByLabelText(/لست متأكدًا بعد/)).toBeTruthy();
    expect(screen.queryByText("اكتب رقم هاتف صحيح.")).toBeNull();
  });

  it("rejects a malformed Egyptian mobile", () => {
    render(<ContactForm lang="ar" capabilities={capabilities} />);
    expect((screen.getByLabelText(/^رقم الهاتف/) as HTMLInputElement).placeholder).toBe(
      "10xx xxx xxxx",
    );
    fireEvent.change(screen.getByLabelText(/^اسمك/), { target: { value: "أحمد" } });
    fireEvent.change(screen.getByLabelText(/^العلامة \/ اسم نشاطك/), {
      target: { value: "علامتي" },
    });
    fireEvent.change(screen.getByLabelText(/^رقم الهاتف/), { target: { value: "12345" } });
    fireEvent.change(screen.getByLabelText(/^البريد الإلكتروني/), {
      target: { value: "a@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "تابع إلى مشروعك" }));
    expect(screen.getByText("صلّح رقم الهاتف أو امسحه، البريد اللي سيبته كفاية.")).toBeTruthy();
  });

  it("lets an empty optional message through step 3 to review", () => {
    const { container } = render(<ContactForm lang="ar" capabilities={capabilities} />);
    fireEvent.change(screen.getByLabelText(/^اسمك/), { target: { value: "أحمد" } });
    fireEvent.change(screen.getByLabelText(/^العلامة \/ اسم نشاطك/), {
      target: { value: "علامتي" },
    });
    fireEvent.change(screen.getByLabelText(/^البريد الإلكتروني/), {
      target: { value: "a@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "تابع إلى مشروعك" }));
    fireEvent.click(screen.getByLabelText("شراء الإعلانات"));
    fireEvent.click(screen.getByLabelText("مصر"));
    fireEvent.click(screen.getByRole("button", { name: "تابع إلى الميزانية والتفاصيل" }));
    expect(container.querySelector("#contact-step-3-body")!.className).not.toContain("hidden");
    fireEvent.click(screen.getByLabelText(/غير متأكد بعد/));
    // Message left blank: no 10-char minimum blocks the review step.
    expect(
      (screen.getByLabelText(/علامتك واقفة فين/, { selector: "textarea" }) as HTMLTextAreaElement)
        .value,
    ).toBe("");
    fireEvent.click(screen.getByRole("button", { name: "راجع قبل الإرسال" }));
    expect(container.querySelector("#contact-step-4-body")!.className).not.toContain("hidden");
    expect(screen.queryByText(/2000 حرف أو أقل/)).toBeNull();
  });
});

describe("recommended plan follows the estimate", () => {
  it("never recommends a plan on the other billing basis, across all 108 combinations", () => {
    let aboveCeiling = 0;
    for (const service of ["brand", "content", "performance", "full"])
      for (const market of ["EG", "SA", "AE"])
        for (const scope of ["starter", "ongoing", "scale"])
          for (const timeline of ["one-time", "monthly", "unsure"]) {
            const est = estimateRange(service, market, scope, timeline)!;
            const rec = planRecommendation(est);
            // Same basis only: a project never gets Growth/Partner, a
            // monthly estimate never gets Launch.
            if (rec.slug) expect(PLAN_RANGES_ESTIMATE[rec.slug]!.per).toBe(est.per);
            // Above the basis ceiling (project > Launch $800) the
            // result says so and recommends nothing.
            expect(est.planCeiling).toBe(est.per === "month" ? 3000 : 800);
            expect(est.abovePlanCeiling).toBe(est.max > est.planCeiling);
            if (est.abovePlanCeiling) {
              aboveCeiling += 1;
              expect(rec).toEqual({
                slug: null,
                status: "above-plan-ceiling",
                planCeiling: est.planCeiling,
                per: est.per,
              });
            } else {
              expect(rec.status).toBe("recommended");
              expect(rec.slug).not.toBeNull();
            }
          }
    // The cross-basis cases really occur in the matrix (they used to
    // recommend a monthly plan for a one-time project).
    expect(aboveCeiling).toBeGreaterThan(0);
  });

  it("reports a $2,100–3,000 one-time estimate as above the Launch ceiling, not as Partner", () => {
    const est = estimateRange("full", "SA", "scale", "one-time")!;
    expect(est).toEqual({
      min: 2100,
      max: 3000,
      per: "project",
      planCeiling: 800,
      abovePlanCeiling: true,
    });
    expect(recommendedPlanSlug(est)).toBeNull();
    expect(planRecommendation(est).status).toBe("above-plan-ceiling");
    expect(recommendedPlanSlug({ min: 250, max: 800, per: "project" })).toBe("launch");
    expect(recommendedPlanSlug({ min: 700, max: 900, per: "project" })).toBeNull();
    expect(recommendedPlanSlug({ min: 400, max: 1200, per: "month" })).toBe("growth");
    expect(recommendedPlanSlug({ min: 1000, max: 3000, per: "month" })).toBe("partner");
    expect(recommendedPlanSlug({ min: 400, max: 3200, per: "month" })).toBeNull();
    expect(recommendedPlanSlug(null)).toBeNull();
    expect(planRecommendation(null).status).toBe("no-estimate");
  });

  it("calculator UI recommends no monthly plan for a big one-time project", () => {
    render(<PricingSection lang="ar" plans={plans} whatsapp="201000000000" />);
    pick("الخدمة", "نظام متكامل");
    pick("السوق", "الإمارات");
    pick("حجم العمل", "توسع");
    pick("المدة", "مشروع مرة واحدة");
    expect(document.body.textContent).toContain("$2,250 – $3,000");
    expect(document.body.textContent).not.toContain("الباقة الأنسب مبدئيًا: الشريك");
    expect(document.body.textContent).not.toContain("الباقة الأنسب مبدئيًا: الانطلاق");
    const send = screen.getByRole("link", { name: "أرسل طلبي" });
    expect(send.getAttribute("href")).not.toContain("plan=");
    // Result bar sits in flow after the fields (a sticky bar covered
    // the lower calculator fields and their dropdowns).
    expect(send.closest(".sticky")).toBeNull();
  });
});

describe("all 42 services in the form", () => {
  it("lists 42 services in four groups, prefill still checks one", () => {
    expect(CONTACT_SERVICES).toHaveLength(42);
    expect(new Set(CONTACT_SERVICES.map((x) => x.group))).toEqual(
      new Set(["Strategy", "Brand", "Content", "Web"]),
    );
    const { container } = render(
      <ContactForm lang="ar" capabilities={capabilities} initial={{ service: "performance" }} />,
    );
    const boxes = container.querySelectorAll('input[name="service_needed"]');
    // 42 services + the not-sure/diagnostic option.
    expect(boxes).toHaveLength(43);
    expect((screen.getByLabelText("شراء الإعلانات") as HTMLInputElement).checked).toBe(true);
    for (const heading of [
      "التسويق والاستراتيجية",
      "العلامة والتصميم",
      "المحتوى والتسويق الرقمي والأداء",
      "المواقع والتطبيقات",
    ])
      expect(screen.getByText(heading)).toBeTruthy();
  });

  it("packs many chosen services within the 400-char cap, overflow kept", () => {
    const titles = CONTACT_SERVICES.map((x) => x.title_ar);
    const packed = packServiceNeeded(titles);
    expect(packed.service_needed.length).toBeLessThanOrEqual(400);
    expect(packed.overflow.length).toBeGreaterThan(0);
    expect(packed.service_needed.split("، ").length + packed.overflow.length).toBe(42);
  });

  it("phone/email say one of the two is enough, consent is not invalid before submit", () => {
    const { container } = render(<ContactForm lang="en" capabilities={capabilities} />);
    expect(
      screen.getByLabelText(/Phone \/ WhatsApp \(phone or email — one is enough\)/),
    ).toBeTruthy();
    expect(screen.getByLabelText(/Email \(phone or email — one is enough\)/)).toBeTruthy();
    expect(screen.getByText(/Egyptian mobile without the leading zero/)).toBeTruthy();
    const consent = container.querySelector("#contact-consent") as HTMLInputElement;
    expect(consent.required).toBe(false);
    expect(consent.getAttribute("aria-invalid")).toBeNull();
    expect(container.querySelector("#contact-consent-error")!.textContent).toBe("\u00a0");
    // Progress indicator 1/4 is present from the first screen.
    expect(screen.getByText("Step 1 of 4")).toBeTruthy();
    expect(screen.getByRole("progressbar", { name: "Form progress" })).toBeTruthy();
  });
});

describe("contact page order + market diagnostic intent", () => {
  it("form comes before the contact cards in DOM (mobile first screen)", () => {
    const section = {
      eyebrow_en: "Contact",
      eyebrow_ar: "تواصل",
      headline_en: "Tell us",
      headline_ar: "قول لنا",
      sub_en: "We reply",
      sub_ar: "نرد",
    } as unknown as Tables<"sections">;
    const contact = {
      whatsapp: "201000000000",
      phone: "+201000000000",
      phone_display: "+20 100 000 0000",
      email: "a@example.com",
    } as never;
    const { container } = render(
      <Contact section={section} contact={contact} capabilities={capabilities} lang="ar" />,
    );
    const form = container.querySelector("form")!;
    const whatsapp = screen.getByRole("link", { name: /كلمنا واتساب/ });
    expect(form.compareDocumentPosition(whatsapp) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("market diagnostic CTA carries intent=diagnostic", () => {
    const route = readFileSync(
      join(process.cwd(), "src/routes/$lang.markets.$market.tsx"),
      "utf-8",
    );
    expect(route).toContain('intent: "diagnostic"');
  });
});
