// Pure budget-calculator logic, shared by the pricing UI and its tests.
//
// Honesty rules (owner decision 2026-12-13, review fixes):
// - A project estimate never undercuts Launch ($250–800); a monthly
//   estimate never undercuts Growth ($400–1,200).
// - The estimate never exceeds the widest published ceiling ($3,000).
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

export type Estimate = { min: number; max: number; per: "project" | "month" };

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
  const per = timeline === "monthly" ? "month" : timeline === "one-time" ? "project" : service === "brand" ? "project" : "month";
  const floor = per === "month" ? GROWTH_MIN : LAUNCH_MIN;
  const rangeCeiling = per === "month" ? GROWTH_MAX : LAUNCH_MAX;
  const max = Math.min(ESTIMATE_CAP, Math.max(rangeCeiling, round50(base[1] * factor)));
  const min = Math.min(Math.max(floor, round50(base[0] * factor)), max - 200);
  return { min, max, per };
}

export type BudgetFit = "below" | "full" | "covers-low-end" | "may-reach-low-end" | "";

export function budgetFitKind(estimate: Estimate | null, budget: string): BudgetFit {
  if (!estimate || !budget) return "";
  const range = BUDGET_RANGES[budget];
  if (!range) return "";
  if (range.max < estimate.min) return "below";
  if (range.min >= estimate.max) return "full";
  if (range.min >= estimate.min) return "covers-low-end";
  return "may-reach-low-end";
}

// Approved published plan ranges only — the recommendation must be the
// plan whose range actually covers/overlaps the estimate most, never a
// timeline shortcut (a one-time estimate can reach $2,100–3,000, far
// above Launch $250–800, and must not be labelled Launch).
export const PLAN_RANGES_ESTIMATE: Record<string, { min: number; max: number; per: "project" | "month" }> = {
  launch: { min: LAUNCH_MIN, max: LAUNCH_MAX, per: "project" },
  growth: { min: GROWTH_MIN, max: GROWTH_MAX, per: "month" },
  partner: { min: 1000, max: ESTIMATE_CAP, per: "month" },
};

export function recommendedPlanSlug(estimate: Estimate | null): string | null {
  if (!estimate) return null;
  let best: string | null = null;
  let bestOverlap = -1;
  let bestPerMatch = false;
  for (const [slug, plan] of Object.entries(PLAN_RANGES_ESTIMATE)) {
    const overlap = Math.max(0, Math.min(estimate.max, plan.max) - Math.max(estimate.min, plan.min));
    const perMatch = plan.per === estimate.per;
    // Most overlap wins; ties prefer the same billing basis, then the
    // earlier (smaller) plan, so $250–800 stays Launch and $400–1,200
    // monthly stays Growth.
    if (overlap > bestOverlap || (overlap === bestOverlap && perMatch && !bestPerMatch)) {
      best = slug; bestOverlap = overlap; bestPerMatch = perMatch;
    }
  }
  return best;
}
