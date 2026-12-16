import { AnimatePresence, motion, useReducedMotion, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { MafiaIcon, type MafiaIconName } from "@/components/ui/mafia-icons";
import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { Reveal } from "@/components/ui/reveal";
import { BrandCharacter } from "@/components/ui/brand-character";

// The three thieves strangling a brand's influence: tap/hover each one to
// reveal the Don's verdict on it. Real readable copy, characters are decoration.
function Suspects({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(0);
  const suspects = [
    { icon: "chess-queen" as MafiaIconName, name: ar ? "اللي بيخنق نفوذك 01: الاستهداف" : "Strangling your influence #1: Targeting",
      charge: ar ? "تخاطب الجميع، فلا يشعر أحد أن الكلام موجّه له. الحضور اللي للكل، حضور لحد." : "Talking to everyone, so no one feels spoken to. A presence meant for all commands no one.",
      clear: ar ? "نحدد العميل اللي يستاهل والمنصة اللي يعيش عليها فعلًا، ونوجّه الكلمة له وحده." : "We name the customer worth winning and the platform they actually live on, and address the word to them alone." },
    { icon: "toast" as MafiaIconName, name: ar ? "اللي بيخنق نفوذك 02: العرض" : "Strangling your influence #2: The offer",
      charge: ar ? "محتوى فاخر من غير عرض حاسم: سيجار غالٍ في غرفة فاضية، هيبة بلا صفقة." : "Luxurious content without a decisive offer is an expensive cigar in an empty room: presence, no deal.",
      clear: ar ? "نصيغ عرضًا حاسمًا يبين ليه أنت الاختيار اللي ما يتقارنش." : "We shape a decisive offer that shows why you are the choice beyond comparison." },
    { icon: "skeleton-key" as MafiaIconName, name: ar ? "اللي بيخنق نفوذك 03: CTA" : "Strangling your influence #3: The CTA",
      charge: ar ? "اهتمام من غير خطوة تالية واضحة يتبخر كدخان، ويضيع النفوذ اللي اتبنى." : "Interest with no clear next step evaporates like smoke, and the influence you built is lost.",
      clear: ar ? "دعوة حاسمة في مكانها الصحيح تحوّل الاهتمام إلى قرار، والقرار إلى صفقة." : "A decisive call to action, placed exactly right, turns interest into a decision and the decision into a deal." },
  ];
  return (
    <div className="relative mb-5 sm:mb-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{ar ? "قانون الدون · كيف نعمل" : "The Don's Code · How we work"}</p>
          <h3 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            {ar ? "لماذا يحقق إعلانك مشاهدات من غير نتائج؟" : "Why do your ads get views but no results?"}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">{ar ? "اضغط كل لصّ لترى حكم الدون عليه." : "Tap each thief to hear the Don's verdict on it."}</p>
        </div>
        <BrandCharacter src="https://media.triovibe.agency/site/v2/brand/detective-inspecting.webp" tag={ar ? "الكلمة عهد" : "Our word is a pact"} className="w-20 shrink-0 sm:w-36 lg:w-44" />
      </div>
      <svg aria-hidden viewBox="0 0 100 4" preserveAspectRatio="none" className="mt-5 h-3 w-full text-primary/60">
        <motion.path d="M0 2 L100 2" stroke="currentColor" strokeWidth="0.7" strokeDasharray="3 2" fill="none"
          initial={reduced ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: "easeOut" }} />
      </svg>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {suspects.map((s, i) => {
          const active = open === i;
          return (
            <button key={s.name} type="button" aria-expanded={active}
              onClick={() => setOpen(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(i); }}
              className={`mafia-card group relative overflow-hidden p-4 text-start sm:p-5 ${active ? "border-primary/70" : ""}`}>
              <span aria-hidden className="absolute end-3 top-3 size-2.5 rounded-full bg-primary shadow-[0_0_10px_oklch(72.3%_.181_48.5/.9)]" />
              <MafiaIcon name={s.icon} size={26} className="text-primary" />
              <span className="mt-3 block font-display text-lg font-bold">{s.name}</span>
              <span className={`mt-1 text-sm leading-6 text-muted-foreground ${active ? "block" : "hidden sm:block"}`}>{s.charge}</span>
              <AnimatePresence initial={false}>
                {active ? (
                  <motion.span initial={reduced ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} {...(reduced ? {} : { exit: { height: 0, opacity: 0 } })}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="block overflow-hidden">
                    <span className="mt-3 block border-t border-dashed border-primary/40 pt-3 text-sm font-semibold leading-6 text-primary">{s.clear}</span>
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
// Don's ledger and the chess queen from the brand posts.
const PHASES = [
  { title_en: "Discover", title_ar: "نكتشف", body_en: "We listen in silence first: the business, the market, the customer, and every number already on record.", body_ar: "نسمع بصمت الأول: النشاط والسوق والعميل، وكل رقم موجود أصلًا في الدفتر.", output_en: "You get: the market and customer, read without illusions.", output_ar: "الناتج: السوق والعميل مقروءين بلا أوهام." },
  { title_en: "Define", title_ar: "نحدد", body_en: "We name the real problem, settle the position and priorities, and agree what victory must look like before anyone moves.", body_ar: "نسمي المشكلة الحقيقية، ونحسم التموضع والأولويات، ونتفق على شكل النصر قبل ما حد يتحرك.", output_en: "You get: a sealed direction the whole team obeys.", output_ar: "الناتج: اتجاه مختوم يمشي عليه الفريق كله." },
  { title_en: "Build", title_ar: "نبني", body_en: "Brand, message, channels and content are cut to measure like an overcoat. We produce only what the plan of influence needs.", body_ar: "العلامة والرسالة والقنوات والمحتوى تتفصل على المقاس كالبالطو. ننتج فقط اللي خطة النفوذ محتاجاه.", output_en: "You get: assets worthy of the standing, and a launch plan.", output_ar: "الناتج: مواد تليق بالمكانة، وخطة إطلاق محسومة." },
  { title_en: "Activate & learn", title_ar: "نفعّل ونتعلم", body_en: "The work goes out, the ledger records every result against the goal, and the number judges what moves next.", body_ar: "الشغل يخرج، والدفتر يسجل كل نتيجة مقابل الهدف، والرقم يحكم على الحركة التالية.", output_en: "You get: a ledger of results and the next move, decided.", output_ar: "الناتج: دفتر نتائج واضح، وحركة تالية محسومة." },
] as const;

export function Process({ section, lang }: { section: Tables<"sections">; steps: Tables<"process_steps">[]; lang: Lang }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  return (
    <SectionShell icon="skeleton-key" id="process" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)}>
      <Suspects lang={lang} />
      {/* Evidence method: what we define, watch and report at each stage. */}
      <div className="mb-5 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 sm:mb-10 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:pb-0">
        {[
          { t_en: "Before the pact", t_ar: "قبل العهد", b_en: "The goal, what counts as a qualified result, and what must be trackable are settled and sealed.", b_ar: "الهدف، وما يُعد نتيجة مؤهلة، وما يجب قياسه: محسوم ومختوم قبل البدء." },
          { t_en: "While influence builds", t_ar: "أثناء بناء النفوذ", b_en: "Media, content and sales signals stay in one ledger the team can read at a glance.", b_ar: "إشارات الإعلانات والمحتوى والمبيعات في دفتر واحد يقرأه الفريق من نظرة." },
          { t_en: "When the number judges", t_ar: "حين يحكم الرقم", b_en: "Every report states what changed, the strongest number, and the next move. No appeals.", b_ar: "كل تقرير يقول ما تغيّر، وأقوى رقم، والحركة التالية. بلا استئناف." },
        ].map((item) => (
          <div key={item.t_en} className="mafia-card min-w-[72%] snap-start p-3 sm:min-w-0 sm:p-5">
            <h3 className="font-display text-sm font-bold text-primary sm:text-lg">{lang === "ar" ? item.t_ar : item.t_en}</h3>
            <p className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">{lang === "ar" ? item.b_ar : item.b_en}</p>
          </div>
        ))}
      </div>
      <div className="relative">
        <BrandCharacter src="https://media.triovibe.agency/site/v2/brand/prop-key.webp"
          tag={lang === "en" ? "The Don decides before spend" : "الدون يقرر قبل الصرف"}
          className="pointer-events-none absolute -top-4 end-2 hidden w-24 opacity-90 lg:block xl:w-28" />
        <div ref={ref} className="relative ms-2 border-s border-border ps-6 sm:ms-4 sm:ps-8 md:ms-8 md:ps-14">
          <motion.div className="absolute -start-px top-0 h-full w-0.5 origin-top bg-primary" style={{ scaleY: reduced ? 1 : scrollYProgress }} />
          {PHASES.map((step, index) => (
            <Reveal key={step.title_en} className="relative border-b border-border py-3 last:border-0 sm:py-9">
              <span className="absolute -start-[1.875rem] top-8 size-3 rounded-full border-2 border-background bg-primary sm:-start-[2.375rem] sm:top-11 md:-start-[3.875rem]" />
              <div className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1 sm:gap-4 md:grid-cols-[0.15fr_0.3fr_0.55fr]">
                <span className="bidi-num font-display text-2xl text-primary sm:text-4xl">0{index + 1}</span>
                <h3 className="font-display text-xl sm:text-4xl">{lang === "ar" ? step.title_ar : step.title_en}</h3>
                <div className="col-span-2 md:col-span-1">
                  <p className="max-w-xl text-base leading-7 text-muted-foreground sm:leading-8">{lang === "ar" ? step.body_ar : step.body_en}</p>
                  <p className="mt-2 text-sm font-bold text-primary">{lang === "ar" ? step.output_ar : step.output_en}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
