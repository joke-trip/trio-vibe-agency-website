// The three articles featured on the home page, copied from
// og-articles.ts so the home bundle does not ship the full
// 48-article catalogue (30KB chunk) for three cards.
export type HomeArticlePick = {
  slug: string;
  title_en: string;
  title_ar: string;
  excerpt_en: string;
  excerpt_ar: string;
  brandCover: string;
};

const cover = (slug: string) =>
  `https://media.triovibe.agency/site/v2/articles/generated/${slug}.webp`;

export const homeArticlePicks: HomeArticlePick[] = [
  {
    slug: "agency-cost",
    title_en:
      "What does an agency cost? How to compare quotes without falling for the lowest number",
    title_ar: "كام تكلفة الوكالة؟ إزاي تقارن عروض الأسعار من غير ما تقع في فخ الرقم الأقل",
    excerpt_en:
      "Quotes differ because scope differs. Compare what each proposal actually includes.",
    excerpt_ar: "العروض تختلف لأن النطاق يختلف. قارن كل عرض بيضم إيه فعلًا.",
    brandCover: cover("agency-cost"),
  },
  {
    slug: "seven-questions-before-agency",
    title_en: "Seven questions about your business before paying any agency",
    title_ar: "سبع أسئلة عن البيزنس قبل ما تدفع لأي وكالة",
    excerpt_en:
      "An agency works on inputs: a goal, a customer, an offer and numbers. Answer seven questions first, so you can judge any proposal.",
    excerpt_ar:
      "الوكالة تشتغل على مدخلات: هدف وعميل وعرض وأرقام. جاوب سبع أسئلة الأول عشان تقدر تحكم على أي عرض.",
    brandCover: cover("seven-questions-before-agency"),
  },
  {
    slug: "brand-identity-or-marketing",
    title_en: "Brand, identity or marketing? Each one solves a different problem",
    title_ar: "العلامة ولا الهوية ولا التسويق؟ كل واحد بيحل مشكلة مختلفة",
    excerpt_en: "Use symptoms to decide whether the problem is meaning, recognition or demand.",
    excerpt_ar: "استخدم الأعراض لتقرر المشكلة معنى ولا تمييز ولا طلب.",
    brandCover: cover("brand-identity-or-marketing"),
  },
];
