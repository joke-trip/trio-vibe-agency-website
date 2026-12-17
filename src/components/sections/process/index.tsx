import { AnimatePresence, motion, useReducedMotion, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { Crosshair, Gift, MousePointerClick } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { Reveal } from "@/components/ui/reveal";
import { BrandCharacter } from "@/components/ui/brand-character";

// The three suspects from Trio Vibe's own page posts: tap/hover each suspect
// to reveal how we clear it. Real readable copy, characters are decoration.
function Suspects({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(0);
  const suspects = [
    {
      icon: Crosshair,
      name: ar ? "المتهم الأول: الاستهداف" : "Suspect #1: Targeting",
      charge: ar
        ? "تخاطب الجميع، فلا يشعر أحد أنك تخاطبه."
        : "Talking to everyone, so no one feels spoken to.",
      clear: ar
        ? "نحدد العميل المناسب والمنصة التي يستخدمها فعلًا."
        : "We pinpoint the right customer and the platform they actually use.",
    },
    {
      icon: Gift,
      name: ar ? "المتهم الثاني: العرض" : "Suspect #2: The offer",
      charge: ar
        ? "محتوى جيد من غير عرض واضح لا يبيع."
        : "Good content without a clear offer does not sell.",
      clear: ar
        ? "نصيغ عرضًا واضحًا يبين فرقك عن المنافسين."
        : "We shape a clear offer that shows how you differ.",
    },
    {
      icon: MousePointerClick,
      name: ar ? "المتهم الثالث: CTA" : "Suspect #3: The CTA",
      charge: ar
        ? "اهتمام من غير خطوة تالية واضحة يضيع."
        : "Interest with no clear next step is lost.",
      clear: ar
        ? "دعوة واضحة في مكانها الصحيح تحوّل الاهتمام إلى قرار."
        : "A clear call to action turns interest into a decision.",
    },
  ];
  return (
    <div className="relative mb-5 sm:mb-10">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="eyebrow">{ar ? "ملف القضية" : "The case file"}</p>
          <h3 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            {ar
              ? "لماذا يحقق إعلانك مشاهدات من غير نتائج؟"
              : "Why do your ads get views but no results?"}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {ar ? "اضغط كل متهم لترى كيف نعالجه." : "Tap each suspect to see how we fix it."}
          </p>
        </div>
        <BrandCharacter
          src="https://media.triovibe.agency/site/v2/brand/detective-inspecting.webp"
          tag={ar ? "الأدلة مترابطة" : "Evidence, connected"}
          tagPlacement="responsive"
          tagAlign="end"
          sizes="(max-width: 640px) 104px, (max-width: 1024px) 144px, 176px"
          className="w-[6.5rem] shrink-0 sm:w-36 lg:w-44"
        />
      </div>
      <svg
        aria-hidden
        viewBox="0 0 100 4"
        preserveAspectRatio="none"
        className="mt-5 h-3 w-full text-primary/70"
      >
        <motion.path
          d="M0 2 L100 2"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeDasharray="3 2"
          fill="none"
          initial={reduced ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        />
      </svg>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {suspects.map((s, i) => {
          const Icon = s.icon;
          const active = open === i;
          return (
            <button
              key={s.name}
              type="button"
              aria-expanded={active}
              onClick={() => setOpen(i)}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setOpen(i);
              }}
              className={`group relative overflow-hidden rounded-2xl border p-4 text-start transition-colors sm:p-5 ${active ? "border-primary/70 bg-card" : "border-border bg-card/50 hover:border-primary/40"}`}
            >
              <span
                aria-hidden
                className="absolute end-3 top-3 size-2.5 rounded-full bg-primary shadow-[0_0_10px_oklch(72.3%_0.181_48.5/0.9)]"
              />
              <Icon className="size-6 text-primary" />
              <span className="mt-3 block font-display text-lg font-bold">{s.name}</span>
              <span
                className={`mt-1 text-sm leading-6 text-muted-foreground ${active ? "block" : "hidden sm:block"}`}
              >
                {s.charge}
              </span>
              <AnimatePresence initial={false}>
                {active ? (
                  <motion.span
                    initial={reduced ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    {...(reduced ? {} : { exit: { height: 0, opacity: 0 } })}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="block overflow-hidden"
                  >
                    <span className="mt-3 block border-t border-dashed border-primary/40 pt-3 text-sm font-semibold leading-6 text-primary">
                      {s.clear}
                    </span>
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Process is a scroll-driven timeline fed by process_steps, framed by the
// detective case file and the chess queen from the brand posts.
const PHASES = [
  {
    title_en: "Discover",
    title_ar: "نكتشف",
    body_en:
      "Listen to the business, study the market and customer, and review the data and work that already exist.",
    body_ar: "نسمع النشاط، وندرس السوق والعميل، ونراجع البيانات والشغل الموجود.",
    output_en: "You get: a clear picture of the market and customer.",
    output_ar: "الناتج: صورة واضحة عن السوق والعميل.",
  },
  {
    title_en: "Define",
    title_ar: "نحدد",
    body_en:
      "Name the real problem, choose the position and priorities, and agree what success should look like.",
    body_ar: "نسمي المشكلة الحقيقية، ونختار التموضع والأولويات، ونتفق على شكل النجاح.",
    output_en: "You get: a written direction the team can follow.",
    output_ar: "الناتج: اتجاه مكتوب يقدر الفريق يمشي عليه.",
  },
  {
    title_en: "Build",
    title_ar: "نبني",
    body_en:
      "Shape the brand, message, channels and content, then design and produce only what the direction needs.",
    body_ar: "نبني العلامة والرسالة والقنوات والمحتوى، وننتج فقط اللي الاتجاه محتاجه.",
    output_en: "You get: ready assets and a launch plan.",
    output_ar: "الناتج: مواد جاهزة وخطة إطلاق.",
  },
  {
    title_en: "Activate & learn",
    title_ar: "نفعّل ونتعلم",
    body_en:
      "Launch the work, track it against the goal, improve it, and carry the learning into the next decision.",
    body_ar: "نطلق الشغل، ونقيسه مقابل الهدف، ونحسنه، وننقل التعلم للقرار اللي بعده.",
    output_en: "You get: clear reports and next steps.",
    output_ar: "الناتج: تقارير واضحة وخطوات تالية.",
  },
] as const;

export function Process({
  section,
  lang,
}: {
  section: Tables<"sections">;
  steps: Tables<"process_steps">[];
  lang: Lang;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  return (
    <SectionShell
      id="process"
      eyebrow={localized(section, "eyebrow", lang)}
      title={localized(section, "headline", lang)}
      sub={localized(section, "sub", lang)}
    >
      <Suspects lang={lang} />
      {/* Evidence method: what we define, watch and report at each stage. */}
      <div className="mb-5 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 sm:mb-10 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:pb-0">
        {[
          {
            t_en: "Before we start",
            t_ar: "قبل البدء",
            b_en: "We define the goal, what counts as a qualified result, and what must be trackable.",
            b_ar: "نحدد الهدف، وما يُعد نتيجة مؤهلة، وما يجب قياسه.",
          },
          {
            t_en: "While we work",
            t_ar: "أثناء العمل",
            b_en: "Media, content and sales signals stay in one view the team can read.",
            b_ar: "إشارات الإعلانات والمحتوى والمبيعات في صورة واحدة واضحة.",
          },
          {
            t_en: "At decision time",
            t_ar: "وقت القرار",
            b_en: "Every report says what changed, the strongest evidence, and the next test.",
            b_ar: "كل تقرير يوضح ما تغيّر، وأقوى دليل، والاختبار التالي.",
          },
        ].map((item) => (
          <div
            key={item.t_en}
            className="min-w-[72%] snap-start rounded-2xl border border-border bg-card/60 p-3 sm:min-w-0 sm:p-5"
          >
            <h3 className="font-display text-sm font-bold text-primary sm:text-lg">
              {lang === "ar" ? item.t_ar : item.t_en}
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {lang === "ar" ? item.b_ar : item.b_en}
            </p>
          </div>
        ))}
      </div>
      <div className="relative xl:pt-14">
        <BrandCharacter
          src="https://media.triovibe.agency/site/v2/brand/prop-key.webp"
          tag={lang === "en" ? "Strategy moves first" : "الاستراتيجية تتحرك أولًا"}
          tagPlacement="overlay"
          tagAlign="end"
          sizes="144px"
          className="pointer-events-none absolute top-0 end-2 hidden w-36 opacity-90 xl:block"
        />
        <div
          ref={ref}
          className="relative ms-2 border-s border-border ps-6 sm:ms-4 sm:ps-8 md:ms-8 md:ps-14"
        >
          <motion.div
            className="absolute -start-px top-0 h-full w-0.5 origin-top bg-primary"
            style={{ scaleY: reduced ? 1 : scrollYProgress }}
          />
          {PHASES.map((step, index) => (
            <Reveal
              key={step.title_en}
              className="relative border-b border-border py-3 last:border-0 sm:py-9"
            >
              <span className="absolute -start-[1.875rem] top-8 size-3 rounded-full border-2 border-background bg-primary sm:-start-[2.375rem] sm:top-11 md:-start-[3.875rem]" />
              <div className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1 sm:gap-4 md:grid-cols-[0.15fr_0.3fr_0.55fr]">
                <span className="bidi-num font-display text-2xl text-primary sm:text-4xl">
                  0{index + 1}
                </span>
                <h3 className="font-display text-xl sm:text-4xl">
                  {lang === "ar" ? step.title_ar : step.title_en}
                </h3>
                <div className="col-span-2 md:col-span-1">
                  <p className="max-w-xl text-base leading-7 text-muted-foreground sm:leading-8">
                    {lang === "ar" ? step.body_ar : step.body_en}
                  </p>
                  <p className="mt-2 text-sm font-bold text-primary">
                    {lang === "ar" ? step.output_ar : step.output_en}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
