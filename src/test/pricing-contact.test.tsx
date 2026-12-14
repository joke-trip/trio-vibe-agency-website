import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { budgetFitKind, estimateRange } from "@/lib/pricing-estimate";
import { contactHref, parseContactPrefill } from "@/lib/contact-prefill";
import { PricingSection, type Plan } from "@/components/pricing/pricing-section";
import { ContactForm } from "@/components/sections/contact/contact-form";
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
    expect(parseContactPrefill({ service: "brand", market: "EG", budget: "low", scope: "starter", timeline: "one-time", plan: "launch", summary: "x" }))
      .toEqual({ service: "brand", market: "EG", budget: "low", scope: "starter", timeline: "one-time", plan: "launch", summary: "x" });
    expect(parseContactPrefill({ service: "hax", market: "XX", budget: "brand · EG · starter · low" }).summary).toBeUndefined();
    expect(contactHref("ar", { service: "brand", market: "EG", budget: "low" }))
      .toBe("/ar/contact?service=brand&market=EG&budget=low");
  });
});

const plans: Plan[] = [
  { slug: "launch", name_en: "Launch", name_ar: "الانطلاق", features_en: [], features_ar: [] },
  { slug: "growth", name_en: "Growth", name_ar: "النمو", features_en: [], features_ar: [], most_chosen: true },
  { slug: "partner", name_en: "Partner", name_ar: "الشريك", features_en: [], features_ar: [] },
];

function pick(label: string, option: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name: new RegExp("^" + label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }));
  fireEvent.click(screen.getByRole("button", { name: option }));
}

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
      <ContactForm lang="ar" capabilities={capabilities}
        initial={{ service: "performance", market: "SA", budget: "high", summary: "ملخص الحاسبة" }} />,
    );
    // Steps 2-4 actually folded; consent/submit inside final review step 4.
    expect(container.querySelector("#contact-step-2-body")!.className).toContain("hidden");
    expect(container.querySelector("#contact-step-3-body")!.className).toContain("hidden");
    expect(container.querySelector("#contact-step-4-body")!.className).toContain("hidden");
    expect(container.querySelector("#contact-step-4-body")!.contains(screen.getByRole("button", { name: "إرسال الطلب", hidden: true }))).toBe(true);
    // Calculator summary is separate/editable, not dumped into message.
    expect((screen.getByLabelText(/علامتك واقفة فين/, { selector: "textarea" }) as HTMLTextAreaElement).value).toBe("");
    expect((screen.getByLabelText(/ملخص الحاسبة/) as HTMLTextAreaElement).value).toBe("ملخص الحاسبة");
    // Structured prefill landed on the real controls.
    expect((screen.getByLabelText("السعودية") as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText(/3,000/) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText("شراء الإعلانات") as HTMLInputElement).checked).toBe(true);
    // Egyptian placeholder is a real-format example; SA market prefilled +966.
    expect(screen.getByRole("button", { name: /كود الدولة/ }).textContent).toContain("+966");

    // No jumping: clicking step 3 with step 1 empty stays on step 1.
    fireEvent.click(screen.getByRole("button", { name: /الميزانية والتفاصيل/ }));
    expect(container.querySelector("#contact-step-3-body")!.className).toContain("hidden");
    expect(container.querySelector("#contact-step-1-body")!.className).not.toContain("hidden");
    expect(screen.getByLabelText(/اسمك/).className).toContain("border-red-400");

    // Complete step 1 with a valid Egyptian mobile, then walk forward.
    fireEvent.change(screen.getByLabelText(/اسمك/), { target: { value: "أحمد" } });
    fireEvent.change(screen.getByLabelText(/العلامة/), { target: { value: "علامتي" } });
    fireEvent.change(screen.getByLabelText(/رقم الهاتف/), { target: { value: "1012345678" } });
    fireEvent.change(screen.getByLabelText(/البريد الإلكتروني/), { target: { value: "a@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "تابع إلى مشروعك" }));
    expect(container.querySelector("#contact-step-2-body")!.className).not.toContain("hidden");
    expect(screen.getByRole("button", { name: /عنك/ }).textContent).toContain("مكتمل");
    fireEvent.click(screen.getByRole("button", { name: "تابع إلى الميزانية والتفاصيل" }));
    expect(container.querySelector("#contact-step-3-body")!.className).not.toContain("hidden");
    fireEvent.change(screen.getByLabelText(/علامتك واقفة فين/, { selector: "textarea" }), { target: { value: "علامة قائمة تحتاج محتوى وإعلانات" } });
    fireEvent.click(screen.getByRole("button", { name: "راجع قبل الإرسال" }));
    expect(container.querySelector("#contact-step-4-body")!.className).not.toContain("hidden");
    expect(document.body.textContent).toContain("يوم عمل واحد");

    // Submit is enabled without consent and validates on submit.
    const submit = screen.getByRole("button", { name: "إرسال الطلب", hidden: true }) as HTMLButtonElement;
    expect(submit.disabled).toBe(false);
    fireEvent.click(submit);
    expect(screen.getByText("علّم على خانة الموافقة عشان تبعت طلبك.")).toBeTruthy();
  });

  it("accepts email alone without phone, and offers not-sure service", () => {
    render(<ContactForm lang="ar" capabilities={capabilities} />);
    fireEvent.change(screen.getByLabelText(/اسمك/), { target: { value: "أحمد" } });
    fireEvent.change(screen.getByLabelText(/العلامة/), { target: { value: "علامتي" } });
    fireEvent.change(screen.getByLabelText(/البريد الإلكتروني/), { target: { value: "a@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "تابع إلى مشروعك" }));
    expect(screen.getByLabelText(/لست متأكدًا بعد/)).toBeTruthy();
    expect(screen.queryByText("اكتب رقم هاتف صحيح.")).toBeNull();
  });

  it("rejects a malformed Egyptian mobile", () => {
    render(<ContactForm lang="ar" capabilities={capabilities} />);
    expect((screen.getByLabelText(/رقم الهاتف/) as HTMLInputElement).placeholder).toBe("10 1234 5678");
    fireEvent.change(screen.getByLabelText(/اسمك/), { target: { value: "أحمد" } });
    fireEvent.change(screen.getByLabelText(/العلامة/), { target: { value: "علامتي" } });
    fireEvent.change(screen.getByLabelText(/رقم الهاتف/), { target: { value: "12345" } });
    fireEvent.change(screen.getByLabelText(/البريد الإلكتروني/), { target: { value: "a@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "تابع إلى مشروعك" }));
    expect(screen.getByText("اكتب رقم هاتف صحيح.")).toBeTruthy();
  });

  it("lets an empty optional message through step 3 to review", () => {
    const { container } = render(<ContactForm lang="ar" capabilities={capabilities} />);
    fireEvent.change(screen.getByLabelText(/اسمك/), { target: { value: "أحمد" } });
    fireEvent.change(screen.getByLabelText(/العلامة/), { target: { value: "علامتي" } });
    fireEvent.change(screen.getByLabelText(/البريد الإلكتروني/), { target: { value: "a@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "تابع إلى مشروعك" }));
    fireEvent.click(screen.getByLabelText("شراء الإعلانات"));
    fireEvent.click(screen.getByLabelText("مصر"));
    fireEvent.click(screen.getByRole("button", { name: "تابع إلى الميزانية والتفاصيل" }));
    expect(container.querySelector("#contact-step-3-body")!.className).not.toContain("hidden");
    fireEvent.click(screen.getByLabelText(/غير متأكد بعد/));
    // Message left blank: no 10-char minimum blocks the review step.
    expect((screen.getByLabelText(/علامتك واقفة فين/, { selector: "textarea" }) as HTMLTextAreaElement).value).toBe("");
    fireEvent.click(screen.getByRole("button", { name: "راجع قبل الإرسال" }));
    expect(container.querySelector("#contact-step-4-body")!.className).not.toContain("hidden");
    expect(screen.queryByText(/2000 حرف أو أقل/)).toBeNull();
  });
});
