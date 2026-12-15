export const PLAN_RANGES: Record<string, { min: number; max: number; per: "project" | "month" }> = {
  launch: { min: 250, max: 800, per: "project" },
  growth: { min: 400, max: 1200, per: "month" },
  partner: { min: 1000, max: 3000, per: "month" },
};
