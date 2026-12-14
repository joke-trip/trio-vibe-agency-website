// Reading the Phase B content tables, with the built-in copy as the fallback.
//
// The fallback rule from AGENTS.md applies here: the table wins when it has
// visible rows, and the constants only fill in when it is empty or the query
// fails. toTestimonials and toClientLogos are exported so a test can prove the
// table path renders exactly what the constants render.
import type { Testimonial } from "./testimonials";
import { TESTIMONIALS } from "./testimonials";
import type { ClientLogo } from "./og-client-logos";
import { ogClientLogos } from "./og-client-logos";

// The generated Database type does not know these tables yet, so the client is
// narrowed to just the query shape used here.
type Queryable = {
  from: (table: string) => {
    select: (columns: string) => {
      eq: (column: string, value: unknown) => {
        order: (column: string) => Promise<{ data: unknown[] | null; error: unknown }>;
      };
    };
  };
};

async function visibleRows(client: unknown, table: string, columns: string): Promise<Record<string, unknown>[]> {
  try {
    const { data, error } = await (client as Queryable).from(table).select(columns).eq("visible", true).order("sort_order");
    if (error || !Array.isArray(data)) return [];
    return data as Record<string, unknown>[];
  } catch {
    return [];
  }
}

const text = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback);

export function toTestimonials(rows: Record<string, unknown>[]): Testimonial[] {
  return rows.map((row) => ({
    quote_en: text(row["quote_en"]),
    quote_ar: text(row["quote_ar"]),
    name_en: text(row["name_en"]),
    name_ar: text(row["name_ar"]),
    role_en: text(row["role_en"]),
    role_ar: text(row["role_ar"]),
  }));
}

export function toClientLogos(rows: Record<string, unknown>[]): ClientLogo[] {
  return rows.map((row) => ({
    src: text(row["src"]),
    name_en: text(row["name_en"]),
    alt_en: text(row["alt_en"]),
    alt_ar: text(row["alt_ar"]),
    w: typeof row["w"] === "number" ? row["w"] : 0,
    h: typeof row["h"] === "number" ? row["h"] : 0,
  }));
}

export async function loadTestimonials(client: unknown): Promise<Testimonial[]> {
  const rows = await visibleRows(client, "testimonials", "quote_en,quote_ar,name_en,name_ar,role_en,role_ar");
  const mapped = toTestimonials(rows);
  return mapped.length ? mapped : TESTIMONIALS;
}

export async function loadClientLogos(client: unknown): Promise<ClientLogo[]> {
  const rows = await visibleRows(client, "client_logos", "src,name_en,alt_en,alt_ar,w,h");
  const mapped = toClientLogos(rows);
  return mapped.length ? mapped : ogClientLogos;
}

// ---- Work case pages -------------------------------------------------------

import type { CaseStudy, ServiceAreaId } from "./case-studies";
import { caseStudies, caseStudyBySlug } from "./case-studies";
import type { CaseDetail, CaseGalleryImage } from "./case-studies-detail";
import { caseDetails } from "./case-studies-detail";

const orUndefined = (value: unknown) => (typeof value === "string" && value.trim() !== "" ? value : undefined);
const num = (value: unknown, fallback = 0) => (typeof value === "number" ? value : fallback);

async function rowsWhere(client: unknown, table: string, columns: string, filters: Record<string, unknown>): Promise<Record<string, unknown>[]> {
  try {
    let query: any = (client as any).from(table).select(columns);
    for (const [column, value] of Object.entries(filters)) query = query.eq(column, value);
    const { data, error } = await query.order("sort_order");
    if (error || !Array.isArray(data)) return [];
    return data as Record<string, unknown>[];
  } catch {
    return [];
  }
}

export function toCaseStudy(row: Record<string, unknown>, metrics: Record<string, unknown>[]): CaseStudy {
  return {
    slug: text(row["slug"]),
    client: text(row["client"]),
    kind: row["kind"] === "performance" ? "performance" : "scope",
    primaryServiceArea: text(row["primary_service_area"]) as ServiceAreaId,
    serviceAreas: (Array.isArray(row["service_areas"]) ? row["service_areas"] : []) as ServiceAreaId[],
    sector_en: text(row["sector_en"]), sector_ar: text(row["sector_ar"]),
    market_en: text(row["market_en"]), market_ar: text(row["market_ar"]),
    duration_en: text(row["duration_en"]), duration_ar: text(row["duration_ar"]),
    services_en: text(row["services_en"]), services_ar: text(row["services_ar"]),
    title_en: text(row["title_en"]), title_ar: text(row["title_ar"]),
    summary_en: text(row["summary_en"]), summary_ar: text(row["summary_ar"]),
    challenge_en: text(row["challenge_en"]), challenge_ar: text(row["challenge_ar"]),
    strategy_en: text(row["strategy_en"]), strategy_ar: text(row["strategy_ar"]),
    result_en: text(row["result_en"]), result_ar: text(row["result_ar"]),
    metrics: metrics.map((metric) => ({ value: text(metric["value"]), label_en: text(metric["label_en"]), label_ar: text(metric["label_ar"]) })),
    image: text(row["image"]),
    alt_en: text(row["alt_en"]), alt_ar: text(row["alt_ar"]),
  };
}

export function toCaseDetail(
  row: Record<string, unknown>,
  gallery: Record<string, unknown>[],
  sections: Record<string, unknown>[],
  steps: Record<string, unknown>[],
): CaseDetail {
  const images: CaseGalleryImage[] = gallery.map((image) => ({
    src: text(image["src"]),
    alt_en: text(image["alt_en"]), alt_ar: text(image["alt_ar"]),
    caption_en: text(image["caption_en"]), caption_ar: text(image["caption_ar"]),
    w: num(image["w"]), h: num(image["h"]),
  }));
  const sectionList = (lang: string) => sections.filter((section) => section["lang"] === lang).map((section) => ({ title: text(section["title"]), paras: (Array.isArray(section["paras"]) ? section["paras"] : []) as string[] }));
  const stepList = (lang: string) => steps.filter((step) => step["lang"] === lang).map((step) => [text(step["title"]), text(step["body"])] as [string, string]);
  const sectionsEn = sectionList("en");
  const sectionsAr = sectionList("ar");
  const evidenceEn = orUndefined(row["evidence_en"]);
  const evidenceAr = orUndefined(row["evidence_ar"]);
  const video = orUndefined(row["video"]);
  return {
    gallery: images,
    objectives_en: (Array.isArray(row["objectives_en"]) ? row["objectives_en"] : []) as string[],
    objectives_ar: (Array.isArray(row["objectives_ar"]) ? row["objectives_ar"] : []) as string[],
    steps_en: stepList("en"),
    steps_ar: stepList("ar"),
    lesson_en: text(row["lesson_en"]), lesson_ar: text(row["lesson_ar"]),
    ...(evidenceEn ? { evidence_en: evidenceEn } : {}),
    ...(evidenceAr ? { evidence_ar: evidenceAr } : {}),
    ...(video ? { video } : {}),
    ...(sectionsEn.length ? { sections_en: sectionsEn } : {}),
    ...(sectionsAr.length ? { sections_ar: sectionsAr } : {}),
  };
}

/** One case from the database, with the built-in copy as the fallback. */
export async function loadWorkCase(client: unknown, slug: string): Promise<{ study: CaseStudy; detail: CaseDetail } | null> {
  const builtIn = caseStudyBySlug(slug);
  if (!builtIn) return null;
  const builtInDetail = caseDetails[slug];
  const [caseRows, gallery, sections, steps, metrics] = await Promise.all([
    rowsWhere(client, "work_cases", "*", { slug, visible: true }),
    rowsWhere(client, "work_case_gallery", "*", { case_slug: slug, visible: true }),
    rowsWhere(client, "work_case_sections", "*", { case_slug: slug, visible: true }),
    rowsWhere(client, "work_case_steps", "*", { case_slug: slug, visible: true }),
    rowsWhere(client, "work_case_metrics", "*", { case_slug: slug, visible: true }),
  ]);
  const row = caseRows[0];
  if (!row) return { study: builtIn, detail: builtInDetail ?? emptyDetail() };
  return {
    study: toCaseStudy(row, metrics),
    detail: gallery.length || sections.length || steps.length ? toCaseDetail(row, gallery, sections, steps) : builtInDetail ?? emptyDetail(),
  };
}

function emptyDetail(): CaseDetail {
  return { gallery: [], objectives_en: [], objectives_ar: [], steps_en: [], steps_ar: [], lesson_en: "", lesson_ar: "" };
}

/** All case slugs, for the admin case picker. */
export function caseSlugs() {
  return caseStudies.map((study) => study.slug);
}
