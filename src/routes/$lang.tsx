import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { getShellContent } from "@/lib/shell.functions";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Analytics } from "@/components/layout/analytics";

export const Route = createFileRoute("/$lang")({
  beforeLoad: ({ params }) => { if (params.lang !== "en" && params.lang !== "ar") throw notFound(); },
  loader: ({ params }) => getShellContent({ data: { lang: params.lang as "en" | "ar" } }),
  component: LanguageLayout,
});

function LanguageLayout() {
  const shell = Route.useLoaderData();
  return <><Analytics settings={shell.analytics} /><SiteHeader shell={shell} /><Outlet /><SiteFooter shell={shell} /></>;
}
