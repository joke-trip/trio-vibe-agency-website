// Pure budget-calculator logic, shared by the pricing UI and its tests.
//
// Honesty rules (owner decision 2026-12-13, review fixes):
// - A project estimate never undercuts Launch ($250–800); a monthly
//   estimate never undercuts Growth ($400–1,200).
// - The estimate never exceeds the widest published ceiling ($3,000).
// - A plan is only ever recommended on the estimate's own billing basis:
//   a one-time project is never recommended a monthly plan (and vice
//   versa). When the estimate rises above the ceiling of every plan on
//   its basis (a project above Launch's $800), no plan is recommended
//   and the result says so explicitly (`abovePlanCeiling`) instead of
//   dressing the number up as the closest plan on the other basis.
// - A budget *range* only "fully covers" the estimate when the bottom of
//   the user's range reaches the top of the estimate. Anything else is
//   described as partial/uncertain, never as full coverage.
// - No currency conversion is claimed here; figures are USD only.

export const LAUNCH_MIN = 250;
export const LAUNCH_MAX = 800;
export const GROWTH_MIN = 400;
export const GROWTH_MAX = 1200;
export const ESTIMATE_CAP = 3000;

export const SERVICE_BASE: Record<string, [number, number]> = {
  brand: [250, 800],
  content: [350, 1000],
  performance: [400, 1200],
  full: [1000, 3000],
};
export const MARKET_FACTOR: Record<string, number> = { EG: 0.65, SA: 1.4, AE: 1.5 };
export const SCOPE_FACTOR: Record<string, number> = { starter: 0.8, ongoing: 1, scale: 1.5 };

// Budget choices mirror the published packages exactly (Launch / Growth /
// Partner), so the calculator, the cards and the contact form never quote
// three different sets of ranges.
export const BUDGET_RANGES: Record<string, { min: number; max: number }> = {
  low: { min: 250, max: 800 },
  mid: { min: 400, max: 1200 },
  high: { min: 1000, max: 3000 },
};

const round50 = (n: number) => Math.round(n / 50) * 50;

export type Estimate = {
  min: number;
  max: number;
  per: "project" | "month";
  /** Highest published plan ceiling on this estimate's billing basis. */
  planCeiling: number;
  /** True when the estimate's top sits above that ceiling, so no plan
   *  on the same basis honestly covers it and none is recommended. */
  abovePlanCeiling: boolean;
  /** True when the visitor asked for brand identity on a monthly
   *  timeline. Identity is a one-time Launch project — the monthly
   *  Growth plan does not include creating it — so the estimate is
   *  redirected to the project basis and the UI must say so instead
   *  of recommending Growth for work it does not cover. */
  identityRedirectedToProject?: boolean;
};

export function estimateRange(
  service: string,
  market: string,
  scope: string,
  timeline: string,
): Estimate | null {
  if (!service || !market || !scope || !timeline) return null;
  const base = SERVICE_BASE[service];
  const marketFactor = MARKET_FACTOR[market];
  const scopeFactor = SCOPE_FACTOR[scope];
  if (!base || marketFactor === undefined || scopeFactor === undefined) return null;
  const factor = marketFactor * scopeFactor;
  // Brand identity + monthly is a contradiction the calculator used
  // to accept silently (identity/Egypt/ongoing/monthly recommended
  // Growth, whose deliverables are social/content/ads — no identity).
  // Identity lives in Launch as a one-time project, so estimate it on
  // the project basis and flag the redirect for the UI to explain.
  // Prices do not change; only the billing basis is corrected.
  const identityRedirectedToProject = service === "brand" && timeline === "monthly";
  const per = identityRedirectedToProject
    ? "project"
    : timeline === "monthly"
      ? "month"
      : timeline === "one-time"
        ? "project"
        : service === "brand"
          ? "project"
          : "month";
  const floor = per === "month" ? GROWTH_MIN : LAUNCH_MIN;
  const rangeCeiling = per === "month" ? GROWTH_MAX : LAUNCH_MAX;
  const max = Math.min(ESTIMATE_CAP, Math.max(rangeCeiling, round50(base[1] * factor)));
  const min = Math.min(Math.max(floor, round50(base[0] * factor)), max - 200);
  // Ceiling of the widest approved plan on this basis: Launch $800 for a
  // one-time project, Partner $3,000 for a monthly retainer.
  const planCeiling = per === "month" ? ESTIMATE_CAP : LAUNCH_MAX;
  return {
    min,
    max,
    per,
    planCeiling,
    abovePlanCeiling: max > planCeiling,
    ...(identityRedirectedToProject ? { identityRedirectedToProject } : {}),
  };
}

export type BudgetFit = "below" | "full" | "covers-low-end" | "may-reach-low-end" | "";

export function budgetFitKind(
  estimate: Pick<Estimate, "min" | "max" | "per"> | null,
  budget: string,
): BudgetFit {
  if (!estimate || !budget) return "";
  const range = BUDGET_RANGES[budget];
  if (!range) return "";
  if (range.max < estimate.min) return "below";
  if (range.min >= estimate.max) return "full";
  if (range.min >= estimate.min) return "covers-low-end";
  return "may-reach-low-end";
}

// Approved published plan ranges only. The recommendation is confined
// to the estimate's own billing basis: a one-time project can only ever
// be recommended Launch, a monthly estimate only Growth or Partner.
// A one-time estimate can reach $2,100–3,000 — far above Launch
// $250–800 — and the honest result there is "above the one-time plan
// ceiling, no plan recommended", never a monthly plan relabelled as
// the project's plan.
export const PLAN_RANGES_ESTIMATE: Record<
  string,
  { min: number; max: number; per: "project" | "month" }
> = {
  launch: { min: LAUNCH_MIN, max: LAUNCH_MAX, per: "project" },
  growth: { min: GROWTH_MIN, max: GROWTH_MAX, per: "month" },
  partner: { min: 1000, max: ESTIMATE_CAP, per: "month" },
};

export type PlanRecommendation = {
  /** Recommended plan slug, or null when no plan on the estimate's
   *  billing basis honestly covers the estimate. */
  slug: string | null;
  status: "recommended" | "above-plan-ceiling" | "below-plan-floor" | "no-estimate";
  /** Ceiling of the widest approved plan on the estimate's basis. */
  planCeiling: number | null;
  per: "project" | "month" | null;
};

export function planRecommendation(
  estimate: Pick<Estimate, "min" | "max" | "per"> | null,
): PlanRecommendation {
  if (!estimate) return { slug: null, status: "no-estimate", planCeiling: null, per: null };
  const sameBasis = Object.entries(PLAN_RANGES_ESTIMATE).filter(
    ([, plan]) => plan.per === estimate.per,
  );
  const planCeiling = Math.max(...sameBasis.map(([, plan]) => plan.max));
  const planFloor = Math.min(...sameBasis.map(([, plan]) => plan.min));
  if (estimate.max > planCeiling)
    return { slug: null, status: "above-plan-ceiling", planCeiling, per: estimate.per };
  if (estimate.max < planFloor)
    return { slug: null, status: "below-plan-floor", planCeiling, per: estimate.per };
  let best: string | null = null;
  let bestOverlap = 0;
  for (const [slug, plan] of sameBasis) {
    const overlap = Math.max(
      0,
      Math.min(estimate.max, plan.max) - Math.max(estimate.min, plan.min),
    );
    // Most overlap on the same basis wins; ties keep the earlier
    // (smaller) plan, so $250–800 stays Launch and $400–1,200 monthly
    // stays Growth.
    if (overlap > bestOverlap) {
      best = slug;
      bestOverlap = overlap;
    }
  }
  return best
    ? { slug: best, status: "recommended", planCeiling, per: estimate.per }
    : { slug: null, status: "below-plan-floor", planCeiling, per: estimate.per };
}

export function recommendedPlanSlug(
  estimate: Pick<Estimate, "min" | "max" | "per"> | null,
): string | null {
  return planRecommendation(estimate).slug;
}
