import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { PendingSkeleton } from "@/components/ui/pending-skeleton";

import { routeTree } from "./routeTree.gen";

// Scroll restoration must key on the history entry, not the URL: the
// router's default falls back to href, so pushing a footer link to a
// page visited earlier restored that page's old scroll position (near
// its footer) instead of starting at the top. A fresh push gets a new
// __TSR_key (no cache entry -> top), back/forward reuse the entry's
// key (position restored), and hash navigations keep router handling.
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
    defaultPendingMs: 450,
    defaultPendingMinMs: 0,
  });

  return router;
};
