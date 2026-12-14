// Turning the built-in copy into database rows, for the one-time import.
//
// Nothing here reads or writes anything: these are pure mappings, so a test can
// round-trip constants -> rows -> view model and prove the two are identical.
// Re-running the import is safe because the importer inserts with
// "on conflict do nothing" and never updates a row.
import { TESTIMONIALS } from "./testimonials";
import { ogClientLogos } from "./og-client-logos";
import { caseStudies } from "./case-studies";
import { caseDetails } from "./case-studies-detail";
import { ogCaseGallery } from "./og-case-gallery";
import { ogCaseSections } from "./og-case-sections";

export function testimonialRows() {
  return TESTIMONIALS.map((item, index) => ({
    sort_order: index + 1,
    quote_en: item.quote_en,
    quote_ar: item.quote_ar,
    name_en: item.name_en,
    name_ar: item.name_ar,
    role_en: item.role_en,
    role_ar: item.role_ar,
    visible: true,
  }));
}

export function clientLogoRows() {
  return ogClientLogos.map((logo, index) => ({
    sort_order: index + 1,
    src: logo.src,
    name_en: logo.name_en,
    alt_en: logo.alt_en,
    alt_ar: logo.alt_ar,
    w: logo.w,
    h: logo.h,
    visible: true,
  }));
}

export function workCaseRows() {
  return caseStudies.map((study, index) => {
    const detail = caseDetails[study.slug];
    return {
      slug: study.slug,
      client: study.client,
      kind: study.kind,
      primary_service_area: study.primaryServiceArea ?? null,
      service_areas: study.serviceAreas ?? [],
      sector_en: study.sector_en,
      sector_ar: study.sector_ar,
      market_en: study.market_en,
      market_ar: study.market_ar,
      duration_en: study.duration_en,
      duration_ar: study.duration_ar,
      services_en: study.services_en,
      services_ar: study.services_ar,
      title_en: study.title_en,
      title_ar: study.title_ar,
      summary_en: study.summary_en,
      summary_ar: study.summary_ar,
      challenge_en: study.challenge_en,
      challenge_ar: study.challenge_ar,
      strategy_en: study.strategy_en,
      strategy_ar: study.strategy_ar,
      result_en: study.result_en,
      result_ar: study.result_ar,
      objectives_en: detail?.objectives_en ?? [],
      objectives_ar: detail?.objectives_ar ?? [],
      lesson_en: detail?.lesson_en ?? "",
      lesson_ar: detail?.lesson_ar ?? "",
      evidence_en: detail?.evidence_en ?? "",
      evidence_ar: detail?.evidence_ar ?? "",
      video: detail?.video ?? "",
      image: study.image,
      alt_en: study.alt_en,
      alt_ar: study.alt_ar,
      visible: true,
      sort_order: index + 1,
    };
  });
}

export function workCaseSectionRows() {
  const rows: Record<string, unknown>[] = [];
  for (const study of caseStudies) {
    const detail = caseDetails[study.slug];
    const source = { en: detail?.sections_en ?? ogCaseSections[study.slug]?.en ?? [], ar: detail?.sections_ar ?? ogCaseSections[study.slug]?.ar ?? [] };
    for (const lang of ["en", "ar"] as const) {
      (source[lang] ?? []).forEach((section, index) => {
        rows.push({ case_slug: study.slug, lang, sort_order: index + 1, title: section.title, paras: section.paras, visible: true });
      });
    }
  }
  return rows;
}

export function workCaseStepRows() {
  const rows: Record<string, unknown>[] = [];
  for (const study of caseStudies) {
    const detail = caseDetails[study.slug];
    for (const lang of ["en", "ar"] as const) {
      const steps = (lang === "en" ? detail?.steps_en : detail?.steps_ar) ?? [];
      steps.forEach((step, index) => {
        rows.push({ case_slug: study.slug, lang, sort_order: index + 1, title: step[0] ?? "", body: step[1] ?? "", visible: true });
      });
    }
  }
  return rows;
}

export function workCaseGalleryRows() {
  const rows: Record<string, unknown>[] = [];
  for (const study of caseStudies) {
    const gallery = caseDetails[study.slug]?.gallery ?? ogCaseGallery[study.slug] ?? [];
    gallery.forEach((image, index) => {
      rows.push({
        case_slug: study.slug,
        sort_order: index + 1,
        src: image.src,
        alt_en: image.alt_en,
        alt_ar: image.alt_ar,
        caption_en: image.caption_en,
        caption_ar: image.caption_ar,
        w: image.w,
        h: image.h,
        visible: true,
      });
    });
  }
  return rows;
}

export function workCaseMetricRows() {
  const rows: Record<string, unknown>[] = [];
  for (const study of caseStudies) {
    (study.metrics ?? []).forEach((metric, index) => {
      rows.push({ case_slug: study.slug, sort_order: index + 1, value: metric.value, label_en: metric.label_en, label_ar: metric.label_ar, visible: true });
    });
  }
  return rows;
}
