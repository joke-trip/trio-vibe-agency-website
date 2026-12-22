import { useEffect, useState } from "react";
import { LOGO_DATA_URI } from "@/lib/logo-data";

// Short branded intro (reference-style loading presentation, Trio's own
// logo/tagline). Non-blocking: content renders underneath, the cover
// fades within 0.9s, is pointer-events-none after fade, skipped entirely
// under prefers-reduced-motion, and shown once per session.
export function IntroLoader({ lang }: { lang: "en" | "ar" }) {
  const [gone, setGone] = useState(true);
  useEffect(() => {
    try {
      if (sessionStorage.getItem("tv-intro")) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      sessionStorage.setItem("tv-intro", "1");
    } catch {
      return;
    }
    setGone(false);
    const t = setTimeout(() => setGone(true), 900);
    return () => clearTimeout(t);
  }, []);
  if (gone) return null;
  return (
    <div className="intro-cover" aria-hidden="true">
      <img src={LOGO_DATA_URI} alt="" width={220} height={59} className="intro-logo" />
      <p className="intro-tag" dir="ltr">
        you imagine, we creat
      </p>
      <span className="intro-bar">
        <span />
      </span>
      <span className="sr-only">{lang === "ar" ? "جارٍ التحميل" : "Loading"}</span>
    </div>
  );
}
