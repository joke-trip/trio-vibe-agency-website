import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import type { ContactSettings, Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { Cta } from "@/components/ui/cta";
import { contactHref } from "@/lib/contact-prefill";
import { trackEvent } from "@/lib/analytics";

// Hero = the reference folder, millimetre for millimetre: one case-file
// folder (tab tongue, client/status meta row, eyebrow, two-line headline,
// identity/content/growth line, pill CTAs with arrow discs, 01/02/03 tabs
// along the bottom on mobile, file index on desktop), the family man in
// the overcoat standing at the folder's lower corner (outside it on
// desktop), the rotated "Case opened" stamp and the REF line. Identity
// is the Italian family — overcoat, cigar-ember orange, luxury black —
// while the H1/eyebrow still come from CMS so SEO copy never changes.
// Entrance choreography mirrors the reference video: folder settles in
// with a slight rotation, meta/eyebrow/headline/sub/CTAs/tabs stagger up,
// the figure slides in last. Transform/opacity only; reduced motion and
// no-JS render everything visible.
const STAGE_MS = 4200;
export function Hero({
  section,
  lang,
}: {
  section: Tables<"sections">;
  media?: Media | undefined;
  lang: Lang;
  contact: ContactSettings;
}) {
  const ar = lang === "ar";
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { amount: 0.25 });
  const [stage, setStage] = useState(0);
  const [paused, setPaused] = useState(false);
  const lines = localized(section, "headline", lang)
    .split(". ")
    .map((line, index, all) => (index < all.length - 1 ? `${line}.` : line));
  const stages = ar
    ? [
        { n: "01", label: "هوية", index: "نظام الهوية", sheets: "4 شيتات" },
        { n: "02", label: "محتوى", index: "محرك المحتوى", sheets: "6 شيتات" },
        { n: "03", label: "نمو", index: "دفتر النمو", sheets: "5 شيتات" },
      ]
    : [
        { n: "01", label: "Identity", index: "Brand system", sheets: "4 sheets" },
        { n: "02", label: "Content", index: "Content engine", sheets: "6 sheets" },
        { n: "03", label: "Growth", index: "Growth ledger", sheets: "5 sheets" },
      ];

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
    if (reduced || paused || !inView) return;
    const id = setInterval(() => setStage((s) => (s + 1) % stages.length), STAGE_MS);
    return () => clearInterval(id);
  }, [reduced, paused, inView, stage, stages.length]);

  return (
    <section ref={ref} id="top" className="ref-hero relative overflow-x-clip">
      <div className="container-site">
        <div className="ref-folder">
          {/* Folder tab tongue */}
          <p className="ref-folder-tab">
            <span aria-hidden className="ref-dot" />
            {ar ? "ملف العيلة · رقم 2026-001" : "Case file · No. 2026—001"}
          </p>

          {/* Meta row: client / subject (desktop) / status */}
          <div className="ref-meta ref-rise" style={{ animationDelay: "0.08s" }}>
            <div>
              <span className="ref-meta-label">{ar ? "العميل" : "Client"}</span>
              <strong>[ {ar ? "مشروعك" : "your business"} ]</strong>
            </div>
            <div className="ref-meta-subject">
              <span className="ref-meta-label">{ar ? "الموضوع" : "Subject"}</span>
              <strong>{ar ? "هوية · محتوى · نمو" : "Identity · Content · Growth"}</strong>
            </div>
            <div>
              <span className="ref-meta-label">{ar ? "الحالة" : "Status"}</span>
              <strong className="ref-status">
                <span aria-hidden className="ref-dot" />
                {ar ? "مفتوح" : "Open"}
              </strong>
            </div>
          </div>

          <div className="ref-hero-body">
            <p className="ref-eyebrow ref-rise" style={{ animationDelay: "0.14s" }}>
              <span aria-hidden className="ref-eyebrow-rule" />
              {localized(section, "eyebrow", lang)}
            </p>
            <h1 className="ref-h1">
              {lines.map((line, index) => (
                <span key={line} className="ref-h1-mask">
                  <span
                    className={`ref-h1-line ${index === lines.length - 1 ? "headline-accent" : ""}`}
                    style={{ animationDelay: `${0.18 + index * 0.08}s` }}
                  >
                    {line}
                  </span>
                </span>
              ))}
            </h1>
            <p className="ref-sub ref-rise" style={{ animationDelay: "0.34s" }}>
              {ar ? (
                <>
                  هوية · محتوى · نمو <span>تقدر تقيسه</span>
                </>
              ) : (
                <>
                  Identity · Content · Growth <span>you can measure</span>
                </>
              )}
            </p>
            <div className="ref-ctas ref-rise" style={{ animationDelay: "0.4s" }}>
              <Cta
                href={contactHref(lang, { intent: "diagnostic" })}
                onClick={() => trackEvent("diagnostic_click", { location: "hero" })}
                className="ref-cta"
              >
                {ar ? "احجز تشخيص تسويقي" : "Book a marketing diagnostic"}
              </Cta>
              <Cta href={`/${lang}/work`} secondary className="ref-cta">
                {ar ? "شوف أعمالنا" : "View our work"}
              </Cta>
            </div>

            {/* File index — desktop only, right side of the folder */}
            <div className="ref-index ref-rise" style={{ animationDelay: "0.46s" }} aria-hidden>
              <p className="ref-index-title">{ar ? "فهرس الملف" : "File index"}</p>
              {stages.map((item, index) => (
                <p key={item.n} className={index === stage ? "is-active" : undefined}>
                  <span>
                    <b dir="ltr">{item.n}</b> {item.index}
                  </span>
                  <small>{item.sheets}</small>
                </p>
              ))}
            </div>
          </div>

          {/* 01/02/03 tabs along the folder bottom */}
          <ol
            className="ref-tabs ref-rise"
            style={{ animationDelay: "0.46s" }}
            aria-label={ar ? "كيف نعمل: هوية، محتوى، نمو" : "How we work: identity, content, growth"}
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch") setPaused(true);
            }}
            onPointerLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
            }}
          >
            {stages.map((item, index) => (
              <li key={item.n}>
                <button
                  type="button"
                  aria-pressed={index === stage}
                  onClick={() => setStage(index)}
                  className={index === stage ? "is-active" : undefined}
                >
                  <span dir="ltr">{item.n}</span>
                  <strong>{item.label}</strong>
                  {index === stage && !reduced && !paused ? (
                    <i key={`bar-${stage}`} aria-hidden className="ref-tab-bar" style={{ animationDuration: `${STAGE_MS}ms` }} />
                  ) : null}
                </button>
              </li>
            ))}
          </ol>

          {/* The family man: lower corner inside on mobile, outside the
              folder on desktop, mirrored in RTL. */}
          <img
            src="https://media.triovibe.agency/site/v2/brand/detective-gun.webp"
            alt=""
            aria-hidden
            width={512}
            height={711}
            draggable={false}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="ref-figure"
          />
          <span aria-hidden className="ref-stamp">
            {ar ? "الملف اتفتح" : "Case opened"}
            <small dir="ltr">TV — 2026</small>
          </span>
          <span aria-hidden className="ref-ref" dir="ltr">
            REF TV—2026—001{ar ? "" : " · FILED"}
          </span>
        </div>
      </div>
    </section>
  );
}
