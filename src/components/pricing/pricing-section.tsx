import { useEffect, useMemo, useRef, useState } from "react";
import { Check } from "lucide-react";
import { BrandSelect, WhatsAppIcon } from "@/components/ui/brand-select";
import {
  budgetFitKind,
  estimateRange,
  planRecommendation,
  recommendedPlanSlug,
} from "@/lib/pricing-estimate";
import { contactHref } from "@/lib/contact-prefill";
import { LAUNCH_OUTPUTS, planDetails } from "@/lib/plan-details";
import { trackEvent } from "@/lib/analytics";
import { PLAN_RANGES } from "@/lib/pricing-ranges";
import { RouteLink as Link, SmartLink } from "@/components/ui/internal-link";
import { AnimatedHeading } from "@/components/ui/motion-extras";
import { Reveal } from "@/components/ui/reveal";
export { PLAN_RANGES };
export type Plan = {
  slug: string;
  name_en: string;
  name_ar: string;
  promise_en?: string | undefined;
  promise_ar?: string | undefined;
  who_en?: string | undefined;
  who_ar?: string | undefined;
  features_en: string[];
  features_ar: string[];
  deliverables_en?: string[] | undefined;
  deliverables_ar?: string[] | undefined;
  excluded_en?: string | undefined;
  excluded_ar?: string | undefined;
  duration_en?: string | undefined;
  duration_ar?: string | undefined;
  price_from?: number | null;
  billing_period?: string | null;
  most_chosen?: boolean;
};
const markets = [
  { v: "EG", en: "Egypt", ar: "مصر" },
  { v: "SA", en: "Saudi Arabia", ar: "السعودية" },
  { v: "AE", en: "UAE", ar: "الإمارات" },
];
const services = [
  { v: "brand", en: "Brand identity", ar: "الهوية البصرية" },
  { v: "content", en: "Content & social", ar: "المحتوى والسوشيال ميديا" },
  { v: "performance", en: "Performance & media buying", ar: "الأداء وشراء الإعلانات" },
  { v: "full", en: "Full system", ar: "نظام متكامل" },
];
// Wide, honest USD ranges calibrated to the Egyptian/Gulf market (owner
// decision 2026-12-13): Egypt packages run lower, Gulf retainers higher.
// Final quote is fixed in the written proposal; ad spend is separate.
const fmt = (n: number) => n.toLocaleString("en-US");
export function PricingSection({
  lang,
  plans,
  whatsapp,
  teaser = false,
  headingLevel = 2,
}: {
  lang: "en" | "ar";
  plans: Plan[];
  whatsapp?: string;
  teaser?: boolean;
  headingLevel?: 1 | 2;
}) {
  const ar = lang === "ar";
  const [service, setService] = useState("");
  const [market, setMarket] = useState("");
  const [scope, setScope] = useState("");
  const [timeline, setTimeline] = useState("");
  const [budget, setBudget] = useState("");
  // Choices survive navigation/reload within the session — a client who
  // checks the work page mid-calculation must not start over.
  const restored = useRef(false);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("tv-calc");
      if (raw) {
        const v = JSON.parse(raw);
        setService(v.service ?? "");
        setMarket(v.market ?? "");
        setScope(v.scope ?? "");
        setTimeline(v.timeline ?? "");
        setBudget(v.budget ?? "");
      }
    } catch {
      /* private mode */
    }
    restored.current = true;
  }, []);
  useEffect(() => {
    if (!restored.current) return;
    try {
      sessionStorage.setItem(
        "tv-calc",
        JSON.stringify({ service, market, scope, timeline, budget }),
      );
    } catch {
      /* ignore */
    }
  }, [service, market, scope, timeline, budget]);
  // Estimate appears only once service, market, scope AND timeline are
  // chosen — the per-project/per-month basis depends on the timeline, and
  // the send buttons must not appear before the calculator is complete.
  const complete = Boolean(service && market && scope && timeline);
  const estimate = useMemo(
    () => estimateRange(service, market, scope, timeline),
    [service, market, scope, timeline],
  );
  // Recommendation follows the estimate's range, not the timeline: a
  // one-time estimate can reach $2,100–3,000 and must not be sold as
  // Launch ($250–800). See recommendedPlanSlug.
  const recommended = useMemo(() => {
    const slug = recommendedPlanSlug(estimate);
    if (!slug) return null;
    const index = slug === "launch" ? 0 : slug === "growth" ? 1 : 2;
    return plans.find((p) => p.slug === slug) ?? plans[index] ?? null;
  }, [estimate, plans]);
  const recommendedRange = recommended ? PLAN_RANGES[recommended.slug] : undefined;
  const recommendation = planRecommendation(estimate);
  // A budget range only "fully covers" when its bottom reaches the top of
  // the estimate; overlaps are described as partial, never as coverage.
  const budgetFit = useMemo(() => {
    switch (budgetFitKind(estimate, budget)) {
      case "below":
        return ar
          ? "نطاقك المختار أقل من تقدير هذا الحجم؛ قلّل حجم العمل أو ارفع النطاق."
          : "Your chosen budget sits below this estimate; reduce scope or raise the range.";
      case "full":
        return ar
          ? "حتى الحد الأدنى لنطاقك يغطي هذا التقدير بالكامل."
          : "Even the bottom of your budget range fully covers this estimate.";
      case "covers-low-end":
        return ar
          ? "نطاقك يغطي الحد الأدنى لهذا التقدير، لكنه قد لا يغطي حدّه الأعلى؛ الرقم النهائي يثبت في العرض المكتوب."
          : "Your budget covers the low end of this estimate but may not reach its top; the final figure is fixed in the written proposal.";
      case "may-reach-low-end":
        return ar
          ? "نطاقك قد يصل إلى بداية هذا التقدير فقط حسب ميزانيتك الفعلية داخله، ولا يغطيه بالكامل؛ الرقم النهائي يثبت في العرض المكتوب."
          : "Your budget may only reach the start of this estimate, depending on where inside the range you sit — it does not cover it in full; the final figure is fixed in the written proposal.";
      default:
        return "";
    }
  }, [estimate, budget, ar]);
  // Human-readable summary only — internal codes never reach the client.
  const labelOf = (list: { v: string; en: string; ar: string }[], v: string) => {
    const hit = list.find((x) => x.v === v);
    return hit ? (ar ? hit.ar : hit.en) : v;
  };
  const scopeLabel =
    {
      starter: ar ? "بداية" : "Starter",
      ongoing: ar ? "مستمر" : "Ongoing",
      scale: ar ? "توسع" : "Scale",
    }[scope] ?? scope;
  const timelineLabel =
    {
      "one-time": ar ? "مشروع مرة واحدة" : "One-time project",
      monthly: ar ? "شهري" : "Monthly",
      unsure: ar ? "غير متأكد بعد" : "Not sure",
    }[timeline] ?? timeline;
  // LRI/PDI isolates keep "$250 – $800" reading left-to-right inside RTL
  // text instead of visually reversing to 500–100.
  const iso = (s: string) => "\u2066" + s + "\u2069";
  const budgetLabel = iso(
    { low: "$250 – $800", mid: "$400 – $1,200", high: "$1,000 – $3,000" }[budget] ?? budget,
  );

  const range = (min: number, max: number, sym: string) =>
    iso(sym + fmt(min) + " – " + sym + fmt(max));
  // USD only: no converted local-currency figure is claimed, because no
  // sourced, dated exchange rate backs one.
  const estimateText = estimate
    ? ar
      ? "النطاق التقديري: " +
        range(estimate.min, estimate.max, "$") +
        " " +
        (estimate.per === "month" ? "شهري" : "للمشروع") +
        (timeline === "unsure"
          ? " (بافتراض " +
            (estimate.per === "month" ? "اشتراك شهري" : "مشروع مرة واحدة") +
            " لأنك غير متأكد بعد — نثبّت ذلك معًا في العرض)"
          : "")
      : "Estimated range: " +
        range(estimate.min, estimate.max, "$") +
        (estimate.per === "month" ? " / month" : " per project") +
        (timeline === "unsure"
          ? " (assuming " +
            (estimate.per === "month" ? "a monthly retainer" : "a one-time project") +
            " since you are not sure yet — we will settle it together in the proposal)"
          : "")
    : "";
  const missing = [
    !service && (ar ? "الخدمة" : "service"),
    !market && (ar ? "السوق" : "market"),
    !scope && (ar ? "حجم العمل" : "scope"),
    !timeline && (ar ? "المدة" : "timeline"),
  ].filter(Boolean) as string[];
  const chosenCount = 4 - missing.length;
  const firstMissingField = !service
    ? "calc-field-service"
    : !market
      ? "calc-field-market"
      : !scope
        ? "calc-field-scope"
        : !timeline
          ? "calc-field-timeline"
          : null;
  // The missing field is flashed with a brand-orange ring: programmatic
  // focus after a tap does not reliably trigger :focus-visible, so the
  // button alone gave no visible feedback about where to go.
  const [highlightedField, setHighlightedField] = useState<string | null>(null);
  const highlightTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(highlightTimer.current), []);
  const focusFirstMissing = () => {
    if (!firstMissingField) return;
    const field = document.getElementById(firstMissingField);
    if (!field) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    field.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    // focusVisible is supported in browsers but not yet in TS's DOM lib.
    field.querySelector<HTMLElement>("button")?.focus({
      preventScroll: true,
      focusVisible: true,
    } as FocusOptions & {
      focusVisible?: boolean;
    });
    setHighlightedField(firstMissingField);
    window.clearTimeout(highlightTimer.current);
    highlightTimer.current = window.setTimeout(() => setHighlightedField(null), 1800);
  };
  const fieldCls = (id: string) =>
    `scroll-mt-28 rounded-2xl transition-shadow duration-300 motion-reduce:transition-none ${highlightedField === id ? "shadow-card" : ""}`;
  // Mobile plan carousel: which card is in view, for the progress dots.
  // RTL scrollLeft runs negative in modern browsers, hence Math.abs.
  const plansRef = useRef<HTMLDivElement>(null);
  const [planIndex, setPlanIndex] = useState(0);
  const onPlansScroll = () => {
    const el = plansRef.current;
    if (!el || !el.clientWidth) return;
    const card = el.querySelector<HTMLElement>("article");
    const step = card ? card.offsetWidth + 16 : el.clientWidth;
    setPlanIndex(
      Math.min(plans.length - 1, Math.max(0, Math.round(Math.abs(el.scrollLeft) / step))),
    );
  };
  const goToPlan = (i: number) => {
    // Scroll the card row horizontally only: scrollIntoView also moved
    // the page vertically and parked the card title/CTA under the
    // fixed header. RTL scrollLeft runs negative, hence the sign.
    const row = plansRef.current;
    const card = row?.querySelectorAll<HTMLElement>("article")[i];
    if (!row || !card) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const delta =
      card.getBoundingClientRect().left -
      row.getBoundingClientRect().left -
      (row.clientWidth - card.offsetWidth) / 2;
    row.scrollBy({ left: delta, behavior: reduced ? "auto" : "smooth" });
  };
  // Entering the page or switching language always starts on the first
  // plan card. The row stays mounted across a language switch (and the
  // browser may restore its scroll offset), so reset it explicitly;
  // scrollLeft 0 is the start edge in both directions.
  useEffect(() => {
    const reset = () => {
      const el = plansRef.current;
      if (el) el.scrollLeft = 0;
      setPlanIndex(0);
    };
    reset();
    const frame = requestAnimationFrame(reset);
    return () => cancelAnimationFrame(frame);
  }, [lang]);
  const summary = [
    service && `${ar ? "الخدمة" : "Service"}: ${labelOf(services, service)}`,
    market && `${ar ? "السوق" : "Market"}: ${labelOf(markets, market)}`,
    scope && `${ar ? "حجم العمل" : "Scope"}: ${scopeLabel}`,
    timeline && `${ar ? "المدة" : "Timeline"}: ${timelineLabel}`,
    budget && `${ar ? "نطاق الميزانية" : "Budget range"}: ${budgetLabel}`,
    recommended &&
      `${ar ? "الباقة الأنسب مبدئيًا" : "Initial recommended plan"}: ${ar ? recommended.name_ar : recommended.name_en}`,
    estimate?.identityRedirectedToProject &&
      (ar
        ? "ملحوظة: الهوية مشروع مرة واحدة ضمن باقة الانطلاق، وليست جزءًا من باقة النمو الشهرية؛ الإدارة الشهرية يمكن أن تبدأ بعدها باتفاق منفصل."
        : "Note: identity is a one-time Launch project, not part of the monthly Growth plan; monthly management can follow under a separate agreement."),
    estimateText,
  ]
    .filter(Boolean)
    .join("\n");
  return (
    <section
      id="pricing"
      className={`container-site section-rhythm ${teaser ? "pricing-teaser" : ""}`}
    >
      <p className="eyebrow">
        {teaser ? (ar ? "06 — الأسعار" : "06 — Pricing") : ar ? "الأسعار" : "Pricing"}
      </p>
      <AnimatedHeading
        as={headingLevel === 1 ? "h1" : "h2"}
        text={ar ? "باقات بأسعار واضحة" : "Plans with clear price ranges"}
        className={`mt-3 ${headingLevel === 1 ? "type-display" : "type-title"}`}
      />
      <p className="type-lead mt-3 max-w-2xl text-muted-foreground">
        {ar
          ? "حسابات الإعلانات والصفحات والموقع تبقى باسمك، ونعمل من خلال الصلاحيات التي تمنحها. ميزانية الإعلانات منفصلة عن أتعابنا."
          : "Ad accounts, pages and your website stay in your name; we work through the access you grant. Ad spend is separate from our fee."}
      </p>
      <div className="mt-4 grid gap-3 sm:flex sm:flex-wrap">
        <SmartLink
          href={contactHref(lang, { intent: "diagnostic" })}
          onClick={() => trackEvent("diagnostic_click", { location: "pricing_top" })}
          className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full px-7 font-semibold btn-primary sm:w-auto"
        >
          {ar ? "احجز تشخيص تسويقي" : "Book a marketing diagnostic"}
        </SmartLink>
        <a
          href="#pricing-plans"
          className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full px-7 font-semibold btn-secondary sm:w-auto"
        >
          {ar ? "شوف الباقات" : "See the plans"}
        </a>
      </div>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        {ar
          ? "الأسعار المعروضة بالدولار الأمريكي لأغراض المقارنة. العرض النهائي يُصدر كتابةً بعملة سوقك — الجنيه المصري أو الريال السعودي أو الدرهم الإماراتي — مع توضيح أي ضرائب أو رسوم قبل بدء العمل، وميزانية الإعلانات منفصلة عن أتعاب الوكالة."
          : "Prices shown are in US dollars for comparison. Your final proposal is issued in writing in your market currency — Egyptian pounds, Saudi riyals or UAE dirhams — with any taxes or fees stated before work starts, and ad spend stays separate from our agency fee."}
      </p>
      <div
        id="pricing-plans"
        ref={plansRef}
        onScroll={onPlansScroll}
        className="-mx-4 mt-4 flex snap-x snap-mandatory items-start overflow-x-auto scroll-px-[11vw] px-[11vw] pb-2 pt-4 md:mx-0 md:grid md:grid-cols-3 md:items-stretch md:overflow-visible md:px-0 md:pb-0 gap-4"
      >
        {plans.map((p, planCardIndex) => {
          const most = p.most_chosen ?? p.slug === "growth";
          const features =
            p.slug === "launch"
              ? [...(ar ? LAUNCH_OUTPUTS.ar : LAUNCH_OUTPUTS.en)]
              : ar
                ? p.features_ar
                : p.features_en;
          const includes =
            p.slug === "partner" && !features.some((f) => /growth|النمو/i.test(f))
              ? ar
                ? "كل ما في باقة النمو: نظام المحتوى الشهري وإدارة السوشيال ميديا والحملات المدفوعة وشراء الإعلانات والمراجعة الشهرية"
                : "Everything in Growth: the monthly content system, social media management, paid campaigns & media buying, and the monthly review"
              : null;
          return (
            <Reveal
              as="article"
              key={p.slug}
              delay={planCardIndex * 0.06}
              className={`card-lift relative flex w-[78vw] max-w-sm shrink-0 snap-center scroll-mt-32 flex-col md:w-auto md:max-w-none card-pad ${most ? "card-accent shadow-featured" : "card-surface"}`}
            >
              {/* Badge lives in flow in a row reserved on every card:
                  as an absolute tab it was clipped by the carousel
                  peek/overflow on the next card. */}
              <span className="flex min-h-8 items-center">
                {most ? (
                  <span className="badge-solid min-h-8 bg-[linear-gradient(120deg,oklch(81.2%_0.135_62),oklch(72.3%_0.181_48.5))] shadow-card">
                    {ar ? "موصى بها" : "Recommended"}
                  </span>
                ) : null}
              </span>
              {headingLevel === 1 ? (
                <h2 className="type-card-title mt-2">{ar ? p.name_ar : p.name_en}</h2>
              ) : (
                <h3 className="type-card-title mt-2">{ar ? p.name_ar : p.name_en}</h3>
              )}
              <p className="mt-2 text-base leading-7 text-muted-foreground">
                {ar ? p.promise_ar : p.promise_en}
              </p>
              <p className="mt-4 text-xl font-bold text-[oklch(81.2%_0.135_62)]">
                {PLAN_RANGES[p.slug] ? (
                  <span className="bidi-num">
                    ${fmt(PLAN_RANGES[p.slug]!.min)}–${fmt(PLAN_RANGES[p.slug]!.max)}
                  </span>
                ) : ar ? (
                  "اطلب عرض"
                ) : (
                  "Request a quote"
                )}
                {PLAN_RANGES[p.slug] ? (
                  <span className="text-sm font-medium text-muted-foreground">
                    {" "}
                    {PLAN_RANGES[p.slug]!.per === "month"
                      ? ar
                        ? "شهريًا"
                        : "/ month"
                      : ar
                        ? "للمشروع"
                        : "/ project"}
                  </span>
                ) : null}
              </p>
              {(() => {
                /* Partner includes everything in Growth and adds to it — said
                 explicitly in both modes so the top plan never reads
                 narrower than the one below it, whatever features the
                 admin saved. Skipped only when the saved features already
                 say it (the home teaser list does). */
                // Launch outputs are single-sourced (LAUNCH_OUTPUTS) so the
                // home teaser and this page can never diverge, whatever
                // feature text was saved for the plan.
                return teaser ? (
                  /* One outputs line on the home teaser instead of the full
                   feature list (which lives on the pricing page) — the same
                   real items, condensed, no quantities invented. */
                  <p className="plan-outputs mt-4 text-sm leading-6 text-muted-foreground">
                    <strong className="text-foreground">{ar ? "المخرجات: " : "Outputs: "}</strong>
                    {[...(includes ? [includes] : []), ...features].join(" · ")}
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2">
                    {[...(includes ? [includes] : []), ...features].map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check aria-hidden className="mt-1 size-4 shrink-0 text-primary" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                );
              })()}
              <p className="plan-who mt-4 text-base leading-7 text-muted-foreground">
                {ar ? p.who_ar : p.who_en}
              </p>
              {(() => {
                const detail = planDetails[p.slug];
                const savedDeliverables = (ar ? p.deliverables_ar : p.deliverables_en)?.length
                  ? ar
                    ? p.deliverables_ar!
                    : p.deliverables_en!
                  : detail
                    ? ar
                      ? detail.deliverables_ar
                      : detail.deliverables_en
                    : [];
                const uniqueDeliverables = savedDeliverables.filter((d) => !features.includes(d));
                const deliverables =
                  p.slug === "partner" && !uniqueDeliverables.some((d) => /growth|النمو/i.test(d))
                    ? [
                        ar
                          ? "كل مخرجات باقة النمو، وفوقها ما يلي"
                          : "All Growth deliverables, plus the following",
                        ...uniqueDeliverables,
                      ]
                    : uniqueDeliverables;
                const excluded =
                  (ar ? p.excluded_ar : p.excluded_en) ||
                  (detail ? (ar ? detail.excluded_ar : detail.excluded_en) : "");
                const duration =
                  (ar ? p.duration_ar : p.duration_en) ||
                  (detail ? (ar ? detail.duration_ar : detail.duration_en) : "");
                return (
                  <div className="mt-4 space-y-3 border-t border-border pt-4 text-sm leading-6 text-muted-foreground">
                    {!teaser && deliverables.length ? (
                      <div>
                        <p className="font-semibold text-foreground">
                          {ar ? "المخرجات" : "Deliverables"}
                        </p>
                        <ul className="mt-1.5 space-y-1.5">
                          {deliverables.map((d) => (
                            <li key={d} className="flex items-start gap-2">
                              <Check aria-hidden className="mt-1 size-4 shrink-0 text-primary" />
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {duration ? (
                      <p>
                        <strong className="text-foreground">{ar ? "المدة: " : "Duration: "}</strong>
                        {duration}
                      </p>
                    ) : null}
                    {excluded ? (
                      <p>
                        <strong className="text-foreground">
                          {ar ? "غير مشمول: " : "Not included: "}
                        </strong>
                        {excluded}
                      </p>
                    ) : null}
                  </div>
                );
              })()}
              <div className="mt-auto pt-5">
                <SmartLink
                  onClick={() => trackEvent("pricing_plan_click", { plan: p.slug })}
                  href={contactHref(lang, {
                    plan: p.slug,
                    summary:
                      (ar ? "الباقة: " : "Plan: ") +
                      (ar ? p.name_ar : p.name_en) +
                      (PLAN_RANGES[p.slug]
                        ? " (" +
                          iso(
                            "$" +
                              fmt(PLAN_RANGES[p.slug]!.min) +
                              " – $" +
                              fmt(PLAN_RANGES[p.slug]!.max),
                          ) +
                          ")"
                        : ""),
                  })}
                  className={`inline-flex min-h-[52px] w-full items-center justify-center rounded-full px-7 font-semibold ${most ? "btn-primary" : "btn-secondary"}`}
                >
                  {ar ? `اطلب عرض لباقة ${p.name_ar}` : `Request a ${p.name_en} proposal`}
                </SmartLink>
              </div>
            </Reveal>
          );
        })}
      </div>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
        {ar
          ? "النطاقات بتتداخل لأن حجم الشغل مختلف: الانطلاق مشروع مرة واحدة، والنمو شغل شهري، والشريك يشمل كل ما في النمو وفوقه مسؤولية أوسع عن الهوية والمحتوى والأداء. الرقم داخل النطاق يتحرك حسب الخدمة والسوق وحجم العمل."
          : "The ranges overlap because the scope differs: Launch is a one-time project, Growth is monthly work, and Partner includes everything in Growth plus wider accountability for identity, content and performance. Where you land inside a range moves with service, market and scope."}
      </p>
      {/* Swipe progress for the mobile card row; the grid needs none. */}
      <div
        className="mt-1 grid grid-cols-[1fr_auto_1fr] items-center md:hidden"
        role="group"
        aria-label={ar ? "تقدم باقات الأسعار" : "Pricing plans progress"}
      >
        <span aria-hidden />
        <span className="flex items-center justify-center gap-1">
          {plans.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => goToPlan(i)}
              aria-label={ar ? `اذهب إلى باقة ${p.name_ar}` : `Go to the ${p.name_en} plan`}
              aria-current={i === planIndex}
              className="grid min-h-11 min-w-11 place-items-center gap-4"
            >
              <span
                className={`block h-2 rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none ${i === planIndex ? "w-8 bg-primary shadow-card" : "w-2 bg-white/20"}`}
              />
            </button>
          ))}
        </span>
        <span
          aria-hidden
          className="justify-self-end text-xs font-bold tabular-nums text-muted-foreground"
        >
          <bdi dir="ltr">
            {planIndex + 1} / {plans.length}
          </bdi>
        </span>
      </div>
      {teaser ? null : (
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          {ar
            ? "الكميات والمواعيد تُثبّت كتابةً في العرض قبل البدء، لكل باقة حسب حجم العمل."
            : "Quantities and dates are fixed in writing in the proposal before we start, sized to each plan's scope."}
        </p>
      )}
      {teaser ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 card-accent card-pad">
          <p className="max-w-xl text-base leading-7 text-muted-foreground">
            {ar
              ? "احسب نطاقك التقديري في صفحة الأسعار."
              : "Estimate your range on the pricing page."}
          </p>
          <Link
            to="/$lang/pricing"
            params={{ lang }}
            className="inline-flex min-h-12 items-center rounded-full px-6 py-3 font-semibold btn-primary"
          >
            {ar ? "احسب ميزانيتك" : "Estimate my budget"}
          </Link>
        </div>
      ) : (
        <div className="mt-4 card-surface p-4 sm:p-6">
          <h2 className="type-title">{ar ? "احسب ميزانيتك" : "Set your budget"}</h2>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
            {ar
              ? "اختار الخدمة والسوق وحجم العمل والمدة، والنطاق التقديري هيظهر تحت على طول."
              : "Choose service, market, scope and timeline — the estimated range appears below right away."}
          </p>
          <div className="mt-3 flex items-center gap-3">
            <div
              role="progressbar"
              aria-label={ar ? "تقدم اختيارات الحاسبة" : "Calculator choices progress"}
              aria-valuemin={0}
              aria-valuemax={4}
              aria-valuenow={chosenCount}
              className="h-2 flex-1 overflow-hidden rounded-full bg-white/10"
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
                style={{ width: `${(chosenCount / 4) * 100}%` }}
              />
            </div>
            <span className="shrink-0 text-sm font-bold tabular-nums text-primary">
              {ar ? `اخترت ${chosenCount} من 4` : `${chosenCount} of 4 chosen`}
            </span>
          </div>
          {/* inFlow on every calculator select: the open list pushes the
            next row down instead of overlaying its label/field (on
            desktop an absolute list covered Scope under Service). */}
          <div className="grid-cards mt-4 grid sm:grid-cols-2">
            <div id="calc-field-service" className={fieldCls("calc-field-service")}>
              <span id="calc-service-label" className="mb-1.5 block text-sm font-semibold">
                {ar ? "الخدمة" : "Service"}
              </span>
              <BrandSelect
                value={service}
                onChange={setService}
                label={ar ? "الخدمة" : "Service"}
                labelId="calc-service-label"
                inFlow
                placeholder={ar ? "اختار الخدمة" : "Choose a service"}
                options={services.map((s) => ({ value: s.v, label: ar ? s.ar : s.en }))}
              />
            </div>
            <div id="calc-field-market" className={fieldCls("calc-field-market")}>
              <span id="calc-market-label" className="mb-1.5 block text-sm font-semibold">
                {ar ? "السوق" : "Market"}
              </span>
              <BrandSelect
                value={market}
                onChange={setMarket}
                label={ar ? "السوق" : "Market"}
                labelId="calc-market-label"
                inFlow
                placeholder={ar ? "اختار السوق" : "Choose a market"}
                options={markets.map((m) => ({ value: m.v, label: ar ? m.ar : m.en }))}
              />
            </div>
            <div id="calc-field-scope" className={fieldCls("calc-field-scope")}>
              <span id="calc-scope-label" className="mb-1.5 block text-sm font-semibold">
                {ar ? "حجم العمل" : "Scope"}
              </span>
              <BrandSelect
                value={scope}
                onChange={setScope}
                label={ar ? "حجم العمل" : "Scope"}
                labelId="calc-scope-label"
                inFlow
                placeholder={ar ? "اختار حجم العمل" : "Choose scope"}
                options={[
                  { value: "starter", label: ar ? "بداية" : "Starter" },
                  { value: "ongoing", label: ar ? "مستمر" : "Ongoing" },
                  { value: "scale", label: ar ? "توسع" : "Scale" },
                ]}
              />
            </div>
            <div id="calc-field-timeline" className={fieldCls("calc-field-timeline")}>
              <span id="calc-timeline-label" className="mb-1.5 block text-sm font-semibold">
                {ar ? "المدة" : "Timeline"}
              </span>
              <BrandSelect
                value={timeline}
                onChange={setTimeline}
                label={ar ? "المدة" : "Timeline"}
                labelId="calc-timeline-label"
                inFlow
                placeholder={ar ? "اختار المدة" : "Choose timeline"}
                options={[
                  { value: "one-time", label: ar ? "مشروع مرة واحدة" : "One-time project" },
                  { value: "monthly", label: ar ? "شهري" : "Monthly" },
                  { value: "unsure", label: ar ? "غير متأكد بعد" : "Not sure" },
                ]}
              />
            </div>
            {/* Budget spans both columns so the 5-field grid has no empty cell. */}
            <div className="sm:col-span-2">
              <span id="calc-budget-label" className="mb-1.5 block text-sm font-semibold">
                {ar ? "نطاق ميزانيتك (اختياري)" : "Your budget range (optional)"}
              </span>
              <BrandSelect
                value={budget}
                onChange={setBudget}
                label={ar ? "نطاق ميزانيتك (اختياري)" : "Your budget range (optional)"}
                labelId="calc-budget-label"
                inFlow
                placeholder={ar ? "اختار نطاق الميزانية" : "Choose a budget range"}
                options={[
                  { value: "", label: ar ? "غير متأكد بعد" : "Not sure yet" },
                  { value: "low", label: iso("$250 – $800") },
                  { value: "mid", label: iso("$400 – $1,200") },
                  { value: "high", label: iso("$1,000 – $3,000") },
                ]}
              />
            </div>
          </div>
          {/* Result sits in flow after the fields: a sticky bar covered
            the lower fields and their dropdowns while scrolling. */}
          {complete ? (
            <div className="mt-4 space-y-1.5">
              {budgetFit ? <p className="text-base font-medium text-primary">{budgetFit}</p> : null}
              <p className="text-sm leading-6 text-muted-foreground">
                {ar
                  ? "النطاق بيتغير حسب الخدمة والسوق وحجم العمل، والسعر النهائي بيتثبت كتابةً قبل ما نبدأ. ميزانية الإعلانات منفصلة عن أتعابنا."
                  : "The range moves with service, market and scope. The final price is fixed in writing before we start, and ad spend is separate from our fee."}
              </p>
            </div>
          ) : null}
          <div
            aria-live="polite"
            className="mt-4 scroll-mt-32 rounded-2xl border border-primary/45 bg-background p-4 shadow-card"
          >
            {!complete ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="min-h-12 text-base leading-6 text-muted-foreground">
                  {ar
                    ? `لسه ناقص: ${missing.join(" و")}. كمّل الاختيارات عشان يظهر النطاق التقديري وزر الإرسال هنا.`
                    : `Still needed: ${missing.join(", ")}. Finish the choices and the estimate and send button appear here.`}
                </p>
                <button
                  type="button"
                  onClick={focusFirstMissing}
                  className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full px-6 py-3 text-base font-bold btn-primary"
                >
                  {ar ? "كمّل الاختيارات" : "Finish the choices"}
                </button>
              </div>
            ) : (
              <>
                {estimate?.identityRedirectedToProject ? (
                  <p className="mb-2 rounded-xl border border-primary/40 bg-primary/10 p-3 text-sm leading-6 text-foreground">
                    {ar
                      ? "الهوية والتصميم مشروع مرة واحدة ضمن باقة الانطلاق، وباقة النمو الشهرية لا تشمل إنشاء الهوية (هي محتوى وحملات وإدارة شهرية). عشان كده التقدير اللي تحت محسوب كمشروع، والإدارة الشهرية ممكن تبدأ بعد الهوية باتفاق منفصل."
                      : "Brand identity is a one-time Launch project, and the monthly Growth plan does not include creating it (Growth is monthly content, campaigns and management). So the estimate below is priced as a project; monthly management can follow once the identity exists, under a separate agreement."}
                  </p>
                ) : null}
                {recommended ? (
                  <p className="text-sm font-semibold text-muted-foreground">
                    {ar ? "الباقة الأنسب مبدئيًا:" : "Initial recommended plan:"}{" "}
                    <span className="text-foreground">
                      {ar ? recommended.name_ar : recommended.name_en}
                    </span>
                    {recommendedRange ? (
                      <span>
                        {" "}
                        (
                        <span className="bidi-num">
                          ${fmt(recommendedRange.min)}–${fmt(recommendedRange.max)}
                        </span>{" "}
                        {recommendedRange.per === "month"
                          ? ar
                            ? "شهريًا"
                            : "/ month"
                          : ar
                            ? "للمشروع"
                            : "/ project"}
                        )
                      </span>
                    ) : null}
                  </p>
                ) : recommendation.status === "above-plan-ceiling" ? (
                  <p className="text-sm font-semibold text-muted-foreground">
                    {ar ? (
                      <>
                        نطاقك أعلى من سقف باقة المشروع مرة واحدة (
                        <span className="bidi-num">${fmt(recommendation.planCeiling ?? 800)}</span>
                        )، فمش هنقترح باقة شهرية لمشروع مرة واحدة؛ الرقم النهائي يثبت كتابةً في
                        العرض حسب النطاق.
                      </>
                    ) : (
                      <>
                        Your range sits above the one-time project plan ceiling (
                        <span className="bidi-num">${fmt(recommendation.planCeiling ?? 800)}</span>
                        ), so we will not suggest a monthly plan for a one-time project; the final
                        figure is fixed in writing in the proposal.
                      </>
                    )}
                  </p>
                ) : null}
                <p className="type-card-title mt-1 min-h-8 text-primary">{estimateText}</p>
                <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
                  <SmartLink
                    className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full px-6 py-3 text-base font-bold btn-primary sm:flex-none sm:px-8"
                    href={contactHref(lang, {
                      service,
                      market,
                      scope,
                      timeline,
                      budget: budget || undefined,
                      plan: recommended?.slug,
                      summary,
                    })}
                  >
                    {ar ? "أرسل طلبي" : "Send my request"}
                  </SmartLink>
                  {whatsapp && (
                    <a
                      onClick={() =>
                        trackEvent("whatsapp_click", { location: "pricing_calculator" })
                      }
                      className="inline-flex min-h-12 items-center justify-center rounded-full px-6 py-3 text-base font-semibold btn-secondary"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={`https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(summary)}`}
                    >
                      <WhatsAppIcon className="me-2 inline size-5" />
                      WhatsApp
                    </a>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
