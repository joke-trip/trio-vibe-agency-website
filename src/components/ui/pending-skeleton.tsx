import { createElement } from "react";
import { LOGO_DATA_URI } from "@/lib/logo-data";

// Instant, calm pending state: skeleton blocks in brand colors instead of a
// blank page while the next route loads. It mounts only after
// defaultPendingMs, by which point the navigation is committed to
// happening. It is a fixed overlay covering the viewport: the shell
// can commit before the page content, and an in-flow skeleton would
// collapse the long document so a switch from deep scroll paints the
// incoming footer at the old offset. The overlay hides that lane
// entirely and never touches scroll — restoration at commit stays
// the only scroller (push to top, Back to the saved position).
export function PendingSkeleton() {
  return createElement(
    "main",
    {
      className: "fixed inset-0 z-40 overflow-hidden bg-background",
      "aria-busy": "true",
      "aria-label": "Trio Vibe",
    },
    createElement(
      "div",
      { className: "container-site pt-28 pb-16" },
      createElement(
        "div",
        { className: "pending-brand", dir: "ltr" },
        createElement("img", {
          className: "pending-logo",
          src: LOGO_DATA_URI,
          alt: "",
          width: 560,
          height: 150,
        }),
        createElement("span", { className: "pending-bar" }, createElement("i")),
      ),
      createElement("div", { className: "skeleton h-5 w-32 rounded-full" }),
      createElement("div", { className: "skeleton mt-6 h-12 w-2/3 max-w-xl rounded-2xl" }),
      createElement(
        "div",
        { className: "mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3" },
        ...Array.from({ length: 6 }, (_, i) =>
          createElement("div", { key: i, className: "skeleton aspect-[4/3] rounded-2xl" }),
        ),
      ),
    ),
  );
}
