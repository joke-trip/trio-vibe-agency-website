// Run `arm` once hydration has settled, for observers that mutate SSR
// nodes (data-anim-offscreen toggles): mutating a not-yet-hydrated
// lazy-route subtree is a React hydration mismatch, and neither a
// fixed timer nor window load guarantees the lazy route tree has
// hydrated (slow phones; dev, where routes hydrate unbundled).
// Hydration itself mutates the DOM, so arm after load plus a quiet
// period with no mutations; a hard cap keeps the pause behaviour
// from never starting on pages with perpetual DOM churn.
export function armAfterHydration(arm: () => void): () => void {
  let quietTimer = 0;
  let capTimer = 0;
  let observer: MutationObserver | null = null;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    observer?.disconnect();
    if (quietTimer) window.clearTimeout(quietTimer);
    if (capTimer) window.clearTimeout(capTimer);
    arm();
  };
  const restartQuiet = () => {
    if (quietTimer) window.clearTimeout(quietTimer);
    quietTimer = window.setTimeout(finish, 700);
  };
  const start = () => {
    observer = new MutationObserver(restartQuiet);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });
    capTimer = window.setTimeout(finish, 6000);
    restartQuiet();
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
  return () => {
    done = true;
    window.removeEventListener("load", start);
    observer?.disconnect();
    if (quietTimer) window.clearTimeout(quietTimer);
    if (capTimer) window.clearTimeout(capTimer);
  };
}
