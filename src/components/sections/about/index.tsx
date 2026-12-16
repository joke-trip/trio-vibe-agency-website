import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { MafiaIcon, MafiaSeal, type MafiaIconName } from "@/components/ui/mafia-icons";
import type { Lang } from "@/lib/content.types";
import { BrandCharacter } from "@/components/ui/brand-character";
import { detectiveRoles } from "@/lib/detective-system";
import { DetectiveRoleCard } from "@/components/ui/detective-role";
import { Counter } from "@/components/ui/counter";
import { Cta } from "@/components/ui/cta";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { RouteLink as Link } from "@/components/ui/internal-link";

const copy = {
  ar: {
    eyebrow: "مقرّ الدون · من نحن",
    title: "كل براند يستاهل مكان على الطاولة.",
    intro:
      "منتج كويس ومحدش شايفه، أو إعلان بيصرف ومحدش بيكمل، أو هوية فاخرة الشكل وصامتة المعنى. هنا يدخل الدون بالبالطو الأسود، وتبدأ إعادة ترتيب موازين السوق.",
    storyTitle: "قصتنا",
    story: [
      "Trio Vibe اتولدت على قانون الدون، وله ثلاث قواعد لا تُكسر: الكلمة عهد، والحضور نفوذ، والرقم حكم. نسمع الأول كما يسمع العرّاب، نفهم العميل والسوق والمنافس، وبعدين نرسم طريق السيطرة.",
      "هوية تدخل المكان قبل صاحبها، ومحتوى يفضل عالقًا في الذاكرة كدخان السيجار، وإعلان يجيب نتيجة تتقاس. كلمتنا واحدة من أول صفقة لآخر رقم في دفتر النفوذ.",
      "وعشان كده شعارنا العملي ثابت لا يتغيّر: أنت تتخيل، وإحنا نصنع. أنت تتخيل المكانة، وإحنا نبني النفوذ اللي يوصّلك ليها.",
    ],
    detectiveTag: "الكلمة عهد",
    evidenceEyebrow: "كلمة الدون",
    evidenceTitle: "ثلاث مشاكل تخنق النفوذ. اضغط، وشوف حكم الدون.",
    evidenceHint: "مشاكل بنشوفها كثير، ولكل واحدة حركة أولى محسوبة لا تقبل الارتجال.",
    cases: [
      {
        title: "منتج كويس، ومحدش شايفه",
        clue: "المنتج بريء غالبًا؛ الجريمة في الوصول والرسالة.",
        action: "نحدد العميل اللي يستاهل، ونبني هوية ومحتوى يوصلوا له كأنهم دعوة خاصة لا إعلان عام.",
      },
      {
        title: "إعلان بيصرف، ومحدش بيكمل",
        clue: "العيون عليك، لكن العرض متردد والخطوة التالية ضبابية، فالصفقة تموت قبل ما تتولد.",
        action: "نراجع الاستهداف والعرض وصفحة الوصول، ونختبر نسخة أحدّ قبل ما نزود الصرف بجنيه.",
      },
      {
        title: "هوية حلوة، ومش بتقول حاجة",
        clue: "البدلة مفصلة، لكن مفيش هيبة؛ العميل مش فاهم ليه يختارك أنت بالذات.",
        action: "نختم الشكل برسالة واحدة لا تُنسى، ونفرضها بثبات على المحتوى والإعلانات والموقع.",
      },
    ],
    howEyebrow: "كيف نشتغل",
    howTitle: "نسمع. نحسم. نسيطر.",
    steps: [
      { title: "نسمع كالعرّاب", body: "نفهم العميل والسوق والمنافس، ونراجع ما عندك بصمت قبل ما نقترح أي حركة." },
      { title: "نرسم خطة النفوذ", body: "نحوّل اللي عرفناه إلى رسالة وعرض واتجاه واضح للهوية والمحتوى، مختومًا قبل التنفيذ." },
      { title: "ننفذ بلا ضجيج", body: "الهوية والمحتوى والحملات تخرج بنظام واحد وهيبة واحدة، من غير شغل متقطع أو استعراض فارغ." },
      { title: "الرقم يحكم", body: "نتابع النتيجة في دفتر النفوذ، ونوضح ما تغيّر، ونبني الحركة التالية على أرقام لا تقبل الاستئناف." },
    ],
    teamEyebrow: "تخصصات الفريق",
    teamTitle: "رجال الدون: تخصصات تفرض الهيبة.",
    teamSub: "كل جزء في مشروعك له رجل مسؤول عنه بالاسم، من أول صفقة لحد آخر رقم يثبت أن النفوذ اتبنى فعلًا.",
    specialties: [
      { title: "استراتيجية وهوية", body: "تموضع ورسالة وهوية بصرية تدخل المكان قبل صاحبها وتتطبق بثبات الختم." },
      { title: "محتوى وسوشيال ميديا", body: "أفكار وكتابة وتصميم بحضور يليق بجمهورك ويليق بمكانتك." },
      { title: "إعلانات أداء", body: "حملات بهدف محسوم واختبار وقياس لا يرحم التخمين." },
      { title: "مواقع وتجربة استخدام", body: "صفحات سريعة وواضحة تحوّل الزيارة إلى صفقة." },
      { title: "فيديو وريلز", body: "سكريبت ومونتاج يفتح بخطاف يخطف العين ويحتفظ بالانتباه للنهاية." },
      { title: "تحليل وتقارير", body: "أرقام مفهومة تقول لك أين ذهبت ميزانيتك وما الحركة التالية في الخطة." },
    ],
    numbersEyebrow: "أرقامنا",
    numbersTitle: "أرقام تفرض الاحترام.",
    stats: [
      { value: 4, prefix: "+", suffix: "", digits: 2, label: "سنة خبرة" },
      { value: 121, prefix: "+", suffix: "", digits: 1, label: "حملة نفّذناها" },
      { value: 95, prefix: "+", suffix: "", digits: 1, label: "عميل عملنا معه" },
      { value: 120, prefix: "+$", suffix: "K", digits: 1, label: "إنفاق إعلاني" },
    ],
    marketsEyebrow: "الأسواق",
    marketsTitle: "نفوذنا يمتد في مصر والسعودية والإمارات.",
    markets: [
      { slug: "egypt", name: "مصر", body: "هوية ومحتوى وحملات لعلامات تبيع داخل مصر." },
      { slug: "saudi-arabia", name: "السعودية", body: "رسائل ومحتوى يناسب السوق السعودي وجمهوره." },
      { slug: "uae", name: "الإمارات", body: "هوية وحملات لعلامات تعمل في الإمارات والخليج." },
    ],
    ctaEyebrow: "مكانك بين الكبار",
    ctaTitle: "قول لنا علامتك واقفة فين، وخلّينا نوصّلها لمكانها بين الكبار.",
    ctaBody: "رد خلال يوم عمل واحد، ومن غير أي التزام. الكلمة عندنا عهد، حتى قبل الصفقة.",
    start: "ابدأ مشروعك",
    work: "شوف أعمالنا",
    teaserEyebrow: "08 — من نحن",
    teaserTitle: "كل براند يستاهل مكانًا يفرض الاحترام.",
    teaserBody: "نسمع كالعرّاب، ونرسم خطة النفوذ، ونحوّل الهوية والمحتوى والإعلان إلى حضور واحد مهيب ونتيجة تتقاس.",
    teaserCta: "تعرّف علينا",
  },
  en: {
    eyebrow: "The Don's House · About us",
    title: "Every brand has a case.",
    intro:
      "A good product nobody sees, ads that spend without converting, or an identity dressed in luxury and silent on meaning. That is when the Don walks in, overcoat on, and the balance of the market starts to shift.",
    storyTitle: "Our story",
    story: [
      "Trio Vibe was built on the Don's code, and it has three unbreakable rules: our word is a pact, presence is influence, and the number is the verdict. We listen first, the way a godfather listens, understand the customer, the market and the competitor, then draw the road to command.",
      "An identity that enters the room before its owner, content that lingers in memory like cigar smoke, and advertising that produces a result you can measure. Our word is one, from the first deal to the last number in the ledger of influence.",
      "Our working promise is fixed: you imagine, we create. You imagine the standing; we build the influence that earns it.",
    ],
    detectiveTag: "Our word is a pact",
    evidenceEyebrow: "The Don's word",
    evidenceTitle: "Three problems strangling your influence. Open one. Hear the verdict.",
    evidenceHint: "Problems we see often, each with a first move that is calculated, never improvised.",
    cases: [
      {
        title: "A good product nobody sees",
        clue: "The product is usually innocent. The crime is in the reach and the message.",
        action: "We name the customer worth winning, then build identity and content that reach them like a private invitation, not a public announcement.",
      },
      {
        title: "Ads spend, nobody completes",
        clue: "Eyes are on you, but the offer hesitates and the next step is fog, so the deal dies before it is born.",
        action: "We review targeting, offer and landing page, then test a sharper version before another pound of spend moves.",
      },
      {
        title: "A polished identity that says little",
        clue: "The suit is tailored, but there is no presence. Customers cannot tell why they should choose you.",
        action: "We seal the look with one unforgettable message and impose it consistently across content, ads and your website.",
      },
    ],
    howEyebrow: "How we work",
    howTitle: "Listen. Decide. Command.",
    steps: [
      { title: "Listen like the godfather", body: "We understand your customer, market and competitors, and review what you already have in silence before proposing a move." },
      { title: "Draw the plan of influence", body: "We turn what we learn into a clear message, offer and direction for identity and content, sealed before execution." },
      { title: "Execute without noise", body: "Identity, content and campaigns leave as one system with one presence, never disconnected pieces or empty show." },
      { title: "The number judges", body: "We track the result in the ledger of influence, explain what changed, and base the next move on numbers that accept no appeal." },
    ],
    teamEyebrow: "Team specialties",
    teamTitle: "The Don's men: specialties that command presence.",
    teamSub: "Every part of your project has a man answerable for it by name, from the first deal to the final number proving the influence was built.",
    specialties: [
      { title: "Strategy & identity", body: "Positioning, message and a visual identity that enters the room first and applies with the consistency of a seal." },
      { title: "Content & social media", body: "Ideas, writing and design with a presence worthy of your audience and your standing." },
      { title: "Performance advertising", body: "Campaigns with a settled objective, structured testing and measurement that shows guessing no mercy." },
      { title: "Websites & UX", body: "Fast, clear pages that turn visits into deals." },
      { title: "Video & reels", body: "Scripts and editing that open with a hook that seizes the eye and holds attention to the end." },
      { title: "Analysis & reporting", body: "Readable numbers that show where your budget went and what the next move in the plan is." },
    ],
    numbersEyebrow: "Our numbers",
    numbersTitle: "Numbers that command respect.",
    stats: [
      { value: 4, prefix: "+", suffix: "", digits: 2, label: "Years of experience" },
      { value: 121, prefix: "+", suffix: "", digits: 1, label: "Campaigns we've run" },
      { value: 95, prefix: "+", suffix: "", digits: 1, label: "Clients served" },
      { value: 120, prefix: "+$", suffix: "K", digits: 1, label: "Ad spend" },
    ],
    marketsEyebrow: "Markets",
    marketsTitle: "Our influence runs through Egypt, Saudi Arabia and the UAE.",
    markets: [
      { slug: "egypt", name: "Egypt", body: "Identity, content and campaigns for brands selling in Egypt." },
      { slug: "saudi-arabia", name: "Saudi Arabia", body: "Messages and content shaped for the Saudi market and its audience." },
      { slug: "uae", name: "UAE", body: "Identity and campaigns for brands operating in the UAE and the Gulf." },
    ],
    ctaEyebrow: "Your place among the powerful",
    ctaTitle: "Tell us where your brand stands. We will take it to its place among the powerful.",
    ctaBody: "A reply within one business day, with no commitment. Our word is a pact, even before the deal.",
    start: "Start a project",
    work: "View our work",
    teaserEyebrow: "08 — About us",
    teaserTitle: "Every brand deserves a place that commands respect.",
    teaserBody: "We listen like the godfather, draw the plan of influence, and turn identity, content and advertising into one commanding presence with a measurable result.",
    teaserCta: "Meet Trio Vibe",
  },
} as const;

const stepIcons: MafiaIconName[] = ["family-table", "skeleton-key", "overcoat", "ledger"];

function RedThread() {
  const reduced = useReducedMotion();
  return (
    <svg aria-hidden viewBox="0 0 100 4" preserveAspectRatio="none" className="h-3 w-full text-red-500/80">
      <motion.path
        d="M0 2 L100 2"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeDasharray="3 2"
        fill="none"
        initial={reduced ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 1.35, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  );
}

function SectionHeading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <Reveal>
      <div className="mb-7 md:mb-10">
        <div className="mb-3 flex items-center gap-4">
          <span aria-hidden className="eyebrow-line h-px w-10 shrink-0 bg-primary" />
          <p className="eyebrow">{eyebrow}</p>
        </div>
        <h2 className="max-w-4xl font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-[1.3] rtl:leading-[1.5]">{title}</h2>
        {sub ? <p className="mt-3 max-w-2xl text-base leading-[1.85] text-muted-foreground sm:text-lg">{sub}</p> : null}
      </div>
    </Reveal>
  );
}

export function AboutPage({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const reduced = useReducedMotion();
  const [activeCase, setActiveCase] = useState(0);
  const current = t.cases[activeCase] ?? t.cases[0];

  return (
    <main className="overflow-x-clip pb-10 page-top">
      <section className="container-site relative">
        <div aria-hidden className="hero-glow" />
        <div className="relative grid items-center gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow">{t.eyebrow}</p>
            <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.1rem,4.6vw,3.4rem)] font-bold leading-[1.18] rtl:leading-[1.4]">{t.title}</h1>
            <p className="mt-4 max-w-2xl text-base leading-[1.8] text-muted-foreground sm:text-lg sm:leading-[1.8]">{t.intro}</p>
            <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap">
              <Cta href={`/${lang}/contact`} className="w-full sm:w-auto">{t.start}</Cta>
              <Cta href={`/${lang}/work`} secondary className="w-full sm:w-auto">{t.work}</Cta>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="relative mx-auto w-full max-w-xl">
            <div className="spotlight relative overflow-hidden rounded-[2rem] border border-primary/25 bg-card/70 p-4 shadow-[0_32px_90px_-42px_rgba(0,0,0,0.95)] backdrop-blur sm:p-8">
              <span aria-hidden className="absolute end-5 top-5 size-3 rounded-full bg-red-500 shadow-[0_0_18px_rgba(239,68,68,0.95)]" />
              <BrandCharacter
                src="https://media.triovibe.agency/site/v2/brand/detective-mobile.webp"
                tag={t.detectiveTag}
                eager
                className="mx-auto w-[min(52vw,200px)] sm:w-[220px] lg:w-[240px]" imgClassName="mx-auto max-h-[430px] w-auto sm:max-h-[520px]"
              />
              <RedThread />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold">
                <span className="inline-flex items-center gap-2 text-primary"><MafiaIcon name="signet-ring" size={20} />{t.storyTitle}</span>
                <span dir="ltr" className="text-muted-foreground">TRIO VIBE</span>
              </div>
            </div>
            <BrandCharacter src="https://media.triovibe.agency/site/v2/brand/fingerprint-evidence.webp" className="pointer-events-none absolute -top-5 start-5 z-10 hidden w-16 opacity-95 sm:block lg:w-20" />
          </Reveal>
        </div>
      </section>

      <section className="container-site mt-7 sm:mt-10">
        <div className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
          <SectionHeading eyebrow={lang === "ar" ? "مقرّ الدون" : "The Don's House"} title={t.storyTitle} />
          <Stagger className="grid gap-5">
            {t.story.map((paragraph, index) => (
              <StaggerItem key={paragraph} className="mafia-card spotlight relative overflow-hidden p-5 sm:p-8">
                <span aria-hidden className="absolute end-5 top-5 size-2.5 rounded-full bg-primary shadow-[0_0_14px_oklch(72.3%_.181_48.5/.9)]" />
                <span dir="ltr" className="font-display text-sm font-bold text-primary">0{index + 1}</span>
                <p className={`mt-4 leading-[1.85] text-muted-foreground ${index === 2 ? "font-display text-2xl font-bold leading-[1.85] text-foreground" : "text-base sm:text-lg"}`}>{paragraph}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="container-site mt-7 sm:mt-10">
        <SectionHeading eyebrow={t.evidenceEyebrow} title={t.evidenceTitle} sub={t.evidenceHint} />
        <div className="relative">
          <RedThread />
          <div className="mt-5 grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="grid gap-3" role="tablist" aria-label={t.evidenceEyebrow}>
              {t.cases.map((item, index) => {
                const active = activeCase === index;
                return (
                  <button
                    key={item.title}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCase(index)}
                    onPointerEnter={(event) => { if (event.pointerType === "mouse") setActiveCase(index); }}
                    className={`group relative min-h-20 overflow-hidden rounded-3xl border p-5 text-start transition-[border-color,background-color,transform] duration-300 motion-reduce:transition-none sm:p-6 ${active ? "border-primary/70 bg-card shadow-[0_24px_60px_-34px_rgba(0,0,0,0.95)]" : "border-border bg-card/45 hover:border-primary/40"}`}
                  >
                    <span aria-hidden className={`absolute end-5 top-5 size-2.5 rounded-full transition-colors ${active ? "bg-red-500 shadow-[0_0_14px_rgba(239,68,68,0.95)]" : "bg-muted-foreground/40"}`} />
                    <span dir={lang === "ar" ? "rtl" : "ltr"} className="font-display text-xs font-bold text-primary">{lang === "ar" ? `دفتر النفوذ 0${index + 1}` : `LEDGER OF INFLUENCE 0${index + 1}`}</span>
                    <span className="mt-2 block pe-8 font-display text-xl font-bold leading-8 sm:text-2xl">{item.title}</span>
                  </button>
                );
              })}
            </div>
            <div className="spotlight relative min-h-64 overflow-hidden rounded-[2rem] border border-primary/30 bg-card p-5 sm:p-9">
              <div aria-hidden className="hero-glow" />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.title}
                  initial={reduced ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  {...(reduced ? {} : { exit: { opacity: 0, y: -12 } })}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10 pb-16 sm:pb-20"
                >
                  <MafiaIcon name="cigar" size={32} className="text-primary" />
                  <h3 className="mt-6 font-display text-3xl font-bold leading-[1.85]">{current.title}</h3>
                  <p className="mt-5 text-base leading-[1.85] text-muted-foreground sm:text-lg">{current.clue}</p>
                  <div className="mt-7 border-t border-dashed border-primary/40 pt-6">
                    <p className="eyebrow">{lang === "ar" ? "خطوتنا" : "Our move"}</p>
                    <p className="mt-3 text-lg font-semibold leading-[1.85] text-foreground">{current.action}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
              <BrandCharacter src="https://media.triovibe.agency/site/v2/brand/bullet-target.webp" className="pointer-events-none absolute -bottom-6 end-2 w-20 opacity-55 sm:w-24" />
            </div>
          </div>
        </div>
      </section>

      <section className="container-site mt-7 sm:mt-10">
        <SectionHeading eyebrow={t.howEyebrow} title={t.howTitle} />
        <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {t.steps.map((step, index) => {
            const iconName = stepIcons[index] ?? "wax-seal";
            return (
              <StaggerItem key={step.title} className="mafia-card spotlight group relative overflow-hidden p-5 transition-colors hover:border-primary/50 sm:p-7">
                <span aria-hidden className="absolute end-5 top-5 size-2.5 rounded-full bg-primary shadow-[0_0_14px_oklch(72.3%_.181_48.5/.9)]" />
                <div className="flex items-center justify-between gap-4">
                  <span className="grid size-12 place-items-center rounded-2xl border border-primary/35 bg-primary/10 text-primary transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none">
                    <MafiaIcon name={iconName} size={24} />
                  </span>
                  <span dir="ltr" className="font-display text-3xl font-bold text-primary/80">0{index + 1}</span>
                </div>
                <h3 className="mt-7 font-display text-2xl font-bold">{step.title}</h3>
                <p className="mt-3 leading-[1.85] text-muted-foreground">{step.body}</p>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      <section className="container-site mt-7 sm:mt-10">
        <SectionHeading eyebrow={t.teamEyebrow} title={t.teamTitle} sub={t.teamSub} />
        <div className="about-specialties grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {detectiveRoles.map((role) => (
            <DetectiveRoleCard key={role.id} role={role} lang={lang} compact />
          ))}
        </div>
      </section>

      <section className="container-site mt-7 sm:mt-10">
        <SectionHeading eyebrow={t.numbersEyebrow} title={t.numbersTitle} />
        <Stagger className="grid grid-cols-2 border-y border-border lg:grid-cols-4">
          {t.stats.map((stat, index) => (
            <StaggerItem
              key={stat.label}
              className={`spotlight border-border p-5 sm:p-7 lg:p-8 ${index % 2 === 0 ? "border-e" : ""} ${index < 2 ? "border-b lg:border-b-0" : ""} ${index < 3 ? "lg:border-e" : "lg:border-e-0"}`}
            >
              <p className="stat-value font-display font-bold text-primary">
                <Counter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} minIntegerDigits={stat.digits} delay={index * 0.09} lang={lang} />
              </p>
              <p className="mt-3 text-sm font-semibold leading-6">{stat.label}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-site mt-7 sm:mt-10">
        <SectionHeading eyebrow={t.marketsEyebrow} title={t.marketsTitle} />
        <Stagger className="grid gap-4 md:grid-cols-3">
          {t.markets.map((market) => (
            <StaggerItem key={market.slug}>
              <Link to="/$lang/markets/$market" params={{ lang, market: market.slug }} className="mafia-card spotlight group relative block min-h-36 overflow-hidden p-5 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-primary/60 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7">
                <span aria-hidden className="absolute end-5 top-5 size-2.5 rounded-full bg-primary shadow-[0_0_14px_oklch(72.3%_.181_48.5/.9)]" />
                <MafiaSeal name="family-table" size={22} />
                <h3 className="mt-8 font-display text-3xl font-bold">{market.name}</h3>
                <p className="mt-3 max-w-sm leading-[1.85] text-muted-foreground">{market.body}</p>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-site mt-7 sm:mt-10">
        <Reveal className="relative overflow-hidden rounded-[2rem] border border-primary/30 bg-card px-5 py-7 text-center sm:px-28 sm:py-12 lg:px-36">
          <div aria-hidden className="hero-glow" />
          <BrandCharacter src="https://media.triovibe.agency/site/v2/brand/chess-queen.webp" className="pointer-events-none absolute bottom-4 start-4 z-0 hidden w-16 opacity-90 md:block lg:w-20" />
          <BrandCharacter src="https://media.triovibe.agency/site/v2/brand/briefcase-growth.webp" className="pointer-events-none absolute end-4 top-4 z-0 hidden w-20 opacity-90 md:block lg:w-24" />
          <p className="eyebrow relative z-10">{t.ctaEyebrow}</p>
          <h2 className="relative z-10 mx-auto mt-4 max-w-3xl font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-[1.35] rtl:leading-[1.55]">{t.ctaTitle}</h2>
          <p className="relative z-10 mx-auto mt-5 max-w-2xl leading-[1.85] text-muted-foreground">{t.ctaBody}</p>
          <div className="relative z-10 mt-8 grid gap-3 sm:flex sm:flex-wrap sm:justify-center">
            <Cta href={`/${lang}/contact`} className="w-full sm:w-auto">{t.start}</Cta>
            <Cta href={`/${lang}/work`} secondary className="w-full sm:w-auto">{t.work}</Cta>
          </div>
        </Reveal>
      </section>
    </main>
  );
}

export function AboutTeaser({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <section id="about" className="container-site py-4 sm:py-12 lg:py-16">
      <Reveal className="spotlight relative overflow-hidden rounded-[2rem] border border-primary/25 bg-card/70 p-5 sm:p-10 lg:p-12">
        <div aria-hidden className="hero-glow" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="eyebrow">{t.teaserEyebrow}</p>
            <h2 className="mt-4 max-w-3xl font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-[1.3] rtl:leading-[1.5]">{t.teaserTitle}</h2>
            <p className="mt-5 max-w-2xl text-base leading-[1.85] text-muted-foreground sm:text-lg">{t.teaserBody}</p>
            <div className="mt-7 flex flex-wrap gap-2">
              {(lang === "ar" ? ["هوية", "محتوى", "إعلان", "قياس"] : ["Identity", "Content", "Advertising", "Measurement"]).map((item) => (
                <span key={item} className="rounded-full border border-primary/30 bg-black/35 px-4 py-2 text-sm font-semibold text-primary">{item}</span>
              ))}
            </div>
            <div className="mt-8">
              <Cta href={`/${lang}/about`}>{t.teaserCta}</Cta>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-sm">
            <BrandCharacter src="https://media.triovibe.agency/site/v2/brand/detective-casefile.webp" tag={t.detectiveTag} className="mx-auto w-[min(62vw,260px)]" />
            <BrandCharacter src="https://media.triovibe.agency/site/v2/brand/evidence-board.webp" className="pointer-events-none absolute -bottom-2 end-0 w-20 opacity-90 sm:w-24" />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
