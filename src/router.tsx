import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { PendingSkeleton } from "@/components/ui/pending-skeleton";

import { routeTree } from "./routeTree.gen";

// Scroll restoration keys on the history entry, not the URL: a fresh
// push gets a new __TSR_key (no cache entry -> top, even for a page
// visited earlier), back/forward reuse the entry's key (position
// restored), and hash navigations keep router handling. The href
// fallback only covers a location with no entry key yet (SSR/initial).
// This keying alone did not stop footer links landing at the new
// page's footer: that was a still-running Lenis wheel glide overriding
// the router's native scrollTo, fixed by stopLenisInertia() at the
// navigation boundaries in the root route (see lib/smooth-scroll.ts).
export const scrollRestorationKey = (location: { href: string; state: { __TSR_key?: string } }) =>
  location.state.__TSR_key ?? location.href;

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    getScrollRestorationKey: scrollRestorationKey,
    // Instant, not the CSS smooth behaviour: a smooth glide to the top
    // of a long page was interrupted by the incoming page's layout and
    // left footer navigations stranded mid-page on iPhone.
    scrollRestorationBehavior: "instant" as ScrollBehavior,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
    defaultPreload: "intent",
    defaultPendingComponent: PendingSkeleton,
    // Keep the previous (coherent) page painted through ordinary
    // loader latency; the skeleton is for genuinely slow loads only,
    // so a language switch never flashes a mixed pending state.
    defaultPendingMs: 800,
    defaultPendingMinMs: 0,
  });

  return router;
};
