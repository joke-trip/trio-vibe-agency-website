import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import type { ContactSettings, Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { Cta } from "@/components/ui/cta";
import { MafiaIcon, MafiaSeal, type MafiaIconName } from "@/components/ui/mafia-icons";
import { contactHref } from "@/lib/contact-prefill";
import { trackEvent } from "@/lib/analytics";

// Cinematic palazzo hero — Italian mafia luxury, invented from the
// identity itself: overcoats, cigar ember, opulence. No folder, no case
// file, no family table, no photograph: the composition is pure
// typography inside a tall palazzo arch, colonnade hairlines behind it,
// a giant outlined monogram, rising cigar-ember sparks and the three
// codes of the house (identity / content / growth) as roman-numeral
// pillars along the base. H1, eyebrow and sub still come from CMS so
// SEO copy never changes; CTA links/labels/tracking are unchanged.
// Motion is one orchestrated entrance (arch draws open, headline lines
// rise through masks, pillars settle) plus slow ambient ember drift —
// transform/opacity only, paused off-screen or in a hidden tab, and
// fully static under reduced motion or without JS.
const STAGE_MS = 4200;
const EMBERS = [
  { start: "8%", size: 5, delay: "0s", dur: "11s", drift: "26px" },
  { start: "22%", size: 3, delay: "2.4s", dur: "13s", drift: "-18px" },
  { start: "47%", size: 4, delay: "1.2s", dur: "10s", drift: "20px" },
  { start: "68%", size: 3, delay: "3.6s", dur: "14s", drift: "-24px" },
  { start: "84%", size: 5, delay: "0.8s", dur: "12s", drift: "16px" },
  { start: "93%", size: 3, delay: "5s", dur: "15s", drift: "-14px" },
] as const;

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
  const inView = useInView(ref, { amount: 0.2 });
  const [stage, setStage] = useState(0);
  const [paused, setPaused] = useState(false);
  const lines = localized(section, "headline", lang)
    .split(". ")
    .map((line, index, all) => (index < all.length - 1 ? `${line}.` : line));
  const codes: { numeral: string; icon: MafiaIconName; label: string; line: string }[] = ar
    ? [
        { numeral: "I", icon: "signet-ring", label: "هوية", line: "حضور يتلبس زي البالطو المفصّل: مقاسه مظبوط، وهيبته قبل كلامه." },
        { numeral: "II", icon: "cigar", label: "محتوى", line: "كلام يتشاف ويتفتكر، يولّع بهدوء ويسيب أثره في المكان." },
        { numeral: "III", icon: "chess-queen", label: "نمو", line: "حركات محسوبة على الرقعة، وكل حركة برقم تقدر تقيسه." },
      ]
    : [
        { numeral: "I", icon: "signet-ring", label: "Identity", line: "Presence cut like a tailored overcoat — exact fit, authority before words." },
        { numeral: "II", icon: "cigar", label: "Content", line: "Work that gets seen and remembered, lit slow and lingering in the room." },
        { numeral: "III", icon: "chess-queen", label: "Growth", line: "Calculated moves on the board, every move carrying a number you can measure." },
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
    const id = setInterval(() => setStage((s) => (s + 1) % codes.length), STAGE_MS);
    return () => clearInterval(id);
  }, [reduced, paused, inView, stage, codes.length]);

  return (
    <section
      ref={ref}
      id="top"
      className="cine-hero relative overflow-x-clip"
      data-hero-paused={paused || !inView ? "true" : undefined}
    >
      {/* Palazzo backdrop: colonnade hairlines, ember glow, the arch,
          outlined monogram and rising cigar sparks. All CSS/SVG. */}
      <div aria-hidden className="cine-backdrop">
        <img src="/mafia/don-7-800.svg" srcSet="/mafia/don-7-480.svg 480w, /mafia/don-7-800.svg 800w, /mafia/don-7-1200.svg 1200w" sizes="100vw" alt="" width={1284} height={1284} loading="eager" fetchPriority="high" decoding="async" className="cine-hero-photo" />
        <span className="cine-colonnade" />
        <span className="cine-glow" />
        <span className="cine-arch">
          <span className="cine-arch-inner" />
          <span className="cine-arch-keystone">
            <MafiaIcon name="rose" size={30} />
          </span>
        </span>
        <span className="cine-monogram" dir="ltr">
          TV
        </span>
        {EMBERS.map((ember) => (
          <span
            key={ember.start}
            className="cine-ember"
            style={
              {
                insetInlineStart: ember.start,
                width: ember.size,
                height: ember.size,
                animationDelay: ember.delay,
                animationDuration: ember.dur,
                "--ember-drift": ember.drift,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <span aria-hidden className="cine-side" dir="ltr">
        Trio Vibe — Egypt · Saudi Arabia · UAE
      </span>

      <div className="container-site cine-inner">
        <p className="cine-eyebrow cine-rise" style={{ animationDelay: "0.05s" }}>
          <MafiaSeal name="laurel" size={19} />
          <span>{localized(section, "eyebrow", lang)}</span>
          <span aria-hidden className="cine-eyebrow-rule" />
          <span className="cine-eyebrow-note">
            {ar ? "بالطو مفصّل · سيجار مولّع · حضور ما يتنسيش" : "Tailored overcoat · Lit cigar · Unforgettable presence"}
          </span>
        </p>

        <h1 className="cine-h1">
          {lines.map((line, index) => (
            <span key={line} className="cine-h1-mask">
              <span
                className={`cine-h1-line ${index === lines.length - 1 ? "cine-h1-accent" : ""}`}
                style={{ animationDelay: `${0.16 + index * 0.12}s` }}
              >
                {line}
              </span>
            </span>
          ))}
        </h1>

        <div className="cine-lower">
          <p className="cine-sub cine-rise" style={{ animationDelay: "0.42s" }}>
            {localized(section, "sub", lang)}
          </p>
          <div className="cine-ctas cine-rise" style={{ animationDelay: "0.44s" }}>
            <Cta
              href={contactHref(lang, { intent: "diagnostic" })}
              onClick={() => trackEvent("diagnostic_click", { location: "hero" })}
              className="cine-cta"
            >
              {ar ? "احجز تشخيص تسويقي" : "Book a marketing diagnostic"}
            </Cta>
            <Cta href={`/${lang}/work`} secondary className="cine-cta">
              {ar ? "شوف أعمالنا" : "View our work"}
            </Cta>
          </div>
        </div>

        {/* The three codes of the house — roman pillars, auto-cycling,
            pause on hover/focus, static under reduced motion. */}
        <ol
          className="cine-codes cine-rise"
          style={{ animationDelay: "0.48s" }}
          aria-label={ar ? "أكواد الدار: هوية، محتوى، نمو" : "The codes of the house: identity, content, growth"}
          onPointerEnter={(e) => {
            if (e.pointerType !== "touch") setPaused(true);
          }}
          onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
          }}
        >
          {codes.map((code, index) => (
            <li key={code.numeral}>
              <button
                type="button"
                aria-pressed={index === stage}
                onClick={() => setStage(index)}
                className={index === stage ? "is-active" : undefined}
              >
                <span className="cine-code-top">
                  <span className="cine-code-numeral" dir="ltr">
                    {code.numeral}
                  </span>
                  <MafiaIcon name={code.icon} size={22} className="cine-code-icon" />
                </span>
                <strong>{code.label}</strong>
                <span className="cine-code-line">{code.line}</span>
                {index === stage && !reduced && !paused && inView ? (
                  <i
                    key={`bar-${stage}`}
                    aria-hidden
                    className="cine-code-bar"
                    style={{ animationDuration: `${STAGE_MS}ms` }}
                  />
                ) : null}
              </button>
            </li>
          ))}
        </ol>

        <p aria-hidden className="cine-scroll">
          <span>{ar ? "انزل" : "Scroll"}</span>
          <i />
        </p>
      </div>
    </section>
  );
}
