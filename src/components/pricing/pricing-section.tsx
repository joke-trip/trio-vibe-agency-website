import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { BrandSelect, WhatsAppIcon } from "@/components/ui/brand-select";
export type Plan = { slug: string; name_en: string; name_ar: string; promise_en?: string | undefined; promise_ar?: string | undefined; who_en?: string | undefined; who_ar?: string | undefined; features_en: string[]; features_ar: string[]; price_from?: number | null; billing_period?: string | null; most_chosen?: boolean };
const markets = [{ v: "EG", en: "Egypt", ar: "مصر", cur: "EGP" }, { v: "SA", en: "Saudi Arabia", ar: "السعودية", cur: "SAR" }, { v: "AE", en: "UAE", ar: "الإمارات", cur: "AED" }];
const services = [{ v: "brand", en: "Brand identity", ar: "الهوية البصرية" }, { v: "content", en: "Content & social", ar: "المحتوى والسوشيال" }, { v: "performance", en: "Performance & media buying", ar: "الأداء والميديا باينج" }, { v: "full", en: "Full system", ar: "نظام متكامل" }];
// Wide, honest USD ranges calibrated to the Egyptian/Gulf market (owner
// decision 2026-12-13): Egypt packages run lower, Gulf retainers higher.
// Final quote is fixed in writing after a short call; ad spend is separate.
export const PLAN_RANGES: Record<string, { min: number; max: number; per: "project" | "month" }> = {
  launch: { min: 250, max: 800, per: "project" },
  growth: { min: 400, max: 1200, per: "month" },
  partner: { min: 1000, max: 3000, per: "month" },
};
const SERVICE_BASE: Record<string, [number, number]> = {
  brand: [250, 800], content: [350, 1000], performance: [400, 1200], full: [1000, 3000],
};
const MARKET_FACTOR: Record<string, number> = { EG: 0.65, SA: 1.4, AE: 1.5 };
const SCOPE_FACTOR: Record<string, number> = { starter: 0.8, ongoing: 1, scale: 1.5 };
const FX: Record<string, number> = { EGP: 50, SAR: 3.75, AED: 3.67 };
const round50 = (n: number) => Math.max(100, Math.round(n / 50) * 50);
const fmt = (n: number) => n.toLocaleString("en-US");
export function PricingSection({ lang, plans, whatsapp, teaser = false, headingLevel = 2 }: { lang: "en" | "ar"; plans: Plan[]; whatsapp?: string; teaser?: boolean; headingLevel?: 1 | 2 }) {
  const ar = lang === "ar";
  const [service, setService] = useState(""); const [market, setMarket] = useState(""); const [scope, setScope] = useState(""); const [timeline, setTimeline] = useState(""); const [budget, setBudget] = useState("");
  const cur = markets.find(m => m.v === market)?.cur ?? "";
  const estimate = useMemo(() => {
    if (!service || !market || !scope) return null;
    const base = SERVICE_BASE[service] ?? [400, 1200];
    const factor = (MARKET_FACTOR[market] ?? 1) * (SCOPE_FACTOR[scope] ?? 1);
    // One-time means per project for every service; monthly means per month.
    const per = timeline === "monthly" ? "month" : timeline === "one-time" ? "project" : service === "brand" ? "project" : "month";
    // Never quote beyond the widest published plan ceiling ($3,000).
    const cap = per === "month" ? PLAN_RANGES['partner']!.max : 3000;
    const max = Math.min(cap, round50(base[1] * factor));
    const min = Math.min(round50(base[0] * factor), Math.max(100, max - 200));
    return { min, max, per };
  }, [service, market, scope, timeline]);
  const recommended = useMemo(() => {
    if (!service) return null;
    const bySlug = (slug: string, i: number) => plans.find(p => p.slug === slug) ?? plans[i];
    if (timeline === "one-time") return bySlug("launch", 0);
    if (service === "full" || scope === "scale") return bySlug("partner", 2);
    if (service === "brand" && timeline !== "monthly") return bySlug("launch", 0);
    return bySlug("growth", 1);
  }, [service, scope, timeline, plans]);
  const budgetFit = useMemo(() => {
    if (!estimate || !budget) return "";
    const cap = { low: 500, mid: 1500, high: 3500 }[budget] ?? 0;
    if (estimate.min > cap) return ar ? "نطاقك المختار أقل من تقدير هذا الحجم؛ قلّل حجم العمل أو ارفع النطاق." : "Your chosen budget sits below this estimate; reduce scope or raise the range.";
    if (estimate.max <= cap) return ar ? "نطاقك يغطي هذا التقدير بالكامل." : "Your budget fully covers this estimate.";
    return ar ? "نطاقك يغطي بداية هذا التقدير؛ النطاق النهائي يثبت بعد مكالمة قصيرة." : "Your budget covers the start of this estimate; the final range is fixed after a short call.";
  }, [estimate, budget, ar]);
  // Human-readable summary only — internal codes never reach the client.
  const labelOf = (list: { v: string; en: string; ar: string }[], v: string) => { const hit = list.find((x) => x.v === v); return hit ? (ar ? hit.ar : hit.en) : v; };
  const scopeLabel = { starter: ar ? "بداية" : "Starter", ongoing: ar ? "مستمر" : "Ongoing", scale: ar ? "توسع" : "Scale" }[scope] ?? scope;
  const timelineLabel = { "one-time": ar ? "مشروع مرة واحدة" : "One-time project", monthly: ar ? "شهري" : "Monthly", unsure: ar ? "غير متأكد بعد" : "Not sure" }[timeline] ?? timeline;
  const budgetLabel = { low: "$100–500", mid: "$500–1,500", high: "$1,500–3,500+" }[budget] ?? budget;

  const range = (min: number, max: number, sym: string) => "\u2066" + sym + fmt(min) + " – " + sym + fmt(max) + "\u2069";
  const estimateText = estimate
    ? ar
      ? "النطاق التقديري: " + range(estimate.min, estimate.max, "$") + " " + (estimate.per === "month" ? "شهريًا" : "للمشروع") + (cur ? " (تقريبًا " + range(round50(estimate.min * (FX[cur] ?? 1)), round50(estimate.max * (FX[cur] ?? 1)), "") + " " + cur + ")" : "")
      : "Estimated range: " + range(estimate.min, estimate.max, "$") + (estimate.per === "month" ? " / month" : " per project") + (cur ? " (approx. " + range(round50(estimate.min * (FX[cur] ?? 1)), round50(estimate.max * (FX[cur] ?? 1)), "") + " " + cur + ")" : "")
    : "";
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
    <section id="pricing" className={`container-site py-10 sm:py-14 lg:py-20 ${teaser ? "pricing-teaser" : ""}`}>
      <p className="eyebrow">{teaser ? (ar ? "08 — الأسعار" : "08 — Pricing") : (ar ? "الأسعار" : "Pricing")}</p>
      {headingLevel === 1 ? <h1 className="mt-3 font-display font-bold">{ar ? "باقات بنطاقات سعر واضحة" : "Clear plans with honest price ranges"}</h1> : <h2 className="mt-3 font-display font-bold">{ar ? "باقات بنطاقات سعر واضحة" : "Clear plans with honest price ranges"}</h2>}
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {plans.map(p => { const most = p.most_chosen ?? p.slug === "growth"; return (
          <article key={p.slug} className={`card-lift relative flex flex-col rounded-2xl border bg-card p-6 ${most ? "border-primary shadow-[0_24px_50px_-24px_oklch(72.3%_0.181_48.5/0.55)]" : "border-border"}`}>
            {most && <p className="absolute -top-3 start-6 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">{ar ? "الأكثر اختيارًا" : "Most chosen"}</p>}
            <h3 className="mt-2 text-2xl font-bold">{ar ? p.name_ar : p.name_en}</h3>
            <p className="mt-2 text-base leading-7 text-muted-foreground">{ar ? p.promise_ar : p.promise_en}</p>
            <p className="mt-4 text-lg font-semibold text-primary">{PLAN_RANGES[p.slug] ? <span className="bidi-num">${fmt(PLAN_RANGES[p.slug]!.min)}–${fmt(PLAN_RANGES[p.slug]!.max)}</span> : (ar ? "اطلب عرض سعر" : "Request a quote")}{PLAN_RANGES[p.slug] ? <span className="text-sm font-medium text-muted-foreground"> {PLAN_RANGES[p.slug]!.per === "month" ? (ar ? "/ شهريًا" : "/ month") : (ar ? "/ للمشروع" : "/ project")}</span> : null}</p>
            <ul className="mt-4 space-y-2">{(ar ? p.features_ar : p.features_en).map(f => <li key={f} className="flex items-start gap-2"><Check aria-hidden className="mt-1 size-4 shrink-0 text-primary" /><span>{f}</span></li>)}</ul>
            <p className="mt-4 text-base leading-7 text-muted-foreground">{ar ? p.who_ar : p.who_en}</p>
            <a href={`/${lang}/contact?budget=${encodeURIComponent((ar ? "الباقة: " : "Plan: ") + (ar ? p.name_ar : p.name_en))}`} className={`mt-6 inline-flex min-h-12 items-center justify-center rounded-full px-6 font-semibold transition-transform hover:-translate-y-0.5 ${most ? "bg-primary text-primary-foreground" : "border border-primary text-primary"}`}>{ar ? `ابدأ بباقة ${p.name_ar}` : `Start with ${p.name_en}`}</a>
          </article>); })}
      </div>
      {teaser ? (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-card p-6">
          <p className="max-w-xl text-base leading-7 text-muted-foreground">{ar ? "حدّد خدمتك وسوقك وحجم العمل في صفحة الأسعار، وستحصل على نطاق رقمي تقديري وباقة تشمل خدمتك فعلًا." : "Set your service, market and scope on the pricing page to get a numeric estimate and a plan that actually covers your work."}</p>
          <a href={`/${lang}/pricing`} className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5">{ar ? "شاهد الباقات وحدّد ميزانيتك" : "See plans & set your budget"}</a>
        </div>
      ) : (
      <div className="mt-8 rounded-2xl border border-border bg-card p-6">
        <h3 className="text-2xl font-bold">{ar ? "حدّد ميزانيتك" : "Set your budget"}</h3>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div><span className="mb-1.5 block text-sm font-semibold">{ar ? "الخدمة" : "Service"}</span><BrandSelect value={service} onChange={setService} label={ar ? "الخدمة" : "Service"} placeholder={ar ? "اختر الخدمة" : "Choose a service"} options={services.map(s => ({ value: s.v, label: ar ? s.ar : s.en }))} /></div>
          <div><span className="mb-1.5 block text-sm font-semibold">{ar ? "السوق" : "Market"}</span><BrandSelect value={market} onChange={setMarket} label={ar ? "السوق" : "Market"} placeholder={ar ? "اختر السوق" : "Choose a market"} options={markets.map(m => ({ value: m.v, label: `${ar ? m.ar : m.en} (${m.cur})` }))} /></div>
          <div><span className="mb-1.5 block text-sm font-semibold">{ar ? "حجم العمل" : "Scope"}</span><BrandSelect value={scope} onChange={setScope} label={ar ? "حجم العمل" : "Scope"} placeholder={ar ? "اختر حجم العمل" : "Choose scope"} options={[{value:"starter",label:ar?"بداية":"Starter"},{value:"ongoing",label:ar?"مستمر":"Ongoing"},{value:"scale",label:ar?"توسع":"Scale"}]} /></div>
          <div><span className="mb-1.5 block text-sm font-semibold">{ar ? "المدة" : "Timeline"}</span><BrandSelect value={timeline} onChange={setTimeline} label={ar ? "المدة" : "Timeline"} placeholder={ar ? "اختر المدة" : "Choose timeline"} options={[{value:"one-time",label:ar?"مشروع مرة واحدة":"One-time project"},{value:"monthly",label:ar?"شهري":"Monthly"},{value:"unsure",label:ar?"غير متأكد بعد":"Not sure"}]} /></div>
          <div><span className="mb-1.5 block text-sm font-semibold">{ar ? "نطاق ميزانيتك (اختياري)" : "Your budget range (optional)"}</span><BrandSelect value={budget} onChange={setBudget} label={ar ? "نطاق ميزانيتك (اختياري)" : "Your budget range (optional)"} placeholder={ar ? "اختر نطاق الميزانية" : "Choose a budget range"} options={[{value:"low",label:"$100 – $500"},{value:"mid",label:"$500 – $1,500"},{value:"high",label:"$1,500 – $3,500+"}]} /></div>
        </div>
        {recommended && <div className="mt-6" aria-live="polite"><p className="font-semibold">{ar ? "الباقة الأنسب مبدئيًا:" : "Initial recommended plan:"} {ar ? recommended.name_ar : recommended.name_en}</p>
        {estimateText ? <p className="mt-2 font-display text-xl font-bold text-primary">{estimateText}</p> : <p className="mt-2 text-base text-muted-foreground">{ar ? "اختر السوق وحجم العمل ليظهر النطاق الرقمي التقديري." : "Choose market and scope to see the numeric estimate."}</p>}
        {budgetFit ? <p className="mt-2 text-base font-medium text-primary">{budgetFit}</p> : null}
        {market ? <p className="mt-2 text-sm leading-7 text-muted-foreground">{ar ? (market === "EG" ? "إرشاد السوق: نطاقات مصر أخف من الخليج، والتقريب بالجنيه للاسترشاد فقط." : market === "SA" ? "إرشاد السوق: السعودية أعلى نطاقًا، والتقريب بالريال للاسترشاد فقط." : "إرشاد السوق: الإمارات أعلى نطاقًا، والتقريب بالدرهم للاسترشاد فقط.") : (market === "EG" ? "Market note: Egypt ranges run lower than the Gulf; the EGP figure is indicative." : market === "SA" ? "Market note: Saudi ranges run higher; the SAR figure is indicative." : "Market note: UAE ranges run higher; the AED figure is indicative.")}</p> : null}
        <p className="mt-1 text-base leading-7 text-muted-foreground">{ar ? "نطاق واسع تقديري حسب السوق وحجم العمل، وميزانية الإعلانات منفصلة. السعر النهائي يثبت كتابةً بعد مكالمة قصيرة." : "A wide estimate by market and scope; ad spend is separate. The final price is fixed in writing after a short call."}</p>
        <div className="mt-4 flex flex-wrap gap-3"><a className="rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground" href={`/${lang}/contact?budget=${encodeURIComponent(summary)}`}>{ar ? "أرسل طلبي" : "Send my request"}</a>
        {whatsapp && <a className="rounded-full border border-border px-5 py-3" target="_blank" rel="noreferrer" href={`https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(summary)}`}><WhatsAppIcon className="me-2 inline size-5" />WhatsApp</a>}</div></div>}
      </div>
      )}
    </section>
  );
}
