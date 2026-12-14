import { useState } from "react";
import { ArrowUpLeft, ArrowUpRight, Check, ChevronDown, SearchCheck } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { Reveal } from "@/components/ui/reveal";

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
    signs_en: ["The position is still unclear", "Demand is not proven yet", "Price and audience need evidence"],
    signs_ar: ["مكانك في السوق لسه مش واضح", "الطلب مش مثبت لحد دلوقتي", "السعر والجمهور محتاجين دليل"],
    connect_en: ["Market and customer research", "Positioning and naming", "Identity, pricing and launch plan"],
    connect_ar: ["دراسة السوق والعميل", "التموضع واختيار الاسم", "الهوية والتسعير وخطة الإطلاق"],
  },
  {
    id: "growth",
    title_en: "Growing what already sells",
    title_ar: "نمو نشاط بيبيع بالفعل",
    lead_en: "Find what is working, fix the leak, then scale with evidence.",
    lead_ar: "نعرف إيه اللي شغال، نصلح التسريب، وبعدين نكبر بدليل.",
    signs_en: ["Activity is high, results are uneven", "Ads bring views more than buyers", "Follow-up loses interested people"],
    signs_ar: ["نشاط كتير ونتيجة مش ثابتة", "الإعلان بيجيب مشاهدات أكتر من مشترين", "المتابعة بتضيع ناس مهتمة"],
    connect_en: ["Marketing and experience audit", "Content and campaign system", "Analytics, retention and conversion fixes"],
    connect_ar: ["تدقيق التسويق وتجربة العميل", "نظام محتوى وحملات", "قياس واحتفاظ وإصلاح التحويل"],
  },
  {
    id: "market",
    title_en: "Entering a new market",
    title_ar: "دخول سوق جديد",
    lead_en: "What worked at home may need a different promise, price or channel.",
    lead_ar: "اللي نجح في سوقك ممكن يحتاج وعدًا أو سعرًا أو قناة مختلفة.",
    signs_en: ["Competitors and habits are unfamiliar", "The offer needs local proof", "Entry cost is hard to judge"],
    signs_ar: ["المنافسون وعادات الشراء مش مألوفة", "العرض محتاج دليل يناسب السوق", "تكلفة الدخول صعب تقديرها"],
    connect_en: ["Market and competitor research", "Entry and pricing strategy", "Localised identity, content and campaigns"],
    connect_ar: ["دراسة السوق والمنافسين", "استراتيجية دخول وتسعير", "هوية ومحتوى وحملات مناسبة للسوق"],
  },
  {
    id: "b2b",
    title_en: "Selling to companies",
    title_ar: "البيع للشركات",
    lead_en: "Decision makers need a clear position and proof they can defend internally.",
    lead_ar: "صاحب القرار محتاج تموضعًا واضحًا ودليلًا يقدر يدافع عنه داخل شركته.",
    signs_en: ["The profile does not explain the value", "Enquiries are broad and unqualified", "Sales materials tell different stories"],
    signs_ar: ["البروفايل مش بيشرح القيمة بوضوح", "الطلبات عامة وغير مؤهلة", "مواد البيع بتحكي قصص مختلفة"],
    connect_en: ["Positioning and message system", "Company profile and presentations", "Website and qualified enquiry path"],
    connect_ar: ["نظام تموضع ورسائل", "بروفايل شركة وعروض تقديمية", "موقع ومسار طلبات مؤهلة"],
  },
  {
    id: "refresh",
    title_en: "Refreshing the brand",
    title_ar: "تجديد العلامة",
    lead_en: "Keep what customers recognise. Change what no longer earns trust.",
    lead_ar: "نحافظ على اللي العميل يعرفه، ونغير اللي مبقاش بيكسب ثقته.",
    signs_en: ["The look feels dated or inconsistent", "Packaging disappears beside competitors", "The message no longer matches the offer"],
    signs_ar: ["الشكل قديم أو غير ثابت", "العبوة بتضيع جنب المنافسين", "الرسالة مبقتش مناسبة للعرض"],
    connect_en: ["Brand and customer audit", "Positioning before design", "Identity, packaging and rollout rules"],
    connect_ar: ["تدقيق العلامة والعميل", "تموضع قبل التصميم", "هوية وعبوات وقواعد تطبيق"],
  },
] as const;

export function HomeSituations({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const [active, setActive] = useState(0);
  const item = SITUATIONS[active]!;
  const Arrow = ar ? ArrowUpLeft : ArrowUpRight;
  return (
    <section className="container-site py-8 sm:py-12" aria-labelledby="home-situations-title">
      <Reveal>
        <p className="eyebrow">{ar ? "04 — من أين نبدأ؟" : "04 — Where do we start?"}</p>
        <div className="mt-3 grid gap-4 lg:grid-cols-[1fr_0.7fr] lg:items-end">
          <h2 id="home-situations-title" className="max-w-3xl font-display text-[clamp(1.8rem,4.5vw,3rem)] font-bold leading-tight rtl:leading-[1.35]">
            {ar ? "العميل لا يطلب خدمة. يطلب تغييرًا في النتيجة." : "Clients do not ask for a service. They ask for a change in results."}
          </h2>
          <p className="text-base leading-8 text-muted-foreground">
            {ar ? "اختر أقرب وضع لنشاطك. نربط حوله الخدمات اللازمة فقط، من غير باقة جاهزة أو شغل زائد." : "Choose the situation closest to yours. We connect only the services it needs, without a fixed package or extra work."}
          </p>
        </div>
      </Reveal>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:overflow-visible" role="tablist" aria-label={ar ? "أوضاع العملاء" : "Client situations"}>
        {SITUATIONS.map((situation, index) => (
          <button key={situation.id} type="button" role="tab" aria-selected={index === active} onClick={() => setActive(index)}
            className={`min-h-12 shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors lg:rounded-2xl lg:px-3 ${index === active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card/60 text-muted-foreground hover:border-primary/60 hover:text-foreground"}`}>
            {ar ? situation.title_ar : situation.title_en}
          </button>
        ))}
      </div>
      <Reveal className="evidence-board relative mt-3 overflow-hidden rounded-3xl border border-border p-5 sm:p-8 lg:p-10">
        <span aria-hidden className="evidence-pin start-6 top-6" />
        <span aria-hidden className="evidence-stamp end-5 top-5">{ar ? "ملف مفتوح" : "Open file"}</span>
        <div key={item.id} className="relative z-10 grid gap-7 lg:grid-cols-[0.9fr_1fr_1fr] lg:gap-10">
          <div>
            <p className="ps-8 text-xs font-bold text-primary">{ar ? `الحالة ${String(active + 1).padStart(2, "0")}` : `Case ${String(active + 1).padStart(2, "0")}`}</p>
            <h3 className="mt-3 font-display text-3xl font-bold leading-tight rtl:leading-[1.35]">{ar ? item.title_ar : item.title_en}</h3>
            <p className="mt-3 text-base leading-8 text-muted-foreground">{ar ? item.lead_ar : item.lead_en}</p>
            <a href={`/${lang}/contact?intent=diagnostic&summary=${encodeURIComponent(ar ? `وضعنا الحالي: ${item.title_ar}` : `Our situation: ${item.title_en}`)}`} className="btn-primary mt-6 inline-flex min-h-12 items-center gap-2 rounded-full px-5 font-semibold">
              {ar ? "ابدأ من هذا الوضع" : "Start from this situation"}<Arrow className="size-4" />
            </a>
          </div>
          {[
            { title: ar ? "علامات بنشوفها" : "What we may find", rows: ar ? item.signs_ar : item.signs_en },
            { title: ar ? "اللي ممكن نربطه" : "What we may connect", rows: ar ? item.connect_ar : item.connect_en },
          ].map((group) => (
            <div key={group.title}>
              <h4 className="font-display text-lg font-bold">{group.title}</h4>
              <ul className="mt-4 space-y-3">
                {group.rows.map((row) => <li key={row} className="flex gap-2 text-sm leading-7 text-muted-foreground"><Check className="mt-1 size-4 shrink-0 text-primary" />{row}</li>)}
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
    q_en: "Can we start with one service only?", q_ar: "ينفع نبدأ بخدمة واحدة بس؟",
    a_en: "Yes. Many projects start with research, an identity, a profile or a website. If another issue must be solved first, we say so before the scope is agreed.",
    a_ar: "أيوه. مشاريع كتير بتبدأ بدراسة أو هوية أو بروفايل أو موقع. ولو فيه مشكلة لازم تتحل الأول، بنقولها قبل اعتماد النطاق.",
  },
  {
    q_en: "Does every project begin with research?", q_ar: "هل كل مشروع لازم يبدأ ببحث؟",
    a_en: "No. If you already have reliable evidence, we review and build on it. Research is recommended only when the decision needs it.",
    a_ar: "لا. لو عندك دليل موثوق، بنراجعه ونبني عليه. البحث بنقترحه بس لما القرار يحتاجه.",
  },
  {
    q_en: "How is the scope agreed?", q_ar: "إزاي بنتفق على نطاق الشغل؟",
    a_en: "We discuss the need, review what exists, then send a written scope with deliverables, steps and review points for approval before work starts.",
    a_ar: "بنتكلم عن الاحتياج ونراجع الموجود، وبعدين نبعت نطاقًا مكتوبًا بالمخرجات والخطوات ونقاط المراجعة للاعتماد قبل بدء الشغل.",
  },
  {
    q_en: "Which markets and languages do you cover?", q_ar: "بتشتغلوا في أي أسواق ولغات؟",
    a_en: "Trio Vibe works for brands in Egypt, Saudi Arabia and the UAE, in Arabic and English, with copy adapted to each market rather than translated word for word.",
    a_ar: "Trio Vibe بتشتغل لعلامات في مصر والسعودية والإمارات، بالعربي والإنجليزي، وبصياغة مناسبة لكل سوق مش ترجمة حرفية.",
  },
] as const;

export function HomeGuidance({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const [open, setOpen] = useState(0);
  const principles = ar
    ? [["تفكير أصلي", "فكرة مبنية على نشاطك وسوقك، مش منسوخة من المنافسين."], ["ذكاء عملي", "دليل وتركيز يخلي الوقت والميزانية يشتغلوا صح."], ["طموح مسؤول", "قرارات واضحة ونطاق صادق، من غير وعود مضخمة."]]
    : [["Original thinking", "Ideas shaped by your business and market, not copied from competitors."], ["Resourceful intelligence", "Evidence and focus that make time and budget work harder."], ["Responsible ambition", "Clear decisions and honest scopes, without inflated promises."]];
  return (
    <section className="container-site py-8 sm:py-12" aria-labelledby="home-guidance-title">
      <Reveal>
        <p className="eyebrow">{ar ? "09 — طريقة التعاون" : "09 — How we engage"}</p>
        <h2 id="home-guidance-title" className="mt-3 max-w-3xl font-display text-[clamp(1.8rem,4.5vw,3rem)] font-bold leading-tight rtl:leading-[1.35]">
          {ar ? "مشروع محدد، أو فريق تسويق مستمر." : "A defined project, or an ongoing marketing team."}
        </h2>
      </Reveal>
      <div className="mt-6 grid gap-3 lg:grid-cols-2">
        {[
          { title: ar ? "مشروع" : "Project", body: ar ? "نطاق له بداية ونهاية واضحتان: دراسة، هوية، بروفايل، موقع، متجر أو تطبيق." : "A clear start and finish: research, identity, profile, website, store or app." },
          { title: ar ? "فريق مستمر" : "Ongoing team", body: ar ? "تخطيط ومحتوى وسوشيال ميديا وإعلانات وتقارير، بمراجعة دورية وإيقاع متفق عليه." : "Planning, content, social media, ads and reporting, reviewed on an agreed rhythm." },
        ].map((card) => (
          <Reveal key={card.title} className="rounded-3xl border border-border bg-card/70 p-5 sm:p-7">
            <SearchCheck className="size-7 text-primary" />
            <h3 className="mt-4 font-display text-2xl font-bold">{card.title}</h3>
            <p className="mt-2 leading-8 text-muted-foreground">{card.body}</p>
          </Reveal>
        ))}
      </div>
      <div className="mt-3 grid border-y border-border md:grid-cols-3">
        {principles.map(([title, body], index) => (
          <div key={title} className="border-b border-border p-5 last:border-b-0 md:border-b-0 md:border-e md:last:border-e-0">
            <span className="bidi-num text-sm font-bold text-primary">0{index + 1}</span>
            <h3 className="mt-2 font-display text-xl font-bold">{title}</h3>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
        <div>
          <p className="eyebrow">{ar ? "أسئلة قبل البدء" : "Questions before we start"}</p>
          <h3 className="mt-3 font-display text-3xl font-bold leading-tight rtl:leading-[1.35]">{ar ? "إجابات واضحة قبل أي التزام." : "Clear answers before any commitment."}</h3>
        </div>
        <div className="divide-y divide-border border-y border-border">
          {FAQS.map((faq, index) => {
            const expanded = open === index;
            return (
              <div key={faq.q_en}>
                <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? -1 : index)} className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-start font-display text-lg font-bold">
                  {ar ? faq.q_ar : faq.q_en}<ChevronDown className={`size-5 shrink-0 text-primary transition-transform motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} />
                </button>
                {expanded ? <p className="pb-5 leading-8 text-muted-foreground">{ar ? faq.a_ar : faq.a_en}</p> : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
