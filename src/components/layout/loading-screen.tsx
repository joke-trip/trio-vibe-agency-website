import { useEffect, useState } from "react";
import { LOGO_DATA_URI } from "@/lib/logo-data";

// Cinematic brand intro, once per session: the real TRIOVIBE logo is
// revealed with an orange flare and glow, progress bar + percentage, then
// the curtain lifts. Short (~0.65s) and fully disabled for reduced motion.
// The SSR shell in __root.tsx renders the same markup so the logo is on
// screen before hydration; this component mirrors it for client use.
let introStarted = false;

export function LoadingScreen({ logoUrl = LOGO_DATA_URI }: { logoUrl?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Once per browser session: client-side navigation and language
    // switches remount the layout, they must not replay the intro.
    if (introStarted) return;
    try {
      if (sessionStorage.getItem("tv-intro-seen")) return;
      sessionStorage.setItem("tv-intro-seen", "1");
    } catch {
      /* storage unavailable: show once for this mount */
    }
    introStarted = true;
    setShow(true);
    const timer = setTimeout(() => setShow(false), 650);
    return () => clearTimeout(timer);
  }, []);
  if (!show) return null;
  return (
    <div className="loading-screen" aria-hidden="true" dir="ltr">
      <span className="loading-halo" />
      <span className="loading-inner">
        <img
          className="loading-logo"
          src={logoUrl || LOGO_DATA_URI} onError={(e) => { if (e.currentTarget.src !== LOGO_DATA_URI) e.currentTarget.src = LOGO_DATA_URI; }}
          alt="Trio Vibe"
          width="480"
          height="142"
          fetchPriority="low"
          decoding="async"
        />
        <span className="loading-flare" />
      </span>
      <span className="loading-bar">
        <i />
      </span>
    </div>
  );
}
