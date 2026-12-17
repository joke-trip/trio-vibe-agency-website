import { createServerFn } from "@tanstack/react-start";
import { validateLangInput, validateSectorInput, validateSlugInput } from "./input-validators";
import { createPublicClient, loadPublicSettings, unwrapOr } from "./public-client.server";
import { parseSettings } from "./settings";
import { resolveMedia, resolvePaths } from "./media.server";
import type { MediaRow } from "./content.types";
import { requestSiteUrl } from "./server-context";
import type { Tables } from "@/integrations/supabase/types";
import { isRemovedMedia } from "./brand-groups";
import { COLUMNS, mediaSelect } from "./columns";
import { cachedContent } from "./server-cache";
import { fillGaps, preferDbBody } from "./content-merge";
import { suppressedFallbackSlugs } from "./fallback-guard.server";

// List rows never carry bodies into SSR HTML.
const stripBodies = <T extends object>(rows: T[]) =>
  rows.map((row) => ({
    ...row,
    body_en: "",
    body_ar: "",
    seo_title_en: "",
    seo_title_ar: "",
    seo_description_en: "",
    seo_description_ar: "",
    primary_keyword_en: "",
    primary_keyword_ar: "",
    search_intent_en: "",
    search_intent_ar: "",
  }));

// Bucket visibility is NOT assumed: signed first, public fallback.
async function shell(_client: ReturnType<typeof createPublicClient>, language: "en" | "ar") {
  const settings = await loadPublicSettings();
  const parsed = parseSettings(settings, language, requestSiteUrl(process.env["SITE_URL"]));
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const urls = await resolvePaths(supabaseAdmin, "media", [
    parsed.brand.logo_path,
    parsed.brand.og_path,
  ]);
  return { parsed, urls };
}

export const getSectorContent = createServerFn({ method: "GET" })
  .inputValidator(validateSectorInput)
  .handler(async ({ data }) =>
    cachedContent(
      `sector|${data.lang}|${data.slug}|${data.page}|${requestSiteUrl(process.env["SITE_URL"])}`,
      () => loadSectorContent(data),
    ),
  );

async function loadSectorContent(data: { lang: "en" | "ar"; slug: string; page: number }) {
  const {
    fallbackArticlesForSector,
    fallbackSectors,
    fallbackServices,
    sectorAlias,
    fixSectorName,
  } = await import("./fallback-content.server");
  const client = createPublicClient(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"]!,
  );
  const slug = sectorAlias[data.slug] ?? data.slug;
  // Guard checks are independent of the sector/media batch: start
  // them now instead of paying a sequential phase after it.
  const guardPromise = Promise.all([
    suppressedFallbackSlugs(
      "services",
      fallbackServices.map((f) => f.slug),
    ),
    suppressedFallbackSlugs(
      "articles",
      fallbackArticlesForSector(slug).map((f) => f.slug_en),
    ),
  ]);
  const [{ parsed, urls }, sectorRow] = await Promise.all([
    shell(client, data.lang),
    client
      .from("sectors")
      .select(COLUMNS.sectors)
      .eq("slug", slug)
      .eq("visible", true)
      .maybeSingle(),
  ]);
  const sectorFallback = fallbackSectors.find((s) => s.slug === slug);
  if (
    !sectorRow.data &&
    sectorFallback &&
    (await suppressedFallbackSlugs("sectors", [slug])).has(slug)
  )
    return null;
  if (!sectorRow.data && !sectorFallback) return null;
  const sectorBase = sectorFallback ?? sectorRow.data!;
  // DB rows often carry only a one-line intro and a thin seo title; fill
  // the gaps from the code fallback so the template is never thin.
  const sector = fixSectorName(
    sectorRow.data
      ? fillGaps(
          sectorRow.data as unknown as Record<string, unknown>,
          sectorBase as unknown as Record<string, unknown>,
          [
            "intro_en",
            "intro_ar",
            "seo_title_en",
            "seo_title_ar",
            "seo_description_en",
            "seo_description_ar",
            "name_en",
            "name_ar",
          ],
        )
      : sectorBase,
  ) as Tables<"sectors">;
  // Whole sector in one response (max ~31 images) so the gallery can
  // group and filter by company/logo without pagination gaps.
  const [mediaResult, services, links, allSectors, sectorMedia] = await Promise.all([
    client
      .from("media")
      .select(mediaSelect, { count: "exact" })
      .eq("sector_id", sector.id)
      .eq("visible", true)
      .order("sort_order")
      .range(0, 199)
      .then(async (r) =>
        r.error
          ? client
              .from("media")
              .select(COLUMNS.media_base, { count: "exact" })
              .eq("sector_id", sector.id)
              .eq("visible", true)
              .order("sort_order")
              .range(0, 199)
          : r,
      ),
    client
      .from("services")
      .select(COLUMNS.services_list)
      .eq("status", "published")
      .eq("visible", true)
      .order("sort_order")
      .limit(128)
      .then((r) => (r.error ? [] : (r.data ?? []))),
    client
      .from("article_sectors")
      .select("article_id")
      .eq("sector_id", sector.id)
      .limit(64)
      .then((r) => (r.error ? [] : (r.data ?? []))),
    client
      .from("sectors")
      .select(COLUMNS.sectors)
      .eq("visible", true)
      .order("sort_order")
      .limit(32)
      .then((r) => (r.error ? [] : (r.data ?? [])))
      .then((rows) => {
        const merged = fallbackSectors.map((fb) =>
          fixSectorName(rows.find((r) => r.slug === fb.slug) ?? fb),
        );
        return merged;
      }),
    client
      .from("media")
      .select("sector_id, storage_path")
      .eq("visible", true)
      .not("sector_id", "is", null)
      .limit(1000)
      .then((r) => (r.error ? [] : (r.data ?? []))),
  ]);
  const sectorCounts: Record<string, number> = {};
  sectorMedia
    .filter((row) => !isRemovedMedia(row))
    .forEach((row) => {
      if (row.sector_id) sectorCounts[row.sector_id] = (sectorCounts[row.sector_id] ?? 0) + 1;
    });
  const rows = unwrapOr(mediaResult, []).filter((row) => !isRemovedMedia(row));
  const articleIds = links.map((link) => link.article_id);
  // Article lookup and media signing are independent: one round.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [dbArticles, signedMedia] = await Promise.all([
    articleIds.length
      ? client
          .from("articles")
          .select(COLUMNS.articles_list)
          .eq("status", "published")
          .eq("visible", true)
          .in("id", articleIds)
          .limit(6)
          .then((r) => unwrapOr(r, []))
      : Promise.resolve([]),
    resolveMedia(supabaseAdmin, rows),
  ]);
  const sectorFallbackArticles = fallbackArticlesForSector(sector.slug);
  const [suppressedSvc, suppressedArt] = await guardPromise;
  const articles = stripBodies(
    dbArticles.length
      ? dbArticles
      : sectorFallbackArticles.filter((a) => !suppressedArt.has(a.slug_en)),
  );
  return {
    ...parsed,
    logoUrl: urls.get(parsed.brand.logo_path) ?? "",
    ogUrl: urls.get(parsed.brand.og_path) ?? "",
    sector,
    sectors: allSectors,
    sectorCounts,
    items: rows.map((row) => signedMedia[row.id]!),
    total: rows.length,
    page: data.page,
    services: stripBodies([
      ...services,
      ...fallbackServices.filter(
        (fb) => !suppressedSvc.has(fb.slug) && !services.some((row) => row.slug === fb.slug),
      ),
    ]),
    articles,
  };
}

export const getServiceContent = createServerFn({ method: "GET" })
  .inputValidator(validateSlugInput)
  .handler(async ({ data }) =>
    cachedContent(
      `service|${data.lang}|${data.slug}|${requestSiteUrl(process.env["SITE_URL"])}`,
      () => loadServiceContent(data),
    ),
  );

async function loadServiceContent(data: { lang: "en" | "ar"; slug: string }) {
  const {
    fallbackArticlesForService,
    fallbackSectors,
    fallbackServices,
    priceRangeFor,
    fixSectorName,
  } = await import("./fallback-content.server");
  const client = createPublicClient(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"]!,
  );
  const [{ parsed, urls }, serviceRow] = await Promise.all([
    shell(client, data.lang),
    client
      .from("services")
      .select(COLUMNS.services_full)
      .eq("slug", data.slug)
      .eq("status", "published")
      .eq("visible", true)
      .maybeSingle(),
  ]);
  const serviceFallback = fallbackServices.find((s) => s.slug === data.slug);
  if (
    !serviceRow.data &&
    serviceFallback &&
    (await suppressedFallbackSlugs("services", [data.slug])).has(data.slug)
  )
    return null;
  if (!serviceRow.data && !serviceFallback) return null;
  const serviceBase = serviceFallback ?? serviceRow.data!;
  const guardPromise = suppressedFallbackSlugs(
    "articles",
    fallbackArticlesForService(data.slug).map((f) => f.slug_en),
  );
  // Live service rows carry title + intro only (no body, no seo fields),
  // which made every service page thin. Merge the specific fallback body.
  const service = (
    serviceRow.data
      ? {
          ...fillGaps(
            serviceRow.data as unknown as Record<string, unknown>,
            serviceBase as unknown as Record<string, unknown>,
            [
              "intro_en",
              "intro_ar",
              "seo_title_en",
              "seo_title_ar",
              "seo_description_en",
              "seo_description_ar",
              "title_en",
              "title_ar",
            ],
          ),
          body_en: preferDbBody(serviceRow.data.body_en, serviceBase.body_en),
          body_ar: preferDbBody(serviceRow.data.body_ar, serviceBase.body_ar),
        }
      : serviceBase
  ) as Tables<"services">;
  const [capabilities, steps, sectors, faqs, links] = await Promise.all([
    client
      .from("capabilities")
      .select(COLUMNS.capabilities)
      .eq("discipline", service.discipline)
      .eq("visible", true)
      .order("sort_order")
      .limit(64)
      .then((r) => (r.error ? [] : (r.data ?? []))),
    client
      .from("process_steps")
      .select(COLUMNS.process_steps)
      .eq("visible", true)
      .order("sort_order")
      .limit(16)
      .then((r) => (r.error ? [] : (r.data ?? []))),
    client
      .from("sectors")
      .select(COLUMNS.sectors)
      .eq("visible", true)
      .order("sort_order")
      .limit(32)
      .then((r) => (r.error ? [] : (r.data ?? [])))
      .then((rows) =>
        fallbackSectors.map((fb) => fixSectorName(rows.find((r) => r.slug === fb.slug) ?? fb)),
      ),
    client
      .from("faqs")
      .select(COLUMNS.faqs)
      .eq("service_id", service.id)
      .eq("visible", true)
      .order("sort_order")
      .limit(32)
      .then((r) => (r.error ? [] : (r.data ?? []))),
    client
      .from("article_services")
      .select("article_id")
      .eq("service_id", service.id)
      .limit(64)
      .then((r) => (r.error ? [] : (r.data ?? []))),
  ]);
  const ids = links.map((link) => link.article_id);
  // Article lookup, hero media query and its signing run in parallel
  // with the FAQ assembly below (which needs none of them).
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const articlesAndMedia = Promise.all([
    ids.length
      ? client
          .from("articles")
          .select(COLUMNS.articles_list)
          .eq("status", "published")
          .eq("visible", true)
          .in("id", ids)
          .limit(6)
          .then((r) => unwrapOr(r, []))
      : Promise.resolve([]),
    client
      .from("media")
      .select(mediaSelect)
      .in("section", ["hero", "positioning"])
      .limit(16)
      .then(async (r) =>
        r.error
          ? unwrapOr(
              await client
                .from("media")
                .select(COLUMNS.media_base)
                .in("section", ["hero", "positioning"])
                .limit(16),
              [],
            )
          : unwrapOr(r, []),
      )
      .then((mediaRows) => resolveMedia(supabaseAdmin, mediaRows as MediaRow[])),
  ]);
  const priceEn = priceRangeFor(service.discipline, "en");
  const priceAr = priceRangeFor(service.discipline, "ar");
  const serviceFaqs = faqs.length
    ? faqs
    : ([
        {
          id: `faq-price-${service.slug}`,
          service_id: service.id,
          sort_order: 1,
          visible: true,
          created_at: "",
          updated_at: "",
          question_en: `What does ${service.title_en} cost?`,
          question_ar: `كم تكلفة ${service.title_ar}؟`,
          answer_en: `It usually sits inside the ${priceEn.plan} range (${priceEn.range} ${priceEn.unit}). ${priceEn.note}`,
          answer_ar: `غالبًا داخل نطاق ${priceAr.plan} (${priceAr.range} ${priceAr.unit}). ${priceAr.note}`,
        },
        {
          id: `faq-start-${service.slug}`,
          service_id: service.id,
          sort_order: 2,
          visible: true,
          created_at: "",
          updated_at: "",
          question_en: "How does an engagement start?",
          question_ar: "كيف يبدأ العمل؟",
          answer_en: "A short call, then a written scope, price and dates before production.",
          answer_ar: "مكالمة قصيرة، ثم نطاق وسعر ومواعيد مكتوبة قبل الإنتاج.",
        },
      ] as Tables<"faqs">[]);
  const [dbArticles, media] = await articlesAndMedia;
  const serviceFallbackArticles = fallbackArticlesForService(service.slug);
  const suppressedSvcArt = await guardPromise;
  const articles = stripBodies(
    dbArticles.length
      ? dbArticles
      : serviceFallbackArticles.filter((a) => !suppressedSvcArt.has(a.slug_en)),
  );
  return {
    ...parsed,
    logoUrl: urls.get(parsed.brand.logo_path) ?? "",
    ogUrl: urls.get(parsed.brand.og_path) ?? "",
    service,
    capabilities,
    steps,
    sectors,
    articles,
    faqs: serviceFaqs,
    media,
  };
}

export const getContactContent = createServerFn({ method: "GET" })
  .inputValidator(validateLangInput)
  .handler(async ({ data }) =>
    cachedContent(`contact|${data.lang}|${requestSiteUrl(process.env["SITE_URL"])}`, () =>
      loadContactContent(data),
    ),
  );

async function loadContactContent(data: { lang: "en" | "ar" }) {
  const client = createPublicClient(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"]!,
  );
  const { parsed, urls } = await shell(client, data.lang);
  const [sections, capabilities] = await Promise.all([
    client
      .from("sections")
      .select(COLUMNS.sections)
      .eq("key", "contact")
      .eq("visible", true)
      .limit(1)
      .then((r) => (r.error ? [] : (r.data ?? []))),
    client
      .from("capabilities")
      .select(COLUMNS.capabilities)
      .eq("visible", true)
      .order("sort_order")
      .limit(128)
      .then((r) => (r.error ? [] : (r.data ?? []))),
  ]);
  const cleaned = sections.map((s) =>
    fillGaps(
      s as unknown as Record<string, unknown>,
      {
        eyebrow_en: "Contact",
        eyebrow_ar: "تواصل",
        headline_en: "Tell us about your project.",
        headline_ar: "قول لنا عن مشروعك.",
        sub_en: "We reply within one business day.",
        sub_ar: "نرد خلال يوم عمل واحد.",
      },
      ["eyebrow_en", "eyebrow_ar", "headline_en", "headline_ar", "sub_en", "sub_ar"],
    ),
  ) as typeof sections;
  return {
    ...parsed,
    logoUrl: urls.get(parsed.brand.logo_path) ?? "",
    ogUrl: urls.get(parsed.brand.og_path) ?? "",
    sections: cleaned,
    capabilities,
  };
}
