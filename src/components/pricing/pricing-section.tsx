import { useEffect, useMemo, useRef, useState } from "react";
import { Check } from "lucide-react";
import { BrandSelect, WhatsAppIcon } from "@/components/ui/brand-select";
import { budgetFitKind, estimateRange } from "@/lib/pricing-estimate";
import { contactHref } from "@/lib/contact-prefill";
import { planDetails } from "@/lib/master-audit-content";
export type Plan = { slug: string; name_en: string; name_ar: string; promise_en?: string | undefined; promise_ar?: string | undefined; who_en?: string | undefined; who_ar?: string | undefined; features_en: string[]; features_ar: string[]; deliverables_en?: string[] | undefined; deliverables_ar?: string[] | undefined; excluded_en?: string | undefined; excluded_ar?: string | undefined; duration_en?: string | undefined; duration_ar?: string | undefined; price_from?: number | null; billing_period?: string | null; most_chosen?: boolean };
const markets = [{ v: "EG", en: "Egypt", ar: "مصر" }, { v: "SA", en: "Saudi Arabia", ar: "السعودية" }, { v: "AE", en: "UAE", ar: "الإمارات" }];
const services = [{ v: "brand", en: "Brand identity", ar: "الهوية البصرية" }, { v: "content", en: "Content & social", ar: "المحتوى والسوشيال" }, { v: "performance", en: "Performance & media buying", ar: "الأداء والميديا باينج" }, { v: "full", en: "Full system", ar: "نظام متكامل" }];
// Wide, honest USD ranges calibrated to the Egyptian/Gulf market (owner
// decision 2026-12-13): Egypt packages run lower, Gulf retainers higher.
// Final quote is fixed in writing after a short call; ad spend is separate.
export const PLAN_RANGES: Record<string, { min: number; max: number; per: "project" | "month" }> = {
  launch: { min: 250, max: 800, per: "project" },
  growth: { min: 400, max: 1200, per: "month" },
  partner: { min: 1000, max: 3000, per: "month" },
};
const fmt = (n: number) => n.toLocaleString("en-US");
export function PricingSection({ lang, plans, whatsapp, teaser = false, headingLevel = 2 }: { lang: "en" | "ar"; plans: Plan[]; whatsapp?: string; teaser?: boolean; headingLevel?: 1 | 2 }) {
  const ar = lang === "ar";
  const [service, setService] = useState(""); const [market, setMarket] = useState(""); const [scope, setScope] = useState(""); const [timeline, setTimeline] = useState(""); const [budget, setBudget] = useState("");
  // Choices survive navigation/reload within the session — a client who
  // checks the work page mid-calculation must not start over.
  const restored = useRef(false);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("tv-calc");
      if (raw) { const v = JSON.parse(raw); setService(v.service ?? ""); setMarket(v.market ?? ""); setScope(v.scope ?? ""); setTimeline(v.timeline ?? ""); setBudget(v.budget ?? ""); }
    } catch { /* private mode */ }
    restored.current = true;
  }, []);
  useEffect(() => {
    if (!restored.current) return;
    try { sessionStorage.setItem("tv-calc", JSON.stringify({ service, market, scope, timeline, budget })); } catch { /* ignore */ }
  }, [service, market, scope, timeline, budget]);
  // Estimate appears only once service, market, scope AND timeline are
  // chosen — the per-project/per-month basis depends on the timeline, and
  // the send buttons must not appear before the calculator is complete.
  const complete = Boolean(service && market && scope && timeline);
  const estimate = useMemo(() => estimateRange(service, market, scope, timeline), [service, market, scope, timeline]);
  const recommended = useMemo(() => {
    if (!service) return null;
    const bySlug = (slug: string, i: number) => plans.find(p => p.slug === slug) ?? plans[i];
    if (timeline === "one-time") return bySlug("launch", 0);
    if (service === "full" || scope === "scale") return bySlug("partner", 2);
    if (service === "brand" && timeline !== "monthly") return bySlug("launch", 0);
    return bySlug("growth", 1);
  }, [service, scope, timeline, plans]);
  // A budget range only "fully covers" when its bottom reaches the top of
  // the estimate; overlaps are described as partial, never as coverage.
  const budgetFit = useMemo(() => {
    switch (budgetFitKind(estimate, budget)) {
      case "below": return ar ? "نطاقك المختار أقل من تقدير هذا الحجم؛ قلّل حجم العمل أو ارفع النطاق." : "Your chosen budget sits below this estimate; reduce scope or raise the range.";
      case "full": return ar ? "حتى الحد الأدنى لنطاقك يغطي هذا التقدير بالكامل." : "Even the bottom of your budget range fully covers this estimate.";
      case "covers-low-end": return ar ? "نطاقك يغطي الحد الأدنى لهذا التقدير، لكنه قد لا يغطي حدّه الأعلى؛ الرقم النهائي يثبت بعد مكالمة قصيرة." : "Your budget covers the low end of this estimate but may not reach its top; the final figure is fixed after a short call.";
      case "may-reach-low-end": return ar ? "نطاقك قد يصل إلى بداية هذا التقدير فقط حسب ميزانيتك الفعلية داخله، ولا يغطيه بالكامل؛ الرقم النهائي يثبت بعد مكالمة قصيرة." : "Your budget may only reach the start of this estimate, depending on where inside the range you sit — it does not cover it in full; the final figure is fixed after a short call.";
      default: return "";
    }
  }, [estimate, budget, ar]);
  // Human-readable summary only — internal codes never reach the client.
  const labelOf = (list: { v: string; en: string; ar: string }[], v: string) => { const hit = list.find((x) => x.v === v); return hit ? (ar ? hit.ar : hit.en) : v; };
  const scopeLabel = { starter: ar ? "بداية" : "Starter", ongoing: ar ? "مستمر" : "Ongoing", scale: ar ? "توسع" : "Scale" }[scope] ?? scope;
  const timelineLabel = { "one-time": ar ? "مشروع مرة واحدة" : "One-time project", monthly: ar ? "شهري" : "Monthly", unsure: ar ? "غير متأكد بعد" : "Not sure" }[timeline] ?? timeline;
  // LRI/PDI isolates keep "$250 – $800" reading left-to-right inside RTL
  // text instead of visually reversing to 500–100.
  const iso = (s: string) => "\u2066" + s + "\u2069";
  const budgetLabel = iso({ low: "$250 – $800", mid: "$400 – $1,200", high: "$1,000 – $3,000" }[budget] ?? budget);

  const range = (min: number, max: number, sym: string) => iso(sym + fmt(min) + " – " + sym + fmt(max));
  // USD only: no converted local-currency figure is claimed, because no
  // sourced, dated exchange rate backs one.
  const estimateText = estimate
    ? ar
      ? "النطاق التقديري: " + range(estimate.min, estimate.max, "$") + " " + (estimate.per === "month" ? "شهريًا" : "للمشروع") + (timeline === "unsure" ? " (بافتراض " + (estimate.per === "month" ? "اشتراك شهري" : "مشروع مرة واحدة") + " لأنك غير متأكد بعد — نثبّت ذلك معًا في المكالمة)" : "")
      : "Estimated range: " + range(estimate.min, estimate.max, "$") + (estimate.per === "month" ? " / month" : " per project") + (timeline === "unsure" ? " (assuming " + (estimate.per === "month" ? "a monthly retainer" : "a one-time project") + " since you are not sure yet — we will settle it together on the call)" : "")
    : "";
  const missing = [
    !service && (ar ? "الخدمة" : "service"),
    !market && (ar ? "السوق" : "market"),
    !scope && (ar ? "حجم العمل" : "scope"),
    !timeline && (ar ? "المدة" : "timeline"),
  ].filter(Boolean) as string[];
  const summary = [
    service && `${ar ? "الخدمة" : "Service"}: ${labelOf(services, service)}`,
    market && `${ar ? "السوق" : "Market"}: ${labelOf(markets, market)}`,
    scope && `${ar ? "حجم العمل" : "Scope"}: ${scopeLabel}`,
    timeline && `${ar ? "المدة" : "Timeline"}: ${timelineLabel}`,
    budget && `${ar ? "نطاق الميزانية" : "Budget range"}: ${budgetLabel}`,
    recommended && `${ar ? "الباقة الأنسب مبدئيًا" : "Initial recommended plan"}: ${ar ? recommended.name_ar : recommended.name_en}`,
    estimateText, 
  ].filter(Boolean).join("\n");
  return (
    <section id="pricing" className={`container-site py-6 sm:py-10 lg:py-14 ${teaser ? "pricing-teaser" : ""}`}>
      <p className="eyebrow">{teaser ? (ar ? "08 — الأسعار" : "08 — Pricing") : (ar ? "الأسعار" : "Pricing")}</p>
      {headingLevel === 1 ? <h1 className="mt-3 font-display font-bold">{ar ? "باقات بنطاقات سعر واضحة" : "Clear plans with honest price ranges"}</h1> : <h2 className="mt-3 font-display font-bold">{ar ? "باقات بنطاقات سعر واضحة" : "Clear plans with honest price ranges"}</h2>}
      <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
        {plans.map(p => { const most = p.most_chosen ?? p.slug === "growth"; return (
          <article key={p.slug} className={`card-lift relative flex w-[80vw] max-w-sm shrink-0 snap-start flex-col md:w-auto md:max-w-none rounded-2xl border bg-card p-5 sm:p-6 ${most ? "border-primary shadow-[0_24px_50px_-24px_oklch(72.3%_0.181_48.5/0.55)]" : "border-border"}`}>
            {headingLevel === 1 ? <h2 className="mt-2 text-2xl font-bold">{ar ? p.name_ar : p.name_en}</h2> : <h3 className="mt-2 text-2xl font-bold">{ar ? p.name_ar : p.name_en}</h3>}
            <p className="mt-2 text-base leading-7 text-muted-foreground">{ar ? p.promise_ar : p.promise_en}</p>
            <p className="mt-4 text-lg font-semibold text-primary">{PLAN_RANGES[p.slug] ? <span className="bidi-num">${fmt(PLAN_RANGES[p.slug]!.min)}–${fmt(PLAN_RANGES[p.slug]!.max)}</span> : (ar ? "اطلب عرض سعر" : "Request a quote")}{PLAN_RANGES[p.slug] ? <span className="text-sm font-medium text-muted-foreground"> {PLAN_RANGES[p.slug]!.per === "month" ? (ar ? "/ شهريًا" : "/ month") : (ar ? "/ للمشروع" : "/ project")}</span> : null}</p>
            <ul className="mt-4 space-y-2">{(ar ? p.features_ar : p.features_en).map(f => <li key={f} className="flex items-start gap-2"><Check aria-hidden className="mt-1 size-4 shrink-0 text-primary" /><span>{f}</span></li>)}</ul>
            <p className="mt-4 text-base leading-7 text-muted-foreground">{ar ? p.who_ar : p.who_en}</p>
            {(() => { const detail = planDetails[p.slug]; const deliverables = (ar ? p.deliverables_ar : p.deliverables_en)?.length ? (ar ? p.deliverables_ar! : p.deliverables_en!) : detail ? (ar ? detail.deliverables_ar : detail.deliverables_en) : []; const excluded = (ar ? p.excluded_ar : p.excluded_en) || (detail ? (ar ? detail.excluded_ar : detail.excluded_en) : ""); const duration = (ar ? p.duration_ar : p.duration_en) || (detail ? (ar ? detail.duration_ar : detail.duration_en) : ""); return (<div className="mt-4 space-y-3 border-t border-border pt-4 text-sm leading-6 text-muted-foreground">
              {deliverables.length ? <div><p className="font-semibold text-foreground">{ar ? "المخرجات" : "Deliverables"}</p><ul className="mt-1.5 space-y-1.5">{deliverables.map((d) => <li key={d} className="flex items-start gap-2"><Check aria-hidden className="mt-1 size-4 shrink-0 text-primary" /><span>{d}</span></li>)}</ul></div> : null}
              {duration ? <p><strong className="text-foreground">{ar ? "المدة: " : "Duration: "}</strong>{duration}</p> : null}
              {excluded ? <p><strong className="text-foreground">{ar ? "غير مشمول: " : "Not included: "}</strong>{excluded}</p> : null}
            </div>); })()}
            <p className="mt-3 border-t border-border pt-3 text-sm leading-6 text-muted-foreground">{ar ? "الكميات ومواعيد التسليم وجولات التعديل تُثبّت كتابةً في عرضك قبل البدء، حسب حجم عملك — لا أعداد جاهزة لا تناسبك." : "Quantities, delivery dates and revision rounds are fixed in writing in your proposal before we start, sized to your scope — no one-size counts."}</p>
            <a href={contactHref(lang, { plan: p.slug, summary: (ar ? "الباقة: " : "Plan: ") + (ar ? p.name_ar : p.name_en) + (PLAN_RANGES[p.slug] ? " (" + iso("$" + fmt(PLAN_RANGES[p.slug]!.min) + " – $" + fmt(PLAN_RANGES[p.slug]!.max)) + ")" : "") })} className={`mt-6 inline-flex min-h-12 items-center justify-center rounded-full px-6 font-semibold transition-transform hover:-translate-y-0.5 ${most ? "bg-primary text-primary-foreground" : "border border-primary text-primary"}`}>{ar ? `اطلب عرض سعر لباقة ${p.name_ar}` : `Request a ${p.name_en} proposal`}</a>
          </article>); })}
      </div>
      {teaser ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-card p-5 sm:p-6">
          <p className="max-w-xl text-base leading-7 text-muted-foreground">{ar ? "حدّد خدمتك وسوقك وحجم العمل في صفحة الأسعار، وستحصل على نطاق رقمي تقديري وباقة تشمل خدمتك فعلًا." : "Set your service, market and scope on the pricing page to get a numeric estimate and a plan that actually covers your work."}</p>
          <a href={`/${lang}/pricing`} className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5">{ar ? "شاهد الباقات وحدّد ميزانيتك" : "See plans & set your budget"}</a>
        </div>
      ) : (
      <div className="mt-8 rounded-2xl border border-border bg-card p-6">
        <h2 className="text-2xl font-bold">{ar ? "حدّد ميزانيتك" : "Set your budget"}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div><span id="calc-service-label" className="mb-1.5 block text-sm font-semibold">{ar ? "الخدمة" : "Service"}</span><BrandSelect value={service} onChange={setService} label={ar ? "الخدمة" : "Service"} labelId="calc-service-label" placeholder={ar ? "اختر الخدمة" : "Choose a service"} options={services.map(s => ({ value: s.v, label: ar ? s.ar : s.en }))} /></div>
          <div><span id="calc-market-label" className="mb-1.5 block text-sm font-semibold">{ar ? "السوق" : "Market"}</span><BrandSelect value={market} onChange={setMarket} label={ar ? "السوق" : "Market"} labelId="calc-market-label" placeholder={ar ? "اختر السوق" : "Choose a market"} options={markets.map(m => ({ value: m.v, label: ar ? m.ar : m.en }))} /></div>
          <div><span id="calc-scope-label" className="mb-1.5 block text-sm font-semibold">{ar ? "حجم العمل" : "Scope"}</span><BrandSelect value={scope} onChange={setScope} label={ar ? "حجم العمل" : "Scope"} labelId="calc-scope-label" placeholder={ar ? "اختر حجم العمل" : "Choose scope"} options={[{value:"starter",label:ar?"بداية":"Starter"},{value:"ongoing",label:ar?"مستمر":"Ongoing"},{value:"scale",label:ar?"توسع":"Scale"}]} /></div>
          <div><span id="calc-timeline-label" className="mb-1.5 block text-sm font-semibold">{ar ? "المدة" : "Timeline"}</span><BrandSelect value={timeline} onChange={setTimeline} label={ar ? "المدة" : "Timeline"} labelId="calc-timeline-label" placeholder={ar ? "اختر المدة" : "Choose timeline"} options={[{value:"one-time",label:ar?"مشروع مرة واحدة":"One-time project"},{value:"monthly",label:ar?"شهري":"Monthly"},{value:"unsure",label:ar?"غير متأكد بعد":"Not sure"}]} /></div>
          {/* Budget spans both columns so the 5-field grid has no empty cell. */}
          <div className="sm:col-span-2"><span id="calc-budget-label" className="mb-1.5 block text-sm font-semibold">{ar ? "نطاق ميزانيتك (اختياري)" : "Your budget range (optional)"}</span><BrandSelect value={budget} onChange={setBudget} label={ar ? "نطاق ميزانيتك (اختياري)" : "Your budget range (optional)"} labelId="calc-budget-label" placeholder={ar ? "اختر نطاق الميزانية" : "Choose a budget range"} options={[{value:"",label:ar?"غير متأكد بعد":"Not sure yet"},{value:"low",label:iso("$250 – $800")},{value:"mid",label:iso("$400 – $1,200")},{value:"high",label:iso("$1,000 – $3,000")}]} /></div>
        </div>
        <div className="mt-6" aria-live="polite">
        {!complete ? <p className="text-base text-muted-foreground">{ar ? `اختر ${missing.join(" و")} ليظهر النطاق الرقمي التقديري وزر الإرسال.` : `Choose ${missing.join(", ")} to see the numeric estimate and the send button.`}</p> : <>
        {recommended && <p className="font-semibold">{ar ? "الباقة الأنسب مبدئيًا:" : "Initial recommended plan:"} {ar ? recommended.name_ar : recommended.name_en}</p>}
        <p className="mt-2 font-display text-xl font-bold text-primary">{estimateText}</p>
        {budgetFit ? <p className="mt-2 text-base font-medium text-primary">{budgetFit}</p> : null}
        <p className="mt-2 text-sm leading-7 text-muted-foreground">{ar ? "كيف وصلنا لهذا النطاق؟ النطاق يتحرك حسب خدمتك وسوقك وحجم العمل الذي اخترته: السوق الأكبر وحجم العمل الأوسع يرفعانه، والبداية الأصغر تخفضه. بطاقات الباقات نطاقات بداية عبر الأسواق، فقد يجلس تقديرك فوق البطاقة الأقرب أو تحتها — المهم أن السعر النهائي يثبت كتابةً قبل البدء، بلا مفاجآت." : "How we got this range: it moves with your service, your market and the scope you chose — a bigger market and wider scope raise it, a smaller start lowers it. Plan cards are starting ranges across markets, so your estimate may sit above or below the closest card; what matters is that the final price is fixed in writing before we start, with no surprises."}</p>
        <p className="mt-1 text-base leading-7 text-muted-foreground">{ar ? "نطاق واسع تقديري حسب السوق وحجم العمل، وميزانية الإعلانات منفصلة. السعر النهائي وعملته يثبتان كتابةً بعد مكالمة قصيرة." : "A wide estimate by market and scope; ad spend is separate. The final price and its currency are fixed in writing after a short call."}</p>
        <div className="mt-4 flex flex-wrap gap-3"><a className="inline-flex min-h-12 items-center rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground" href={contactHref(lang, { service, market, scope, timeline, budget: budget || undefined, plan: recommended?.slug, summary })}>{ar ? "أرسل طلبي" : "Send my request"}</a>
        {whatsapp && <a className="inline-flex min-h-12 items-center rounded-full border border-border px-5 py-3" target="_blank" rel="noreferrer" href={`https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(summary)}`}><WhatsAppIcon className="me-2 inline size-5" />WhatsApp</a>}</div>
        </>}
        </div>
      </div>
      )}
      {!teaser ? <div className="mt-8 grid gap-5 rounded-2xl border border-border bg-card p-6 lg:grid-cols-2">
        <div><h2 className="text-xl font-bold">{ar ? "مقارنة سريعة" : "Quick comparison"}</h2><ul className="mt-3 space-y-2 text-base leading-7 text-muted-foreground">
          <li><strong className="text-foreground">{ar ? "الانطلاق" : "Launch"}</strong> — {ar ? "هوية وأول نظام محتوى، للمشروع." : "identity and first content system, per project."}</li>
          <li><strong className="text-foreground">{ar ? "النمو" : "Growth"}</strong> — {ar ? "محتوى وحملات مستمرة، شهريًا." : "ongoing content and campaigns, monthly."}</li>
          <li><strong className="text-foreground">{ar ? "الشريك" : "Partner"}</strong> — {ar ? "النظام الكامل بفريق واحد، شهريًا." : "the full system with one team, monthly."}</li></ul></div>
        <div><h2 className="text-xl font-bold">{ar ? "ما لا تشمله النطاقات" : "What the ranges exclude"}</h2><ul className="mt-3 space-y-2 text-base leading-7 text-muted-foreground">
          <li>{ar ? "ميزانية الإعلانات المدفوعة للمنصات." : "Paid media budget spent on the platforms."}</li>
          <li>{ar ? "رسوم الطباعة أو التصوير الخارجي أو الأدوات المدفوعة باسم العميل." : "Printing, external shoots, or paid tools in the client's name."}</li>
          <li>{ar ? "أي عمل خارج حجم العمل المتفق عليه كتابةً قبل البدء." : "Any work outside the scope agreed in writing before starting."}</li></ul></div>
      </div> : null}
    </section>
  );
}
