import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { createElement } from "react";
import { LOGO_DATA_URI } from "@/lib/logo-data";

// Instant, calm pending state: skeleton blocks in brand colors instead of a
// blank page while the next route loads.
function PendingSkeleton() {
  return createElement("main", { className: "container-site pt-28 pb-16", "aria-busy": "true", "aria-label": "Loading" },
    createElement("div", { className: "pending-brand", dir: "ltr" },
      createElement("img", { className: "pending-logo", src: LOGO_DATA_URI, alt: "", width: 560, height: 166 }),
      createElement("span", { className: "pending-bar" }, createElement("i"))),
    createElement("div", { className: "skeleton h-5 w-32 rounded-full" }),
    createElement("div", { className: "skeleton mt-6 h-12 w-2/3 max-w-xl rounded-2xl" }),
    createElement("div", { className: "mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3" },
      ...Array.from({ length: 6 }, (_, i) => createElement("div", { key: i, className: "skeleton aspect-[4/3] rounded-2xl" }))));
}
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
    defaultPreload: "intent",
    defaultPendingComponent: PendingSkeleton,
    defaultPendingMs: 120,
    defaultPendingMinMs: 250,
  });

  return router;
};
