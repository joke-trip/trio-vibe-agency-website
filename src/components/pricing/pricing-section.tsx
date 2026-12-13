import { useMemo, useState } from "react";
export type Plan = { slug: string; name_en: string; name_ar: string; promise_en?: string | undefined; promise_ar?: string | undefined; who_en?: string | undefined; who_ar?: string | undefined; features_en: string[]; features_ar: string[]; price_from?: number | null; billing_period?: string | null; most_chosen?: boolean };
const markets = [{ v: "EG", en: "Egypt", ar: "مصر", cur: "EGP" }, { v: "SA", en: "Saudi Arabia", ar: "السعودية", cur: "SAR" }, { v: "AE", en: "UAE", ar: "الإمارات", cur: "AED" }];
const services = [{ v: "brand", en: "Brand identity", ar: "الهوية البصرية" }, { v: "content", en: "Content & social", ar: "المحتوى والسوشيال" }, { v: "performance", en: "Performance & media buying", ar: "الأداء والميديا باينج" }, { v: "full", en: "Full system", ar: "نظام متكامل" }];
export function PricingSection({ lang, plans, whatsapp, teaser = false }: { lang: "en" | "ar"; plans: Plan[]; whatsapp?: string; teaser?: boolean }) {
  const ar = lang === "ar";
  const [service, setService] = useState(""); const [market, setMarket] = useState(""); const [scope, setScope] = useState(""); const [timeline, setTimeline] = useState(""); const [budget, setBudget] = useState("");
  const recommended = useMemo(() => {
    if (!service || !budget) return null;
    // Service coverage first: the recommended plan must actually include the
    // chosen service. Budget can upgrade, never drop coverage (brand+mid
    // must not land on Growth, which excludes identity).
    const bySlug = (slug: string, i: number) => plans.find(p => p.slug === slug) ?? plans[i];
    if (service === "full") return bySlug("partner", 2);
    if (service === "brand") return budget === "high" ? bySlug("partner", 2) : bySlug("launch", 0);
    // content / performance live in Growth; advanced budget upgrades to Partner.
    return budget === "high" ? bySlug("partner", 2) : bySlug("growth", 1);
  }, [service, budget, plans]);
  // Human-readable summary only — internal codes never reach the client.
  const labelOf = (list: { v: string; en: string; ar: string }[], v: string) => { const hit = list.find((x) => x.v === v); return hit ? (ar ? hit.ar : hit.en) : v; };
  const scopeLabel = { starter: ar ? "بداية" : "Starter", ongoing: ar ? "مستمر" : "Ongoing", scale: ar ? "توسع" : "Scale" }[scope] ?? scope;
  const timelineLabel = { "one-time": ar ? "مشروع مرة واحدة" : "One-time project", monthly: ar ? "شهري" : "Monthly", unsure: ar ? "مش متأكد" : "Not sure" }[timeline] ?? timeline;
  const budgetLabel = { low: ar ? "اقتصادي" : "Lean", mid: ar ? "متوسط" : "Mid", high: ar ? "متقدم" : "Advanced" }[budget] ?? budget;
  const summary = [
    service && `${ar ? "الخدمة" : "Service"}: ${labelOf(services, service)}`,
    market && `${ar ? "السوق" : "Market"}: ${labelOf(markets, market)}`,
    scope && `${ar ? "حجم الشغل" : "Scope"}: ${scopeLabel}`,
    timeline && `${ar ? "المدة" : "Timeline"}: ${timelineLabel}`,
    budget && `${ar ? "نطاق الميزانية" : "Budget range"}: ${budgetLabel}`,
    recommended && `${ar ? "الباقة الأنسب مبدئيًا" : "Initial recommended plan"}: ${ar ? recommended.name_ar : recommended.name_en}`,
  ].filter(Boolean).join("\n");
  const cur = markets.find(m => m.v === market)?.cur ?? "";
  return (
    <section id="pricing" className="container-site py-10 sm:py-14 lg:py-20">
      <p className="eyebrow">{teaser ? (ar ? "06 — الأسعار" : "06 — Pricing") : (ar ? "الأسعار" : "Pricing")}</p>
      <h2 className="mt-3 text-3xl font-bold sm:text-5xl">{ar ? "خطط واضحة، وسعرها على مقاس شغلك" : "Clear plans, quoted to your scope"}</h2>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {plans.map(p => (
          <article key={p.slug} className="card-lift rounded-2xl border border-border bg-card p-6">
            {p.most_chosen && <p className="text-sm font-semibold text-primary">{ar ? "الأكثر اختيارًا" : "Most chosen"}</p>}
            <h3 className="mt-2 text-2xl font-bold">{ar ? p.name_ar : p.name_en}</h3>
            <p className="mt-2 text-base leading-7 text-muted-foreground">{ar ? p.promise_ar : p.promise_en}</p>
            <p className="mt-4 text-lg font-semibold">{p.price_from ? `${ar ? "يبدأ من" : "From"} ${p.price_from} ${cur}` : (ar ? "اطلب عرض سعر" : "Request a quote")}</p>
            <ul className="mt-4 space-y-2">{(ar ? p.features_ar : p.features_en).map(f => <li key={f} className="flex items-start gap-2"><span aria-hidden className="text-primary">✓</span><span>{f}</span></li>)}</ul>
            <p className="mt-4 text-base leading-7 text-muted-foreground">{ar ? p.who_ar : p.who_en}</p>
          </article>))}
      </div>
      {teaser ? (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-card p-6">
          <p className="max-w-xl text-base leading-7 text-muted-foreground">{ar ? "حدّد خدمتك وميزانيتك في صفحة الأسعار، وهنرشح لك الباقة اللي تشمل شغلك فعلًا — من غير أرقام مخترعة." : "Set your service and budget on the pricing page and we will recommend the plan that actually covers your work — no invented numbers."}</p>
          <a href={`/${lang}/pricing`} className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5">{ar ? "شوف الباقات وحدّد ميزانيتك" : "See plans & set your budget"}</a>
        </div>
      ) : (
      <div className="mt-8 rounded-2xl border border-border bg-card p-6">
        <h3 className="text-2xl font-bold">{ar ? "حدّد ميزانيتك" : "Set your budget"}</h3>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label>{ar ? "الخدمة" : "Service"}<select className="mt-1 w-full rounded-lg bg-background p-3" value={service} onChange={e => setService(e.target.value)}><option value="">{ar ? "اختر" : "Choose"}</option>{services.map(s => <option key={s.v} value={s.v}>{ar ? s.ar : s.en}</option>)}</select></label>
          <label>{ar ? "السوق" : "Market"}<select className="mt-1 w-full rounded-lg bg-background p-3" value={market} onChange={e => setMarket(e.target.value)}><option value="">{ar ? "اختر" : "Choose"}</option>{markets.map(m => <option key={m.v} value={m.v}>{ar ? m.ar : m.en} ({m.cur})</option>)}</select></label>
          <label>{ar ? "حجم الشغل" : "Scope"}<select className="mt-1 w-full rounded-lg bg-background p-3" value={scope} onChange={e => setScope(e.target.value)}><option value="">{ar ? "اختر" : "Choose"}</option><option value="starter">{ar ? "بداية" : "Starter"}</option><option value="ongoing">{ar ? "مستمر" : "Ongoing"}</option><option value="scale">{ar ? "توسع" : "Scale"}</option></select></label>
          <label>{ar ? "المدة" : "Timeline"}<select className="mt-1 w-full rounded-lg bg-background p-3" value={timeline} onChange={e => setTimeline(e.target.value)}><option value="">{ar ? "اختر" : "Choose"}</option><option value="one-time">{ar ? "مشروع مرة واحدة" : "One-time"}</option><option value="monthly">{ar ? "شهري" : "Monthly"}</option><option value="unsure">{ar ? "مش متأكد" : "Not sure"}</option></select></label>
          <label>{ar ? `نطاق الميزانية ${cur}` : `Budget range ${cur}`}<select className="mt-1 w-full rounded-lg bg-background p-3" value={budget} onChange={e => setBudget(e.target.value)}><option value="">{ar ? "اختر بنفسك" : "Choose yourself"}</option><option value="low">{ar ? "اقتصادي" : "Lean"}</option><option value="mid">{ar ? "متوسط" : "Mid"}</option><option value="high">{ar ? "متقدم" : "Advanced"}</option></select></label>
        </div>
        {recommended && <div className="mt-6"><p className="font-semibold">{ar ? "الباقة الأنسب مبدئيًا:" : "Initial recommended plan:"} {ar ? recommended.name_ar : recommended.name_en}</p>
        <p className="mt-1 text-base leading-7 text-muted-foreground">{ar ? "دي ترشيحات مبدئية من غير سعر رقمي؛ عرض السعر النهائي بعد مكالمة قصيرة نفهم فيها الشغل." : "This is an initial recommendation, not a numeric quote; your final quote follows a short call."}</p>
        <div className="mt-4 flex flex-wrap gap-3"><a className="rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground" href={`/${lang}/contact?budget=${encodeURIComponent(summary)}`}>{ar ? "ابعت طلبي" : "Send my request"}</a>
        {whatsapp && <a className="rounded-full border border-border px-5 py-3" target="_blank" rel="noreferrer" href={`https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(summary)}`}>WhatsApp</a>}</div></div>}
      </div>
      )}
    </section>
  );
}
