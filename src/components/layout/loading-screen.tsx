import { useEffect, useState } from "react";

// Cinematic brand intro, once per session: logo rises out of a mask with an
// orange flare, progress bar + percentage, then the curtain lifts. Short
// (~1s) and fully disabled for reduced motion.
let introStarted = false;

export function LoadingScreen({ logoUrl }: { logoUrl: string }) {
  const [show, setShow] = useState(false);
  const [pct, setPct] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Once per browser session: client-side navigation and language
    // switches remount the layout, they must not replay the intro.
    if (introStarted) return;
    try {
      if (sessionStorage.getItem("tv-intro-seen")) return;
      sessionStorage.setItem("tv-intro-seen", "1");
    } catch { /* storage unavailable: show once for this mount */ }
    introStarted = true;
    setShow(true);
    const start = performance.now();
    let frame = 0;
    const tick = (t: number) => {
      const p = Math.min(100, Math.round(((t - start) / 900) * 100));
      setPct(p);
      if (p < 100) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const timer = setTimeout(() => setShow(false), 1150);
    return () => { cancelAnimationFrame(frame); void timer; };
  }, []);
  if (!show) return null;
  return (
    <div className="loading-screen" aria-hidden="true">
      <span className="loading-halo" />
      <span className="loading-inner">{logoUrl ? <img src={logoUrl} alt="" /> : <span className="font-display text-4xl font-bold text-primary">Trio Vibe</span>}<span className="loading-flare" /></span>
      <span className="loading-pct">{pct}%</span>
      <span className="loading-bar"><i /></span>
    </div>
  );
}
