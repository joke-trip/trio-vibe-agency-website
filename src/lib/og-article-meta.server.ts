// Precomputed depth + reading minutes for the transferred long-form
// articles (src/lib/og-article-bodies.server.ts, ~1.9MB of text).
// The insights list only needs these numbers to rank articles and
// label cards; importing the bodies there forced every cold isolate
// serving a list page to parse the full text. Bodies are now loaded
// (dynamic import) only by the article page. Regenerate by recomputing
// depth = en+ar length and readingMinutes(normalizeArticleBody(...))
// per slug; src/test/og-article-meta.test.ts fails if this drifts.
export const ogArticleMeta: Record<
  string,
  { depth: number; minutesEn: number; minutesAr: number }
> = {
  "agency-cost": { depth: 39873, minutesEn: 18, minutesAr: 15 },
  "b2b-buying-committee": { depth: 40687, minutesEn: 19, minutesAr: 15 },
  "b2b-marketing-target-accounts": { depth: 35618, minutesEn: 17, minutesAr: 14 },
  "before-changing-your-logo-ask-customers": { depth: 26030, minutesEn: 11, minutesAr: 10 },
  "before-talking-to-an-investor": { depth: 23642, minutesEn: 11, minutesAr: 9 },
  "boost-slow-moving-business": { depth: 21679, minutesEn: 10, minutesAr: 9 },
  "brand-identity-or-marketing": { depth: 27289, minutesEn: 12, minutesAr: 11 },
  "campaign-is-not-strategy": { depth: 26627, minutesEn: 12, minutesAr: 10 },
  "company-profile-that-sells": { depth: 21927, minutesEn: 10, minutesAr: 8 },
  "early-customers-as-partners": { depth: 22913, minutesEn: 10, minutesAr: 9 },
  "first-90-days-after-launch": { depth: 32002, minutesEn: 15, minutesAr: 13 },
  "first-call-with-og-agency": { depth: 25664, minutesEn: 12, minutesAr: 10 },
  "first-year-marketing-plan-new-business": { depth: 22624, minutesEn: 10, minutesAr: 9 },
  "handling-price-objection": { depth: 39001, minutesEn: 19, minutesAr: 15 },
  "in-house-or-outsourced-marketing-team": { depth: 21749, minutesEn: 10, minutesAr: 9 },
  "inquiries-to-simple-crm": { depth: 39552, minutesEn: 19, minutesAr: 15 },
  "lead-qualification-questions": { depth: 40395, minutesEn: 19, minutesAr: 15 },
  "local-seo-google-business-profile": { depth: 26370, minutesEn: 12, minutesAr: 10 },
  "make-your-brand-stronger": { depth: 24789, minutesEn: 11, minutesAr: 10 },
  "marketing-before-production": { depth: 37332, minutesEn: 18, minutesAr: 15 },
  "marketing-investment-or-expense": { depth: 23460, minutesEn: 10, minutesAr: 9 },
  "marketing-numbers-that-matter": { depth: 24315, minutesEn: 9, minutesAr: 10 },
  "marketing-sales-handoff": { depth: 37858, minutesEn: 18, minutesAr: 14 },
  "menu-pricing-cost-and-feeling": { depth: 24810, minutesEn: 11, minutesAr: 10 },
  "new-business-identity-day-one": { depth: 23523, minutesEn: 9, minutesAr: 9 },
  "new-or-returning-customers": { depth: 23615, minutesEn: 11, minutesAr: 9 },
  "new-product-pricing-how-the-offer-shapes-choice": { depth: 25009, minutesEn: 10, minutesAr: 10 },
  "new-restaurant-decide-before-decor": { depth: 25074, minutesEn: 11, minutesAr: 10 },
  "one-page-sales-plan": { depth: 40028, minutesEn: 18, minutesAr: 15 },
  "online-booking-ordering-own-or-platform": { depth: 42208, minutesEn: 20, minutesAr: 16 },
  "packaging-decisions-before-design": { depth: 23256, minutesEn: 10, minutesAr: 9 },
  "product-unique-story": { depth: 23767, minutesEn: 11, minutesAr: 9 },
  "research-before-production": { depth: 37449, minutesEn: 18, minutesAr: 15 },
  "sales-readiness-before-launch": { depth: 36889, minutesEn: 17, minutesAr: 14 },
  "selling-on-facebook-whatsapp-ceiling": { depth: 23185, minutesEn: 10, minutesAr: 9 },
  "seven-questions-before-agency": { depth: 36519, minutesEn: 17, minutesAr: 14 },
  "stuck-creatively-fresh-ideas": { depth: 21766, minutesEn: 10, minutesAr: 9 },
  "taking-your-brand-to-a-new-market": { depth: 23331, minutesEn: 9, minutesAr: 9 },
  "targeting-the-wrong-customer": { depth: 23304, minutesEn: 10, minutesAr: 9 },
  "test-business-idea-before-spending": { depth: 25782, minutesEn: 11, minutesAr: 10 },
  "value-proposition-one-sentence": { depth: 40291, minutesEn: 18, minutesAr: 15 },
  "website-speed-business-decision": { depth: 39107, minutesEn: 19, minutesAr: 15 },
  "website-store-or-app": { depth: 22616, minutesEn: 10, minutesAr: 9 },
  "website-that-sells": { depth: 39709, minutesEn: 19, minutesAr: 16 },
  "website-visitors-no-enquiries": { depth: 23719, minutesEn: 11, minutesAr: 10 },
  "when-discounts-help-or-hurt": { depth: 24408, minutesEn: 11, minutesAr: 10 },
  "when-you-need-a-marketing-audit": { depth: 24320, minutesEn: 11, minutesAr: 9 },
  "why-you-need-og-agency": { depth: 32863, minutesEn: 15, minutesAr: 12 },
};
