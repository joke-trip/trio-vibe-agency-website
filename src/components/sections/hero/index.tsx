import { ArrowDown, Check, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ContactSettings, Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { Cta } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";
import { contactHref } from "@/lib/contact-prefill";
import { trackEvent } from "@/lib/analytics";

// Hero = the case file itself (owner reference, 2026-12-16): one folder
// card holding the file tab, client/status line, headline, CTAs and the
// three stage tabs (Identity / Content / Growth), with the detective
// integrated into the card. Directly below, "Open the file" shows the
// active stage as a sheet; hero tabs and sheet tabs share one state and
// one auto-rotation, pausable. Arabic lines are never split into letters
// and never letter-spaced. Motion is the site-wide system: hero-line /
// hero-fade entrances, caseFileIn sheet swap, transform/opacity only.
const STAGE_MS = 4200;

type Sheet = {
  label: string;
  sheet: string;
  title: string;
  rows: { text: string; state: string; done: boolean }[];
  note: string;
};

export function Hero({
  section,
  lang,
  contact,
}: {
  section: Tables<"sections">;
  media?: Media | undefined;
  lang: Lang;
  contact: ContactSettings;
}) {
  const ar = lang === "ar";
  const ref = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const lines = localized(section, "headline", lang)
    .split(". ")
    .map((line, index, all) => (index < all.length - 1 ? `${line}.` : line));
  const markets = (ar ? contact.markets_ar : contact.markets_en).join(" · ");

  const sheets: Sheet[] = ar
    ? [
        {
          label: "هوية",
          sheet: "ورقة 01 — نظام العلامة",
          title: "هوية على الورق.",
          rows: [
            { text: "الشعار ونسخه", state: "جاهز", done: true },
            { text: "الألوان والتباين", state: "جاهز", done: true },
            { text: "مقياس الخطوط", state: "جاهز", done: true },
            { text: "دليل الصوت", state: "التالي", done: false },
          ],
          note: "جمل قصيرة. الفعل أولًا. قول الرقم.",
        },
        {
          label: "محتوى",
          sheet: "ورقة 02 — نظام المحتوى",
          title: "محتوى يبيع.",
          rows: [
            { text: "أعمدة المحتوى", state: "جاهز", done: true },
            { text: "تقويم النشر", state: "جاهز", done: true },
            { text: "الريلز والفيديو", state: "جاهز", done: true },
            { text: "مراجعة الأداء", state: "التالي", done: false },
          ],
          note: "كل منشور له وظيفة: يجذب، يثبت، أو يبيع.",
        },
        {
          label: "نمو",
          sheet: "ورقة 03 — نظام النمو",
          title: "نمو يُقاس.",
          rows: [
            { text: "تشخيص التسويق", state: "جاهز", done: true },
            { text: "الحملات المدفوعة", state: "جاهز", done: true },
            { text: "صفحات الهبوط", state: "جاهز", done: true },
            { text: "تقرير النتائج", state: "التالي", done: false },
          ],
          note: "الحملة تُقاس بالعملاء، مش بالمشاهدات.",
        },
      ]
    : [
        {
          label: "Identity",
          sheet: "Sheet 01 — Brand system",
          title: "Identity, on paper.",
          rows: [
            { text: "Logo & lockups", state: "Done", done: true },
            { text: "Palette & contrast", state: "Done", done: true },
            { text: "Type scale", state: "Done", done: true },
            { text: "Voice guide", state: "Next", done: false },
          ],
          note: "Short sentences. Verbs first. Say the number.",
        },
        {
          label: "Content",
          sheet: "Sheet 02 — Content system",
          title: "Content that sells.",
          rows: [
            { text: "Content pillars", state: "Done", done: true },
            { text: "Publishing calendar", state: "Done", done: true },
            { text: "Reels & video", state: "Done", done: true },
            { text: "Performance review", state: "Next", done: false },
          ],
          note: "Every post has a job: attract, prove, or sell.",
        },
        {
          label: "Growth",
          sheet: "Sheet 03 — Growth system",
          title: "Growth you can measure.",
          rows: [
            { text: "Marketing diagnostic", state: "Done", done: true },
            { text: "Paid campaigns", state: "Done", done: true },
            { text: "Landing pages", state: "Done", done: true },
            { text: "Results report", state: "Next", done: false },
          ],
          note: "Campaigns measured in customers, not views.",
        },
      ];
  const active = sheets[stage] ?? sheets[0]!;

  // Pause ambient CSS while the tab is hidden (html.tab-hidden in styles).
  useEffect(() => {
    const onVisibility = () =>
      document.documentElement.classList.toggle("tab-hidden", document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      document.documentElement.classList.remove("tab-hidden");
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? true), {
      threshold: 0.15,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setStage((s) => (s + 1) % sheets.length), STAGE_MS);
    return () => clearInterval(id);
  }, [paused, inView, stage, sheets.length]);

  const tabButton = (sheet: Sheet, index: number, variant: "hero" | "sheet") => {
    const isActive = index === stage;
    return (
      <button
        key={`${variant}-${sheet.label}`}
        type="button"
        role="tab"
        aria-selected={isActive}
        onClick={() => setStage(index)}
        className={
          variant === "hero"
            ? `case-file-tab ${isActive ? "is-active" : ""}`
            : `case-sheet-tab ${isActive ? "is-active" : ""}`
        }
      >
        <span aria-hidden dir="ltr" className="case-file-tab-num">
          0{index + 1}
        </span>
        <span className="case-file-tab-label">{sheet.label}</span>
        {variant === "hero" && isActive && !paused ? (
          <span
            key={`bar-${stage}`}
            aria-hidden
            className="hero-stage-bar"
            style={{ animationDuration: `${STAGE_MS}ms` }}
          />
        ) : null}
      </button>
    );
  };

  return (
    <section ref={ref} id="top" className="relative overflow-x-clip pb-6 sm:pb-10">
      <div className="container-site">
        <div className="case-file hero-fade">
          <p className="case-file-no">
            <span aria-hidden className="case-file-dot" />
            {ar ? "ملف قضية · رقم 2026-001" : "Case file · No. 2026-001"}
          </p>
          <div className="case-file-meta">
            <p>
              <span>{ar ? "العميل" : "Client"}</span>
              <strong>{ar ? "[ مشروعك ]" : "[ your business ]"}</strong>
            </p>
            <p>
              <span>{ar ? "الحالة" : "Status"}</span>
              <strong className="case-file-open">
                <span aria-hidden className="case-file-dot" />
                {ar ? "مفتوح" : "Open"}
              </strong>
            </p>
          </div>

          <div className="case-file-body">
            <p className="eyebrow hero-fade" style={{ animationDelay: "0.02s" }}>
              {localized(section, "eyebrow", lang)}
            </p>
            <h1 className="case-file-title">
              {lines.map((line, index) => (
                <span key={line} className="block overflow-hidden pb-[0.14em] -mb-[0.08em]">
                  <span
                    className={`hero-line block ${index === lines.length - 1 ? "text-primary" : ""}`}
                    style={{ animationDelay: `${0.04 + index * 0.08}s` }}
                  >
                    {line}
                  </span>
                </span>
              ))}
            </h1>
            <p className="case-file-sub hero-fade" style={{ animationDelay: "0.2s" }}>
              {ar ? (
                <>
                  هوية · محتوى · <strong>نمو</strong> يُقاس بالأرقام
                </>
              ) : (
                <>
                  Identity · Content · <strong>Growth</strong> you can measure
                </>
              )}
            </p>
            <div
              className="hero-fade mt-5 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:gap-3"
              style={{ animationDelay: "0.28s" }}
            >
              <Cta
                href={contactHref(lang, { intent: "diagnostic" })}
                onClick={() => trackEvent("diagnostic_click", { location: "hero" })}
                className="hero-cta w-full sm:w-auto"
              >
                {ar ? "احجز تشخيص تسويقي" : "Book a marketing diagnostic"}
              </Cta>
              <Cta href={`/${lang}/work`} secondary className="hero-cta w-full sm:w-auto">
                {ar ? "شوف أعمالنا" : "View our work"}
              </Cta>
            </div>
            <p
              className="hero-fade mt-4 max-w-xl text-sm leading-6 text-muted-foreground"
              style={{ animationDelay: "0.36s" }}
            >
              {ar
                ? "هنراجع وضعك الحالي، وخلال يوم عمل واحد توصلك نقطة البداية وأول حاجة محتاجة تتصلح — من غير التزام بباقة."
                : "The diagnostic reviews your current picture. Within one business day you get the starting point and the first fix — no package commitment."}
            </p>
            <p className="hero-fade mt-2 text-sm font-semibold" style={{ animationDelay: "0.4s" }}>
              <span dir="ltr" className="bidi-num text-primary">
                +121
              </span>{" "}
              {ar ? "حملة نفّذناها" : "campaigns run"}
              <span aria-hidden className="mx-2 text-primary">
                ·
              </span>
              <span dir="ltr" className="bidi-num text-primary">
                +95
              </span>{" "}
              {ar ? "عميل عملنا معه" : "clients served"}
              <span aria-hidden className="mx-2 hidden text-primary sm:inline">
                ·
              </span>
              <span className="hidden font-normal text-muted-foreground sm:inline">{markets}</span>
            </p>
          </div>

          <div
            className="case-file-tabs"
            role="tablist"
            aria-label={ar ? "مراحل العمل: هوية، محتوى، نمو" : "How we work: identity, content, growth"}
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch") setPaused(true);
            }}
            onPointerLeave={() => setPaused(false)}
          >
            {sheets.map((sheet, index) => tabButton(sheet, index, "hero"))}
            <button
              type="button"
              aria-pressed={paused}
              aria-label={
                paused
                  ? ar
                    ? "تشغيل تدوير المراحل"
                    : "Play stage rotation"
                  : ar
                    ? "إيقاف تدوير المراحل"
                    : "Pause stage rotation"
              }
              onClick={() => setPaused((v) => !v)}
              className="case-file-pause"
            >
              {paused ? (
                <Play aria-hidden className="size-5" />
              ) : (
                <Pause aria-hidden className="size-5" />
              )}
            </button>
          </div>

          <img
            src="https://media.triovibe.agency/site/v2/brand/detective-gun.webp"
            alt=""
            aria-hidden
            width={512}
            height={711}
            draggable={false}
            loading="eager"
            decoding="async"
            className="case-file-detective"
          />
          <p aria-hidden className="case-file-stamp">
            {ar ? "فُتحت القضية" : "Case opened"}
            <span dir="ltr">TV — 2026</span>
          </p>
          <p aria-hidden dir="ltr" className="case-file-ref">
            REF TV-2026-001
          </p>
        </div>

        {/* Open the file: the active stage as a sheet, same state as hero. */}
        <Reveal className="case-open">
          <p className="eyebrow">{ar ? "الملف · ثلاث تبويبات" : "The file · Three tabs"}</p>
          <h2 className="case-open-title">
            {ar ? (
              <>
                افتح <span className="text-primary">الملف.</span>
              </>
            ) : (
              <>
                Open <span className="text-primary">the file.</span>
              </>
            )}
          </h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
            {ar ? "اسحب تبويب. كل ملف فيه أوراقه الخاصة." : "Pull a tab. Each folder holds its own sheets."}
          </p>
          <div className="case-sheet-tabs" role="tablist" aria-label={ar ? "أوراق الملف" : "File sheets"}>
            {sheets.map((sheet, index) => tabButton(sheet, index, "sheet"))}
          </div>
          <article key={stage} className="case-sheet" aria-live="polite">
            <header className="case-sheet-head">
              <p>{active.sheet}</p>
              <p dir="ltr">REF 0{stage + 1}</p>
            </header>
            <h3 className="case-sheet-title">{active.title}</h3>
            {stage === 0 ? (
              <>
                <div aria-hidden className="case-sheet-swatches">
                  <span className="bg-primary" />
                  <span className="bg-black" />
                  <span className="bg-foreground" />
                  <span className="bg-accent" />
                </div>
                <div aria-hidden className="case-sheet-type">
                  <p><strong>Aa</strong><span>{ar ? "عرض" : "Display"}</span><span dir="ltr">40 / 44</span></p>
                  <p><strong>Aa</strong><span>{ar ? "عنوان" : "Heading"}</span><span dir="ltr">22 / 28</span></p>
                  <p><strong>Aa</strong><span>{ar ? "نص" : "Body"}</span><span dir="ltr">13 / 20</span></p>
                </div>
              </>
            ) : stage === 1 ? (
              <div aria-hidden className="case-sheet-calendar">
                {Array.from({ length: 21 }, (_, i) => (
                  <span key={i} className={[1, 4, 8, 11, 15, 18].includes(i) ? "is-on" : ""} />
                ))}
              </div>
            ) : (
              <div aria-hidden className="case-sheet-bars">
                <p><span>{ar ? "حملات" : "Campaigns"}</span><i style={{ width: "92%" }} /><strong dir="ltr">+121</strong></p>
                <p><span>{ar ? "عملاء" : "Clients"}</span><i style={{ width: "74%" }} /><strong dir="ltr">+95</strong></p>
                <p><span>{ar ? "سنوات" : "Years"}</span><i style={{ width: "38%" }} /><strong dir="ltr">+04</strong></p>
              </div>
            )}
            <ul className="case-sheet-rows">
              {active.rows.map((row) => (
                <li key={row.text}>
                  <span className={`case-sheet-check ${row.done ? "is-done" : ""}`}>
                    {row.done ? <Check aria-hidden className="size-3.5" /> : null}
                  </span>
                  <span className="flex-1">{row.text}</span>
                  <span className="text-muted-foreground">{row.state}</span>
                </li>
              ))}
            </ul>
            <footer className="case-sheet-foot">
              <p className="eyebrow">{ar ? "دليل الصوت" : "Voice guide"}</p>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{active.note}</p>
              <p className="case-sheet-count">
                <span dir="ltr">0{stage + 1}</span> · {active.label}
                <span>{ar ? "4 أوراق" : "4 sheets"}</span>
              </p>
            </footer>
          </article>
          <div aria-hidden className="case-open-dots">
            {sheets.map((sheet, index) => (
              <span key={sheet.label} className={index === stage ? "is-active" : ""} />
            ))}
            <span className="case-open-swipe">{ar ? "اسحب للتبويب التالي" : "Swipe for the next tab"}</span>
          </div>
          <a
            href="#proof"
            className="mt-4 hidden min-h-11 items-center justify-center gap-3 px-4 text-xs uppercase ltr:tracking-[0.14em] text-muted-foreground sm:flex"
          >
            <ArrowDown aria-hidden className="size-4 text-primary" />
            {ar ? "مرّر إلى النتائج" : "Scroll to the proof"}
          </a>
        </Reveal>
      </div>
    </section>
  );
}
