// Article brand-cover lookup, kept out of fallback-content.ts: the
// insights route head() functions run from the entry chunk, and
// importing this map from fallback-content pulled the whole ~104 KB
// fallback catalogue (plus og-services) into every page's preload
// list (same reason route-aliases.ts exists). Every cover currently
// follows the generated pattern; the slug list preserves the exact
// old semantics (unknown/DB-only slugs stay undefined so callers fall
// back to the article's media cover). When a fallback article seed is
// added, add its slug here too — article-brand-cover.test.ts guards
// the two lists against drift.
const BRAND_COVER_SLUGS = [
  "seo-ai-search-people-first",
  "ai-marketing-keep-your-brand",
  "measure-creative-before-spending",
  "content-plan-includes",
  "logo-vs-brand-identity",
  "read-meta-ads-results",
  "social-media-for-clinics",
  "construction-marketing",
  "clicks-no-whatsapp",
  "choose-marketing-agency-egypt-gulf",
  "clinic-lead-cost-method",
  "seven-questions-before-agency",
  "sales-readiness-before-launch",
  "b2b-marketing-target-accounts",
  "marketing-sales-handoff",
  "handling-price-objection",
  "lead-qualification-questions",
  "online-booking-ordering-own-or-platform",
  "inquiries-to-simple-crm",
  "website-speed-business-decision",
  "research-before-production",
  "marketing-before-production",
  "website-visitors-no-enquiries",
  "website-store-or-app",
  "marketing-numbers-that-matter",
  "packaging-decisions-before-design",
  "when-you-need-a-marketing-audit",
  "in-house-or-outsourced-marketing-team",
  "new-or-returning-customers",
  "early-customers-as-partners",
  "taking-your-brand-to-a-new-market",
  "before-changing-your-logo-ask-customers",
  "before-talking-to-an-investor",
  "why-you-need-og-agency",
  "stuck-creatively-fresh-ideas",
  "product-unique-story",
  "b2b-buying-committee",
  "first-90-days-after-launch",
  "one-page-sales-plan",
  "agency-cost",
  "boost-slow-moving-business",
  "brand-identity-or-marketing",
  "campaign-is-not-strategy",
  "company-profile-that-sells",
  "first-call-with-og-agency",
  "first-year-marketing-plan-new-business",
  "local-seo-google-business-profile",
  "make-your-brand-stronger",
  "marketing-investment-or-expense",
  "menu-pricing-cost-and-feeling",
  "new-business-identity-day-one",
  "new-product-pricing-how-the-offer-shapes-choice",
  "new-restaurant-decide-before-decor",
  "selling-on-facebook-whatsapp-ceiling",
  "targeting-the-wrong-customer",
  "test-business-idea-before-spending",
  "value-proposition-one-sentence",
  "website-that-sells",
  "when-discounts-help-or-hurt",
];

export const articleBrandCover: Record<string, string> = Object.fromEntries(
  BRAND_COVER_SLUGS.map((slug) => [
    slug,
    `https://media.triovibe.agency/site/v2/articles/generated/${slug}.webp`,
  ]),
);
