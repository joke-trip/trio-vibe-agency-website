import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import type { Lang } from "@/lib/content.types";

/**
 * Gang cinematic motion (branch gang-cinematic-motion-preview).
 * Own implementation of free-technique classes (particle embers,
 * scroll-linked text highlight, pointer magic cards) — no copied
 * component code or third-party content. Black/orange #DC7725 only.
 */

/** Sharp rising embers on canvas: small bright points, no brown fog. */
export function EmberCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    type P = { x: number; y: number; r: number; vy: number; vx: number; a: number; tw: number };
    let parts: P[] = [];
    const seed = () => {
      const count = Math.min(90, Math.max(36, Math.round((w * h) / 22000)));
      parts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.6 + Math.random() * 1.7,
        vy: 0.12 + Math.random() * 0.45,
        vx: (Math.random() - 0.5) * 0.18,
        a: 0.25 + Math.random() * 0.75,
        tw: Math.random() * Math.PI * 2,
      }));
    };
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const dt = Math.min(50, now - last) / 16.7;
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y -= p.vy * dt;
        p.x += (p.vx + Math.sin(now / 900 + p.tw) * 0.08) * dt;
        if (p.y < -4) {
          p.y = h + 4;
          p.x = Math.random() * w;
        }
        if (p.x < -4) p.x = w + 4;
        if (p.x > w + 4) p.x = -4;
        const flicker = 0.65 + 0.35 * Math.sin(now / 260 + p.tw * 3);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220,119,37,${(p.a * flicker).toFixed(3)})`;
        ctx.shadowColor = "rgba(220,119,37,0.9)";
        ctx.shadowBlur = p.r > 1.6 ? 7 : 3;
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    };
    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="gang-embers" />;
}

function HighlightWord({
  word,
  progress,
  range,
  accent,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  accent: boolean;
}) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <motion.span style={{ opacity, y }} className={`inline-block ${accent ? "text-primary" : ""}`}>
      {word}&nbsp;
    </motion.span>
  );
}

/** Manifesto words light up as the visitor scrolls (Codrops class). */
export function GangManifesto({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const text =
    lang === "en"
      ? "We do not chase views. We build identity, content and campaigns that turn attention into customers — measured, in numbers, every month."
      : "إحنا مش بنجري ورا المشاهدات. بنبني هوية ومحتوى وحملات تحوّل الانتباه لعملاء — وكل حاجة بتتقاس بالأرقام، كل شهر.";
  const words = text.split(" ");
  const accentAt = lang === "en" ? new Set([12, 13]) : new Set([11, 12]);
  return (
    <section
      ref={ref}
      className="container-site gang-manifesto"
      aria-label={lang === "en" ? "How the gang works" : "إزاي العصابة بتشتغل"}
    >
      <p className="eyebrow">{lang === "en" ? "The gang's word" : "كلمة العصابة"}</p>
      <p className="gang-manifesto-text">
        {reduced
          ? text
          : words.map((word, i) => (
              <HighlightWord
                key={`${word}-${i}`}
                word={word}
                progress={scrollYProgress}
                range={[i / words.length, (i + 1) / words.length]}
                accent={accentAt.has(i)}
              />
            ))}
      </p>
    </section>
  );
}

/** Sector/country marquee strip (React Bits marquee class, own CSS). */
export function GangMarquee({ lang }: { lang: Lang }) {
  const items =
    lang === "en"
      ? ["Clinics", "Beauty", "E-commerce", "Services", "Egypt", "Saudi Arabia", "UAE"]
      : ["عيادات", "تجميل", "تجارة إلكترونية", "خدمات", "مصر", "السعودية", "الإمارات"];
  const row = [...items, ...items];
  return (
    <div className="gang-marquee" aria-hidden>
      <div className="gang-marquee-track">
        {row.map((item, i) => (
          <span key={`${item}-${i}`}>
            {item} <b>◆</b>
          </span>
        ))}
      </div>
    </div>
  );
}
