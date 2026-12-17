import { useState } from "react";
import { ArrowUpLeft, ArrowUpRight, Check, ChevronDown, SearchCheck } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { Reveal } from "@/components/ui/reveal";
import { RouteLink as Link } from "@/components/ui/internal-link";

// Homepage guidance adapted from the owner's previous agency site: start from
// the business situation, connect only the needed services, then explain how
// engagement works. Events/exhibitions are intentionally absent.
const SITUATIONS = [
  {
    id: "launch",
    title_en: "Starting or launching",
    title_ar: "بداية أو إطلاق جديد",
    lead_en: "Test the opportunity before the full budget is committed.",
    lead_ar: "اختبر الفرصة قبل ما تلتزم بالميزانية كلها.",
    signs_en: [
      "The position is still unclear",
      "Demand is not proven yet",
      "Price and audience need evidence",
    ],
    signs_ar: [
      "مكانك في السوق لسه مش واضح",
      "الطلب مش مثبت لحد دلوقتي",
      "السعر والجمهور محتاجين دليل",
    ],
    connect_en: [
      "Market and customer research",
      "Positioning and naming",
      "Identity, pricing and launch plan",
    ],
    connect_ar: ["دراسة السوق والعميل", "التموضع واختيار الاسم", "الهوية والتسعير وخطة الإطلاق"],
  },
  {
    id: "growth",
    title_en: "Growing what already sells",
    title_ar: "نمو نشاط بيبيع بالفعل",
    lead_en: "Find what is working, fix the leak, then scale with evidence.",
    lead_ar: "نعرف إيه اللي شغال، نصلح التسريب، وبعدين نكبر بدليل.",
    signs_en: [
      "Activity is high, results are uneven",
      "Ads bring views more than buyers",
      "Follow-up loses interested people",
    ],
    signs_ar: [
      "نشاط كتير ونتيجة مش ثابتة",
      "الإعلان بيجيب مشاهدات أكتر من مشترين",
      "المتابعة بتضيع ناس مهتمة",
    ],
    connect_en: [
      "Marketing and experience audit",
      "Content and campaign system",
      "Analytics, retention and conversion fixes",
    ],
    connect_ar: ["تدقيق التسويق وتجربة العميل", "نظام محتوى وحملات", "قياس واحتفاظ وإصلاح التحويل"],
  },
  {
    id: "market",
    title_en: "Entering a new market",
    title_ar: "دخول سوق جديد",
    lead_en: "What worked at home may need a different promise, price or channel.",
    lead_ar: "اللي نجح في سوقك ممكن يحتاج وعدًا أو سعرًا أو قناة مختلفة.",
    signs_en: [
      "Competitors and habits are unfamiliar",
      "The offer needs local proof",
      "Entry cost is hard to judge",
    ],
    signs_ar: [
      "المنافسون وعادات الشراء مش مألوفة",
      "العرض محتاج دليل يناسب السوق",
      "تكلفة الدخول صعب تقديرها",
    ],
    connect_en: [
      "Market and competitor research",
      "Entry and pricing strategy",
      "Localised identity, content and campaigns",
    ],
    connect_ar: [
      "دراسة السوق والمنافسين",
      "استراتيجية دخول وتسعير",
      "هوية ومحتوى وحملات مناسبة للسوق",
    ],
  },
  {
    id: "b2b",
    title_en: "Selling to companies",
    title_ar: "البيع للشركات",
    lead_en: "Decision makers need a clear position and proof they can defend internally.",
    lead_ar: "صاحب القرار محتاج تموضعًا واضحًا ودليلًا يقدر يدافع عنه داخل شركته.",
    signs_en: [
      "The profile does not explain the value",
      "Enquiries are broad and unqualified",
      "Sales materials tell different stories",
    ],
    signs_ar: [
      "ملف الشركة مش بيشرح القيمة بوضوح",
      "الطلبات عامة وغير مؤهلة",
      "مواد البيع بتحكي قصص مختلفة",
    ],
    connect_en: [
      "Positioning and message system",
      "Company profile and presentations",
      "Website and qualified enquiry path",
    ],
    connect_ar: ["نظام تموضع ورسائل", "بروفايل شركة وعروض تقديمية", "موقع ومسار طلبات مؤهلة"],
  },
  {
    id: "refresh",
    title_en: "Refreshing the brand",
    title_ar: "تجديد العلامة",
    lead_en: "Keep what customers recognise. Change what no longer earns trust.",
    lead_ar: "نحافظ على اللي العميل يعرفه، ونغير اللي مبقاش بيكسب ثقته.",
    signs_en: [
      "The look feels dated or inconsistent",
      "Packaging disappears beside competitors",
      "The message no longer matches the offer",
    ],
    signs_ar: [
      "الشكل قديم أو غير ثابت",
      "العبوة بتضيع جنب المنافسين",
      "الرسالة مبقتش مناسبة للعرض",
    ],
    connect_en: [
      "Brand and customer audit",
      "Positioning before design",
      "Identity, packaging and rollout rules",
    ],
    connect_ar: ["تدقيق العلامة والعميل", "تموضع قبل التصميم", "هوية وعبوات وقواعد تطبيق"],
  },
] as const;

export function HomeSituations({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const [active, setActive] = useState(0);
  const item = SITUATIONS[active]!;
  const Arrow = ar ? ArrowUpLeft : ArrowUpRight;
  return (
    <section className="container-site py-6 sm:py-9" aria-labelledby="home-situations-title">
      <Reveal>
        <p className="eyebrow">{ar ? "04 — من أين نبدأ؟" : "04 — Where do we start?"}</p>
        <div className="mt-3 grid gap-4 lg:grid-cols-[1fr_0.7fr] lg:items-end">
          <h2
            id="home-situations-title"
            className="max-w-3xl font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-tight rtl:leading-[1.35]"
          >
            {ar
              ? "العميل لا يطلب خدمة. يطلب تغييرًا في النتيجة."
              : "Clients do not ask for a service. They ask for a change in results."}
          </h2>
          <p className="text-base leading-8 text-muted-foreground">
            {ar
              ? "اختار أقرب وضع لنشاطك. نربط حوله الخدمات اللازمة فقط، من غير باقة جاهزة أو شغل زائد."
              : "Choose the situation closest to yours. We connect only the services it needs, without a fixed package or extra work."}
          </p>
        </div>
      </Reveal>
      <div
        className="mt-6 flex gap-2 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:overflow-visible"
        role="group"
        aria-label={ar ? "أوضاع العملاء" : "Client situations"}
      >
        {SITUATIONS.map((situation, index) => (
          <button
            key={situation.id}
            type="button"
            aria-pressed={index === active}
            onClick={() => setActive(index)}
            className={`min-h-12 shrink-0 rounded-full px-4 py-2 text-sm font-bold lg:px-3 ${index === active ? "btn-chip-active" : "btn-chip"}`}
          >
            {ar ? situation.title_ar : situation.title_en}
          </button>
        ))}
      </div>
      <Reveal className="evidence-board relative mt-3 overflow-hidden rounded-3xl border border-border p-5 sm:p-8 lg:p-10">
        <span aria-hidden className="evidence-pin start-6 top-6" />
        <span aria-hidden className="evidence-stamp end-5 top-5">
          {ar ? "ملف مفتوح" : "Open file"}
        </span>
        <div
          key={item.id}
          className="relative z-10 grid gap-7 lg:grid-cols-[0.9fr_1fr_1fr] lg:gap-10"
        >
          <div>
            <p className="ps-8 text-xs font-bold text-primary">
              {ar
                ? `الحالة ${String(active + 1).padStart(2, "0")}`
                : `Case ${String(active + 1).padStart(2, "0")}`}
            </p>
            <h3 className="mt-3 font-display text-3xl font-bold leading-tight rtl:leading-[1.35]">
              {ar ? item.title_ar : item.title_en}
            </h3>
            <p className="mt-3 text-base leading-8 text-muted-foreground">
              {ar ? item.lead_ar : item.lead_en}
            </p>
            <Link
              to="/$lang/contact"
              params={{ lang }}
              search={{ intent: "diagnostic" }}
              className="btn-primary mt-6 inline-flex min-h-12 items-center gap-2 rounded-full px-5 font-semibold"
            >
              {ar ? "ابدأ من هذا الوضع" : "Start from this situation"}
              <Arrow className="size-4" />
            </Link>
          </div>
          {[
            {
              title: ar ? "علامات بنشوفها" : "What we may find",
              rows: ar ? item.signs_ar : item.signs_en,
            },
            {
              title: ar ? "اللي ممكن نربطه" : "What we may connect",
              rows: ar ? item.connect_ar : item.connect_en,
            },
          ].map((group) => (
            <div key={group.title}>
              <h4 className="font-display text-lg font-bold">{group.title}</h4>
              <ul className="mt-4 space-y-3">
                {group.rows.map((row) => (
                  <li key={row} className="flex gap-2 text-sm leading-7 text-muted-foreground">
                    <Check className="mt-1 size-4 shrink-0 text-primary" />
                    {row}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

const FAQS = [
  {
    q_en: "Can we start with one service only?",
    q_ar: "ينفع نبدأ بخدمة واحدة بس؟",
    a_en: "Yes. Many projects start with research, an identity, a profile or a website. If another issue must be solved first, we say so before the scope is agreed.",
    a_ar: "أيوه. مشاريع كتير بتبدأ بدراسة أو هوية أو بروفايل أو موقع. ولو فيه مشكلة لازم تتحل الأول، بنقولها قبل اعتماد النطاق.",
  },
  {
    q_en: "Does every project begin with research?",
    q_ar: "هل كل مشروع لازم يبدأ ببحث؟",
    a_en: "No. If you already have reliable evidence, we review and build on it. Research is recommended only when the decision needs it.",
    a_ar: "لا. لو عندك دليل موثوق، بنراجعه ونبني عليه. البحث بنقترحه بس لما القرار يحتاجه.",
  },
  {
    q_en: "How is the scope agreed?",
    q_ar: "إزاي بنتفق على نطاق الشغل؟",
    a_en: "We discuss the need, review what exists, then send a written scope with deliverables, steps and review points for approval before work starts.",
    a_ar: "بنتكلم عن الاحتياج ونراجع الموجود، وبعدين نبعت نطاقًا مكتوبًا بالمخرجات والخطوات ونقاط المراجعة للاعتماد قبل بدء الشغل.",
  },
  {
    q_en: "Is there a minimum monthly commitment?",
    q_ar: "هل فيه حد أدنى للالتزام الشهري؟",
    a_en: "It depends on the scope. A defined project has a clear start and finish; an ongoing team works monthly with periodic reviews. The duration, renewal and ending terms are fixed in the written proposal before work starts — nothing is committed before you approve that scope.",
    a_ar: "حسب نطاق الشغل. المشروع المحدد له بداية ونهاية واضحتان، والفريق المستمر بيشتغل بنظام شهري ومراجعات دورية. المدة والتجديد وشروط الإنهاء بتتثبت في العرض المكتوب قبل بدء الشغل، ومفيش أي التزام قبل ما تعتمد النطاق ده.",
  },
  {
    q_en: "How does payment work?",
    q_ar: "الدفع بيتم إزاي؟",
    a_en: "The final proposal is issued in writing in your market currency, with any taxes or fees stated before work starts, and the payment schedule and method are agreed in that proposal. Ad spend is separate from our fee, and your ad accounts, pages and website stay in your name.",
    a_ar: "العرض النهائي بيصدر كتابةً بعملة سوقك، مع توضيح أي ضرائب أو رسوم قبل بدء الشغل، وجدول الدفع وطريقته بيتفق عليهم في العرض نفسه. ميزانية الإعلانات منفصلة عن أتعابنا، وحسابات الإعلانات والصفحات والموقع بتفضل باسمك.",
  },
  {
    q_en: "How many revisions are included?",
    q_ar: "كام تعديل مشمول في الشغل؟",
    a_en: "The number of revision rounds and the review points are written into the scope before we start, sized to the work — we do not quote a number here that the proposal might not match. Anything beyond the agreed scope is discussed and approved before it is done.",
    a_ar: "عدد جولات التعديل ونقاط المراجعة بيتكتبوا في النطاق قبل ما نبدأ، على قد حجم الشغل — مش هنقول رقم هنا والعرض يقول غيره. وأي شغل بره النطاق المتفق عليه بيتناقش ويتعتمد قبل تنفيذه.",
  },
  {
    q_en: "Which markets and languages do you cover?",
    q_ar: "بتشتغلوا في أي أسواق ولغات؟",
    a_en: "Trio Vibe works for brands in Egypt, Saudi Arabia and the UAE, in Arabic and English, with copy adapted to each market rather than translated word for word.",
    a_ar: "Trio Vibe بتشتغل لعلامات في مصر والسعودية والإمارات، بالعربي والإنجليزي، وبصياغة مناسبة لكل سوق مش ترجمة حرفية.",
  },
] as const;

export function HomeGuidance({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const [open, setOpen] = useState(0);
  // Phones show the first three questions; the rest fold behind one
  // toggle so the home page is shorter. Nothing is removed: every
  // question stays in the DOM and one tap away, and desktop always
  // shows the full list.
  const [showAllFaq, setShowAllFaq] = useState(false);
  return (
    <section className="container-site py-6 sm:py-9" aria-labelledby="home-guidance-title">
      <Reveal>
        <p className="eyebrow">{ar ? "09 — طريقة التعاون" : "09 — How we engage"}</p>
        <h2
          id="home-guidance-title"
          className="mt-3 max-w-3xl font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-tight rtl:leading-[1.35]"
        >
          {ar
            ? "مشروع محدد، أو فريق تسويق مستمر."
            : "A defined project, or an ongoing marketing team."}
        </h2>
      </Reveal>
      {/* One merged engagement row instead of two large cards plus a
          principles strip: the same two real ways of working, said once.
          The generic principles (original thinking / resourceful /
          responsible) repeated the About story and are gone. */}
      <Reveal className="mt-5 grid rounded-3xl border border-border bg-card/70 sm:grid-cols-2">
        {[
          {
            title: ar ? "مشروع" : "Project",
            body: ar
              ? "نطاق له بداية ونهاية واضحتان: دراسة، هوية، بروفايل، موقع، متجر أو تطبيق."
              : "A clear start and finish: research, identity, profile, website, store or app.",
          },
          {
            title: ar ? "فريق مستمر" : "Ongoing team",
            body: ar
              ? "تخطيط ومحتوى وسوشيال ميديا وإعلانات وتقارير، بمراجعة دورية وإيقاع متفق عليه."
              : "Planning, content, social media, ads and reporting, reviewed on an agreed rhythm.",
          },
        ].map((card, index) => (
          <div
            key={card.title}
            className={`p-5 sm:p-6 ${index === 0 ? "border-b border-border sm:border-b-0 sm:border-e" : ""}`}
          >
            <h3 className="flex items-center gap-2 font-display text-xl font-bold">
              <SearchCheck aria-hidden className="size-5 text-primary" />
              {card.title}
            </h3>
            <p className="mt-1.5 leading-7 text-muted-foreground">{card.body}</p>
          </div>
        ))}
      </Reveal>
      <div className="mt-7 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
        <div>
          <p className="eyebrow">{ar ? "أسئلة قبل البدء" : "Questions before we start"}</p>
          <h3 className="mt-3 font-display text-3xl font-bold leading-tight rtl:leading-[1.35]">
            {ar ? "إجابات واضحة قبل أي التزام." : "Clear answers before any commitment."}
          </h3>
        </div>
        <div>
          <div className="divide-y divide-border border-y border-border">
            {FAQS.map((faq, index) => {
              const expanded = open === index;
              return (
                <div
                  key={faq.q_en}
                  className={!showAllFaq && index >= 3 ? "hidden lg:block" : undefined}
                >
                  <button
                    type="button"
                    id={`home-faq-${index}-button`}
                    aria-expanded={expanded}
                    aria-controls={`home-faq-${index}-panel`}
                    onClick={() => setOpen(expanded ? -1 : index)}
                    className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-start font-display text-lg font-bold"
                  >
                    {ar ? faq.q_ar : faq.q_en}
                    <ChevronDown
                      aria-hidden
                      className={`size-5 shrink-0 text-primary transition-transform duration-200 motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`}
                    />
                  </button>
                  {expanded ? (
                    <p
                      id={`home-faq-${index}-panel`}
                      role="region"
                      aria-labelledby={`home-faq-${index}-button`}
                      className="pb-5 leading-8 text-muted-foreground"
                    >
                      {ar ? faq.a_ar : faq.a_en}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
          <button
            type="button"
            aria-expanded={showAllFaq}
            onClick={() => setShowAllFaq((v) => !v)}
            className="btn-secondary mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 font-bold lg:hidden"
          >
            {showAllFaq
              ? ar
                ? "عرض أسئلة أقل"
                : "Show fewer questions"
              : ar
                ? `عرض كل الأسئلة (${FAQS.length})`
                : `Show all questions (${FAQS.length})`}
            <ChevronDown
              aria-hidden
              className={`size-5 shrink-0 text-primary transition-transform motion-reduce:transition-none ${showAllFaq ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>
    </section>
  );
}
