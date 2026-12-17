import { createServerFn } from "@tanstack/react-start";
import { validateLangInput } from "./input-validators";
import { createPublicClient } from "./public-client.server";
import { cachedContent } from "./server-cache";
import type { Plan } from "@/components/pricing/pricing-section";

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value))
    return value.filter(
      (item): item is string => typeof item === "string" && item.trim().length > 0,
    );
  if (typeof value === "string")
    return value
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  return [];
}

function toPlan(row: Record<string, unknown>): Plan | null {
  const slug = typeof row["slug"] === "string" ? row["slug"] : "";
  const nameEn = typeof row["name_en"] === "string" ? row["name_en"] : "";
  const nameAr = typeof row["name_ar"] === "string" ? row["name_ar"] : "";
  if (!slug || (!nameEn && !nameAr)) return null;
  const price = row["price_from"];
  return {
    slug,
    name_en: nameEn || nameAr,
    name_ar: nameAr || nameEn,
    promise_en: typeof row["promise_en"] === "string" ? row["promise_en"] : undefined,
    promise_ar: typeof row["promise_ar"] === "string" ? row["promise_ar"] : undefined,
    who_en: typeof row["who_en"] === "string" ? row["who_en"] : undefined,
    who_ar: typeof row["who_ar"] === "string" ? row["who_ar"] : undefined,
    features_en: toStringArray(row["features_en"]),
    features_ar: toStringArray(row["features_ar"]),
    deliverables_en: toStringArray(row["deliverables_en"]),
    deliverables_ar: toStringArray(row["deliverables_ar"]),
    excluded_en: typeof row["excluded_en"] === "string" ? row["excluded_en"] : undefined,
    excluded_ar: typeof row["excluded_ar"] === "string" ? row["excluded_ar"] : undefined,
    duration_en: typeof row["duration_en"] === "string" ? row["duration_en"] : undefined,
    duration_ar: typeof row["duration_ar"] === "string" ? row["duration_ar"] : undefined,
    price_from: typeof price === "number" && Number.isFinite(price) && price > 0 ? price : null,
    billing_period: typeof row["billing_period"] === "string" ? row["billing_period"] : null,
    most_chosen: row["most_chosen"] === true,
  };
}

// Reads pricing_plans when the table exists. Any failure (table not migrated
// yet, RLS, network, missing env) returns [] so the pricing page can fall
// back to its default plans instead of erroring.
export const getPricingPlans = createServerFn({ method: "GET" })
  .inputValidator(validateLangInput)
  .handler(async ({ data }): Promise<Plan[]> =>
    cachedContent(`pricing|${data.lang}`, () => loadPricingPlans(), undefined, {
      cacheIf: (plans) => plans.length > 0,
    }),
  );

async function loadPricingPlans(): Promise<Plan[]> {
  try {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return [];
    const client = createPublicClient(url, key);
    // pricing_plans is not in the generated Database types yet.
    const table = (
      client as unknown as {
        from: (name: string) => {
          select: (columns: string) => {
            eq: (
              column: string,
              value: boolean,
            ) => {
              order: (column: string) => Promise<{
                data: Record<string, unknown>[] | null;
                error: { message: string } | null;
              }>;
            };
          };
        };
      }
    ).from("pricing_plans");
    // Explicit columns; deliverables/excluded/duration land via
    // db/master-audit-pricing-columns.sql, so if naming them errors
    // (migration pending) retry once with the base list instead of
    // dropping to the [] fallback or select("*").
    const base =
      "slug,name_en,name_ar,promise_en,promise_ar,who_en,who_ar,features_en,features_ar,price_from,billing_period,most_chosen,sort_order,visible";
    let { data, error } = await table
      .select(
        `${base},deliverables_en,deliverables_ar,excluded_en,excluded_ar,duration_en,duration_ar`,
      )
      .eq("visible", true)
      .order("sort_order");
    if (error) ({ data, error } = await table.select(base).eq("visible", true).order("sort_order"));
    if (error || !data) return [];
    return data.map(toPlan).filter((plan): plan is Plan => plan !== null);
  } catch {
    return [];
  }
}
