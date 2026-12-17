// Plan details split out of master-audit-content.ts: the home/pricing
// chunks import these, and they must not drag the market-page catalogue
// into every page's modulepreload list. master-audit-content re-exports
// them for existing callers.
// Plan deliverables are types of work, never invented counts. Quantities,
// dates and revisions are fixed in the written proposal by scope — and the
// admin-editable fields (features / who / promise, plus deliverables /
// excluded / duration when those columns are migrated) override these.
export type PlanDetail = {
  deliverables_en: string[];
  deliverables_ar: string[];
  excluded_en: string;
  excluded_ar: string;
  duration_en: string;
  duration_ar: string;
};

// Single source for Launch outputs: the home teaser, the pricing page
// defaults and the pricing deliverables all read this list, so the plan
// never promises different outputs in two places. Types of work only —
// no quantities are invented here; counts stay in the written proposal.
export const LAUNCH_OUTPUTS = {
  en: [
    "Identity and logo system, or a starter content system",
    "Design rules your team can reuse",
    "Content direction for the first publish cycle",
  ],
  ar: [
    "هوية ونظام شعار، أو نظام محتوى تأسيسي",
    "قواعد تصميم يستخدمها فريقك",
    "اتجاه محتوى لأول دورة نشر",
  ],
} as const;

export const planDetails: Record<string, PlanDetail> = {
  launch: {
    deliverables_en: [...LAUNCH_OUTPUTS.en],
    deliverables_ar: [...LAUNCH_OUTPUTS.ar],
    excluded_en: "Monthly management, ad spend, printing and external shoots.",
    excluded_ar: "الإدارة الشهرية وميزانية الإعلانات والطباعة والتصوير الخارجي.",
    duration_en: "One project.",
    duration_ar: "مشروع واحد.",
  },
  growth: {
    deliverables_en: [
      "A monthly content system",
      "Campaigns managed by cost per result",
      "A monthly review and next step",
    ],
    deliverables_ar: [
      "نظام محتوى شهري",
      "حملات بنديرها بتكلفة النتيجة",
      "مراجعة شهرية وخطوة تالية",
    ],
    excluded_en: "Ad spend, printing and external shoots.",
    excluded_ar: "ميزانية الإعلانات والطباعة والتصوير الخارجي.",
    duration_en: "Monthly.",
    duration_ar: "شهري.",
  },
  partner: {
    deliverables_en: [
      "Identity, content and performance, one team",
      "Campaigns in Egypt, Saudi Arabia or the UAE",
      "Planning and reviews on an agreed rhythm",
    ],
    deliverables_ar: [
      "هوية ومحتوى وأداء بفريق واحد",
      "حملات في مصر أو السعودية أو الإمارات",
      "تخطيط ومراجعة بإيقاع متفق عليه",
    ],
    excluded_en: "Ad spend, printing and external production.",
    excluded_ar: "ميزانية الإعلانات والطباعة والإنتاج الخارجي.",
    duration_en: "Monthly partnership, reviewed as work grows.",
    duration_ar: "شراكة شهرية، وبنراجعها مع نمو الشغل.",
  },
};
