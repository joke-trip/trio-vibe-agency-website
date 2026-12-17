import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { BarChart3, Fingerprint, Globe2, Link2, PenTool, Search, Sparkles } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { BrandCharacter } from "@/components/ui/brand-character";
import { detectiveRoles } from "@/lib/detective-system";
import { DetectiveRoleCard } from "@/components/ui/detective-role";
import { Counter } from "@/components/ui/counter";
import { Cta } from "@/components/ui/cta";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { RouteLink as Link } from "@/components/ui/internal-link";

export { AboutTeaser } from "./teaser";

const copy = {
  ar: {
    eyebrow: "من نحن — ملف القضية",
    title: "كل براند عنده قضية.",
    intro:
      "منتج كويس ومحدش شايفه، أو إعلان بيصرف ومحدش بيكمل، أو هوية شكلها حلو ومش بتقول حاجة. هنا تبدأ قضيتنا.",
    storyTitle: "قصتنا",
    story: [
      "Trio Vibe اتولدت من فكرة بسيطة: نشتغل زي المحقق. نجمع الأدلة الأول، نفهم العميل والسوق والمنافس، وبعدين نربط الخيوط.",
      "هوية تتفتكر، محتوى يتشاف، وإعلان يجيب نتيجة تتقاس. من أول خيط أحمر على لوحة الأدلة لحد آخر رقم في التقرير.",
      "عشان كده شعارنا العملي واضح: أنت تتخيل، وإحنا نصنع.",
    ],
    detectiveTag: "نجمع الأدلة أولًا",
    evidenceEyebrow: "لوحة الأدلة",
    evidenceTitle: "اضغط كل دليل، وشوف هنربط الخيط إزاي.",
    evidenceHint: "ثلاث مشاكل بنشوفها كثير، ولكل واحدة بداية حل واضحة.",
    cases: [
      {
        title: "منتج كويس، ومحدش شايفه",
        clue: "المشكلة غالبًا في الوصول والرسالة، لا في المنتج نفسه.",
        action: "نحدد العميل المناسب، ونبني هوية ومحتوى يوصلوا له في المكان الصحيح.",
      },
      {
        title: "إعلان بيصرف، ومحدش بيكمل",
        clue: "الاهتمام موجود، لكن العرض أو الخطوة التالية مش واضحين كفاية.",
        action: "نراجع الاستهداف والعرض وصفحة الوصول، ونختبر نسخة أوضح قبل ما نزود الصرف.",
      },
      {
        title: "هوية حلوة، ومش بتقول حاجة",
        clue: "الشكل موجود، لكن العميل مش فاهم ليه يختارك أنت بالذات.",
        action: "نربط الشكل برسالة واحدة سهلة تتفتكر، ونطبقها على المحتوى والإعلانات والموقع.",
      },
    ],
    howEyebrow: "كيف نشتغل",
    howTitle: "التحليل أولًا. ثم التنفيذ.",
    steps: [
      {
        title: "نجمع الأدلة",
        body: "نفهم العميل والسوق والمنافس، ونراجع ما عندك قبل ما نقترح أي خطوة.",
      },
      {
        title: "نربط الخيوط",
        body: "نحوّل اللي عرفناه إلى رسالة وعرض واتجاه واضح للهوية والمحتوى.",
      },
      { title: "نصنع ونطلق", body: "ننفذ الهوية والمحتوى والحملات بنظام واحد، من غير شغل متقطع." },
      {
        title: "نقيس ونحسّن",
        body: "نتابع النتيجة، ونوضح ما تغيّر، ونبني الخطوة التالية على دليل لا على انطباع.",
      },
    ],
    teamEyebrow: "تخصصات الفريق",
    teamTitle: "فريق واحد، تخصصات بتكمل بعضها.",
    teamSub: "كل جزء في مشروعك له صاحب تخصص ومسؤولية واضحة، من أول دليل لحد آخر رقم.",
    specialties: [
      { title: "استراتيجية وهوية", body: "تموضع ورسالة وهوية بصرية تتفتكر وتتطبق بثبات." },
      { title: "محتوى وسوشيال ميديا", body: "أفكار وكتابة وتصميم يناسب جمهورك ومنصاتك." },
      { title: "إعلانات أداء", body: "حملات بهدف واضح واختبار وقياس مستمر." },
      { title: "مواقع وتجربة استخدام", body: "صفحات سريعة وواضحة تحوّل الزيارة إلى تواصل." },
      { title: "فيديو وريلز", body: "سكريبت ومونتاج يبدأ بخطاف واضح ويحافظ على انتباه المشاهد." },
      {
        title: "تحليل وتقارير",
        body: "أرقام مفهومة تقول لك أين تذهب ميزانيتك وما الخطوة التالية.",
      },
    ],
    numbersEyebrow: "أرقامنا",
    numbersTitle: "أرقام لها حالات خلفها.",
    stats: [
      { value: 4, prefix: "+", suffix: "", digits: 2, label: "سنة خبرة" },
      { value: 121, prefix: "+", suffix: "", digits: 1, label: "حملة نفّذناها" },
      { value: 95, prefix: "+", suffix: "", digits: 1, label: "عميل عملنا معه" },
      { value: 120, prefix: "+$", suffix: "K", digits: 1, label: "إنفاق إعلاني" },
    ],
    marketsEyebrow: "الأسواق",
    marketsTitle: "بنشتغل مع علامات في مصر والسعودية والإمارات.",
    markets: [
      { slug: "egypt", name: "مصر", body: "هوية ومحتوى وحملات لعلامات تبيع داخل مصر." },
      { slug: "saudi-arabia", name: "السعودية", body: "رسائل ومحتوى يناسب السوق السعودي وجمهوره." },
      { slug: "uae", name: "الإمارات", body: "هوية وحملات لعلامات تعمل في الإمارات والخليج." },
    ],
    ctaEyebrow: "قضيتك التالية",
    ctaTitle: "قول لنا علامتك واقفة فين، ونبدأ من الدليل الصحيح.",
    ctaBody: "رد خلال يوم عمل واحد، ومن غير أي التزام.",
    start: "ابدأ مشروعك",
    work: "شوف أعمالنا",
    teaserEyebrow: "08 — من نحن",
    teaserTitle: "كل براند عنده قضية. وإحنا بنحقق فيها.",
    teaserBody:
      "نجمع الأدلة، نربط الخيوط، ونحوّل الهوية والمحتوى والإعلان إلى نظام واحد يجيب نتيجة تتقاس.",
    teaserCta: "تعرّف علينا",
  },
  en: {
    eyebrow: "About us — The case file",
    title: "Every brand has a case.",
    intro:
      "A good product nobody sees, ads that spend without converting, or an identity that looks polished and says very little. That is where our case begins.",
    storyTitle: "Our story",
    story: [
      "Trio Vibe was built on a simple idea: work like a detective. Gather the evidence first, understand the customer, the market and the competitor, then connect the threads.",
      "An identity people remember, content people notice, and advertising that produces a result you can measure. From the first red thread on the evidence board to the last number in the report.",
      "Our working promise is clear: you imagine, we create.",
    ],
    detectiveTag: "Evidence first",
    evidenceEyebrow: "The evidence board",
    evidenceTitle: "Open each clue. See how we connect it.",
    evidenceHint: "Three problems we see often, each with a clear place to start.",
    cases: [
      {
        title: "A good product nobody sees",
        clue: "The problem is usually reach and message, not the product itself.",
        action:
          "We define the right customer, then build identity and content that reach them in the right place.",
      },
      {
        title: "Ads spend, nobody completes",
        clue: "Interest exists, but the offer or next step is not clear enough.",
        action:
          "We review targeting, offer and landing page, then test a clearer version before increasing spend.",
      },
      {
        title: "A polished identity that says little",
        clue: "The look is there, but customers cannot tell why they should choose you.",
        action:
          "We connect the look to one memorable message and apply it across content, ads and your website.",
      },
    ],
    howEyebrow: "How we work",
    howTitle: "Analysis first. Then execution.",
    steps: [
      {
        title: "Gather evidence",
        body: "We understand your customer, market and competitors, and review what you already have before proposing a move.",
      },
      {
        title: "Connect the threads",
        body: "We turn what we learn into a clear message, offer and direction for identity and content.",
      },
      {
        title: "Create and launch",
        body: "Identity, content and campaigns are produced as one system, not disconnected pieces.",
      },
      {
        title: "Measure and improve",
        body: "We track the result, explain what changed, and base the next step on evidence.",
      },
    ],
    teamEyebrow: "Team specialties",
    teamTitle: "One team. Specialties that complete each other.",
    teamSub:
      "Every part of your project has a specialist and clear ownership, from the first clue to the final number.",
    specialties: [
      {
        title: "Strategy & identity",
        body: "Positioning, message and a visual identity people remember and teams can apply consistently.",
      },
      {
        title: "Content & social media",
        body: "Ideas, writing and design matched to your audience and platforms.",
      },
      {
        title: "Performance advertising",
        body: "Campaigns with a clear objective, structured testing and ongoing measurement.",
      },
      { title: "Websites & UX", body: "Fast, clear pages that turn visits into conversations." },
      {
        title: "Video & reels",
        body: "Scripts and editing that open with a clear hook and hold attention.",
      },
      {
        title: "Analysis & reporting",
        body: "Readable numbers that show where budget goes and what happens next.",
      },
    ],
    numbersEyebrow: "Our numbers",
    numbersTitle: "Numbers with cases behind them.",
    stats: [
      { value: 4, prefix: "+", suffix: "", digits: 2, label: "Years of experience" },
      { value: 121, prefix: "+", suffix: "", digits: 1, label: "Campaigns we've run" },
      { value: 95, prefix: "+", suffix: "", digits: 1, label: "Clients served" },
      { value: 120, prefix: "+$", suffix: "K", digits: 1, label: "Ad spend" },
    ],
    marketsEyebrow: "Markets",
    marketsTitle: "We work with brands in Egypt, Saudi Arabia and the UAE.",
    markets: [
      {
        slug: "egypt",
        name: "Egypt",
        body: "Identity, content and campaigns for brands selling in Egypt.",
      },
      {
        slug: "saudi-arabia",
        name: "Saudi Arabia",
        body: "Messages and content shaped for the Saudi market and its audience.",
      },
      {
        slug: "uae",
        name: "UAE",
        body: "Identity and campaigns for brands operating in the UAE and the Gulf.",
      },
    ],
    ctaEyebrow: "Your next case",
    ctaTitle: "Tell us where your brand stands. We start with the right evidence.",
    ctaBody: "A reply within one business day, with no commitment.",
    start: "Start a project",
    work: "View our work",
    teaserEyebrow: "08 — About us",
    teaserTitle: "Every brand has a case. We investigate it.",
    teaserBody:
      "We gather evidence, connect the threads, and turn identity, content and advertising into one measurable system.",
    teaserCta: "Meet Trio Vibe",
  },
} as const;

const stepIcons = [Search, Link2, PenTool, BarChart3];

function RedThread() {
  const reduced = useReducedMotion();
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 4"
      preserveAspectRatio="none"
      className="h-3 w-full text-primary/80"
    >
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
        <h2 className="max-w-4xl font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
          {title}
        </h2>
        {sub ? (
          <p className="mt-3 max-w-2xl text-base leading-[1.85] text-muted-foreground sm:text-lg">
            {sub}
          </p>
        ) : null}
      </div>
    </Reveal>
  );
}

export function AboutPage({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const reduced = useReducedMotion();
  const [activeCase, setActiveCase] = useState(0);
  const caseTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // APG tabs, automatic activation: arrows move + select (Down/Up for
  // the stacked list, Left/Right mirrored in RTL), Home/End jump,
  // roving tabindex keeps one tab stop for the whole tablist.
  const onCaseTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    const rtl = lang === "ar";
    const last = t.cases.length - 1;
    let next: number | null = null;
    if (event.key === "ArrowDown" || event.key === (rtl ? "ArrowLeft" : "ArrowRight"))
      next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowUp" || event.key === (rtl ? "ArrowRight" : "ArrowLeft"))
      next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next === null) return;
    event.preventDefault();
    setActiveCase(next);
    caseTabRefs.current[next]?.focus();
  };
  const current = t.cases[activeCase] ?? t.cases[0];

  return (
    <main className="overflow-x-clip pb-10 page-top">
      <section className="container-site relative">
        <div aria-hidden className="hero-glow" />
        <div className="relative grid items-center gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow">{t.eyebrow}</p>
            <h1 className="page-title mt-4 max-w-3xl font-display font-bold leading-[1.18] rtl:leading-[1.4]">
              {t.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-[1.8] text-muted-foreground sm:text-lg sm:leading-[1.8]">
              {t.intro}
            </p>
            <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap">
              <Cta href={`/${lang}/contact`} className="w-full sm:w-auto">
                {t.start}
              </Cta>
              <Cta href={`/${lang}/work`} secondary className="w-full sm:w-auto">
                {t.work}
              </Cta>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="relative mx-auto w-full max-w-xl">
            <div className="spotlight relative overflow-hidden rounded-[2rem] border border-primary/25 bg-card/70 p-4 shadow-[0_32px_90px_-42px_rgba(0,0,0,0.95)] backdrop-blur sm:p-8">
              <span
                aria-hidden
                className="absolute end-5 top-5 size-3 rounded-full bg-primary shadow-[0_0_18px_oklch(72.3%_0.181_48.5/0.95)]"
              />
              <BrandCharacter
                src="https://media.triovibe.agency/site/v2/brand/detective-mobile.webp"
                tag={t.detectiveTag}
                tagPlacement="overlay"
                eager
                sizes="(max-width: 640px) min(52vw, 200px), (max-width: 1024px) 220px, 240px"
                className="mx-auto w-[min(52vw,200px)] sm:w-[220px] lg:w-[240px]"
                imgClassName="mx-auto max-h-[430px] w-auto sm:max-h-[520px]"
              />
              <RedThread />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold">
                <span className="inline-flex items-center gap-2 text-primary">
                  <Fingerprint className="size-5" />
                  {t.storyTitle}
                </span>
                <span dir="ltr" className="text-muted-foreground">
                  TRIO VIBE
                </span>
              </div>
            </div>
            <BrandCharacter
              src="https://media.triovibe.agency/site/v2/brand/fingerprint-evidence.webp"
              sizes="(max-width: 1024px) 64px, 80px"
              className="pointer-events-none absolute -top-5 start-5 z-10 hidden w-16 opacity-95 sm:block lg:w-20"
            />
          </Reveal>
        </div>
      </section>

      <section className="container-site mt-6 sm:mt-10">
        <div className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
          <SectionHeading
            eyebrow={lang === "ar" ? "ملف القضية" : "The case file"}
            title={t.storyTitle}
          />
          <Stagger className="grid gap-4">
            {t.story.map((paragraph, index) => (
              <StaggerItem
                key={paragraph}
                className="spotlight relative overflow-hidden rounded-3xl border border-border bg-card/60 p-5 sm:p-8"
              >
                <span
                  aria-hidden
                  className="absolute end-5 top-5 size-2.5 rounded-full bg-primary shadow-[0_0_14px_oklch(72.3%_0.181_48.5/0.9)]"
                />
                <span dir="ltr" className="font-display text-sm font-bold text-primary">
                  0{index + 1}
                </span>
                <p
                  className={`mt-4 leading-[1.85] text-muted-foreground ${index === 2 ? "font-display text-2xl font-bold leading-[1.85] text-foreground" : "text-base sm:text-lg"}`}
                >
                  {paragraph}
                </p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="container-site mt-6 sm:mt-10">
        <SectionHeading eyebrow={t.evidenceEyebrow} title={t.evidenceTitle} sub={t.evidenceHint} />
        <div className="relative">
          <RedThread />
          <div className="mt-5 grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
            <div
              className="grid gap-3"
              role="tablist"
              aria-orientation="vertical"
              aria-label={t.evidenceEyebrow}
            >
              {t.cases.map((item, index) => {
                const active = activeCase === index;
                return (
                  <button
                    key={item.title}
                    ref={(el) => {
                      caseTabRefs.current[index] = el;
                    }}
                    id={`about-case-tab-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls="about-case-panel"
                    tabIndex={active ? 0 : -1}
                    onKeyDown={(event) => onCaseTabKeyDown(event, index)}
                    onClick={() => setActiveCase(index)}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") setActiveCase(index);
                    }}
                    className={`group relative min-h-20 overflow-hidden rounded-3xl border p-5 text-start transition-[border-color,background-color,transform] duration-300 motion-reduce:transition-none sm:p-6 ${active ? "border-primary/70 bg-card shadow-[0_24px_60px_-34px_rgba(0,0,0,0.95)]" : "border-border bg-card/45 hover:border-primary/40"}`}
                  >
                    <span
                      aria-hidden
                      className={`absolute end-5 top-5 size-2.5 rounded-full transition-colors ${active ? "bg-primary shadow-[0_0_14px_oklch(72.3%_0.181_48.5/0.95)]" : "bg-muted-foreground/40"}`}
                    />
                    <span dir="ltr" className="font-display text-[13px] font-bold text-primary">
                      CASE 0{index + 1}
                    </span>
                    <span className="mt-2 block pe-8 font-display text-xl font-bold leading-8 sm:text-2xl">
                      {item.title}
                    </span>
                  </button>
                );
              })}
            </div>
            <div
              id="about-case-panel"
              role="tabpanel"
              aria-labelledby={`about-case-tab-${activeCase}`}
              tabIndex={0}
              className="spotlight relative min-h-64 overflow-hidden rounded-[2rem] border border-primary/30 bg-card p-5 sm:p-9"
            >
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
                  <Sparkles className="size-8 text-primary" />
                  <h3 className="mt-6 font-display text-3xl font-bold leading-[1.85]">
                    {current.title}
                  </h3>
                  <p className="mt-5 text-base leading-[1.85] text-muted-foreground sm:text-lg">
                    {current.clue}
                  </p>
                  <div className="mt-7 border-t border-dashed border-primary/40 pt-6">
                    <p className="eyebrow">{lang === "ar" ? "خطوتنا" : "Our move"}</p>
                    <p className="mt-3 text-lg font-semibold leading-[1.85] text-foreground">
                      {current.action}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
              <BrandCharacter
                src="https://media.triovibe.agency/site/v2/brand/bullet-target.webp"
                sizes="(max-width: 640px) 80px, 96px"
                className="pointer-events-none absolute -bottom-6 end-2 w-20 opacity-55 sm:w-24"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="container-site mt-6 sm:mt-10">
        <SectionHeading eyebrow={t.howEyebrow} title={t.howTitle} />
        <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {t.steps.map((step, index) => {
            const Icon = stepIcons[index] ?? Search;
            return (
              <StaggerItem
                key={step.title}
                className="spotlight group relative overflow-hidden rounded-3xl border border-border bg-card/60 p-5 transition-colors hover:border-primary/50 sm:p-7"
              >
                <span
                  aria-hidden
                  className="absolute end-5 top-5 size-2.5 rounded-full bg-primary shadow-[0_0_14px_oklch(72.3%_0.181_48.5/0.9)]"
                />
                <div className="flex items-center justify-between gap-4">
                  <span className="grid size-12 place-items-center rounded-2xl border border-primary/35 bg-primary/10 text-primary transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none">
                    <Icon className="size-6" />
                  </span>
                  <span dir="ltr" className="font-display text-3xl font-bold text-primary/80">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-7 font-display text-2xl font-bold">{step.title}</h3>
                <p className="mt-3 leading-[1.85] text-muted-foreground">{step.body}</p>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      <section className="container-site mt-6 sm:mt-10">
        <SectionHeading eyebrow={t.teamEyebrow} title={t.teamTitle} sub={t.teamSub} />
        <div className="about-specialties grid grid-cols-2 gap-2 sm:gap-4 xl:grid-cols-4">
          {detectiveRoles.map((role) => (
            <DetectiveRoleCard key={role.id} role={role} lang={lang} compact />
          ))}
        </div>
      </section>

      <section className="container-site mt-6 sm:mt-10">
        <SectionHeading eyebrow={t.numbersEyebrow} title={t.numbersTitle} />
        <Stagger className="grid grid-cols-2 border-y border-border lg:grid-cols-4">
          {t.stats.map((stat, index) => (
            <StaggerItem
              key={stat.label}
              className={`spotlight border-border p-5 sm:p-7 lg:p-8 ${index % 2 === 0 ? "border-e" : ""} ${index < 2 ? "border-b lg:border-b-0" : ""} ${index < 3 ? "lg:border-e" : "lg:border-e-0"}`}
            >
              <p className="stat-value font-display font-bold text-primary">
                <Counter
                  value={stat.value}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  minIntegerDigits={stat.digits}
                  delay={index * 0.09}
                  lang={lang}
                />
              </p>
              <p className="mt-3 text-sm font-semibold leading-6">{stat.label}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-site mt-6 sm:mt-10">
        <SectionHeading eyebrow={t.marketsEyebrow} title={t.marketsTitle} />
        <Stagger className="grid gap-4 md:grid-cols-3">
          {t.markets.map((market) => (
            <StaggerItem key={market.slug}>
              <Link
                to="/$lang/markets/$market"
                params={{ lang, market: market.slug }}
                className="spotlight group relative block min-h-32 overflow-hidden rounded-3xl border border-border bg-card/60 p-5 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-primary/60 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:min-h-36 sm:p-7"
              >
                <span
                  aria-hidden
                  className="absolute end-5 top-5 size-2.5 rounded-full bg-primary shadow-[0_0_14px_oklch(72.3%_0.181_48.5/0.9)]"
                />
                <Globe2 className="size-8 text-primary transition-transform duration-300 group-hover:rotate-12 motion-reduce:transition-none" />
                <h3 className="mt-5 font-display text-3xl font-bold sm:mt-8">{market.name}</h3>
                <p className="mt-3 max-w-sm leading-[1.85] text-muted-foreground">{market.body}</p>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-site mt-6 sm:mt-10">
        <Reveal className="relative overflow-hidden rounded-[2rem] border border-primary/30 bg-card px-5 py-7 text-center sm:px-28 sm:py-12 lg:px-36">
          <div aria-hidden className="hero-glow" />
          <BrandCharacter
            src="https://media.triovibe.agency/site/v2/brand/chess-queen.webp"
            sizes="(max-width: 1024px) 64px, 80px"
            className="pointer-events-none absolute bottom-4 start-4 z-0 hidden w-16 opacity-90 md:block lg:w-20"
          />
          <BrandCharacter
            src="https://media.triovibe.agency/site/v2/brand/briefcase-growth.webp"
            sizes="(max-width: 1024px) 80px, 96px"
            className="pointer-events-none absolute end-4 top-4 z-0 hidden w-20 opacity-90 md:block lg:w-24"
          />
          <p className="eyebrow relative z-10">{t.ctaEyebrow}</p>
          <h2 className="relative z-10 mx-auto mt-4 max-w-3xl font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-[1.35] rtl:leading-[1.55]">
            {t.ctaTitle}
          </h2>
          <p className="relative z-10 mx-auto mt-5 max-w-2xl leading-[1.85] text-muted-foreground">
            {t.ctaBody}
          </p>
          <div className="relative z-10 mt-8 grid gap-3 sm:flex sm:flex-wrap sm:justify-center">
            <Cta href={`/${lang}/contact`} className="w-full sm:w-auto">
              {t.start}
            </Cta>
            <Cta href={`/${lang}/work`} secondary className="w-full sm:w-auto">
              {t.work}
            </Cta>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
