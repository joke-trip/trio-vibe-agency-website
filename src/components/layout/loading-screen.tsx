import { useEffect, useState } from "react";

// Brand intro shows once per browser session — never again on navigation
// or language switch.
export function LoadingScreen({ logoUrl }: { logoUrl: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      if (sessionStorage.getItem("tv-intro-seen")) return;
      sessionStorage.setItem("tv-intro-seen", "1");
    } catch { /* storage unavailable: still show once */ }
    setShow(true);
    const timer = setTimeout(() => setShow(false), 1600);
    return () => clearTimeout(timer);
  }, []);
  if (!logoUrl || !show) return null;
  return <div className="loading-screen" aria-hidden="true"><span className="loading-halo" /><span className="loading-inner"><img src={logoUrl} alt="" /><span className="loading-flare" /></span></div>;
}
