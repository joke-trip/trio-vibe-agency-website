import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { getRedirect } from "@/lib/seo.functions";

export const Route = createFileRoute("/$")({
  loader: async ({ location }) => {
    const match = await getRedirect({ data: { path: location.pathname } });
    if (match) throw redirect({ href: match.new_path, code: match.status_code as 301 | 302 | 307 | 308 });
    throw notFound();
  },
  head: ({ match }) => {
    const ar = (match as { pathname?: string }).pathname?.startsWith("/ar");
    return { meta: [{ title: ar ? "الصفحة غير موجودة — Trio Vibe" : "Page not found — Trio Vibe" }, { name: "robots", content: "noindex" }, { name: "twitter:card", content: "summary_large_image" }] };
  },
});
