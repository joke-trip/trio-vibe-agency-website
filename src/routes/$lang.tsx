import { createFileRoute, notFound, Outlet, redirect } from "@tanstack/react-router";
import { getShellContent } from "@/lib/shell.functions";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Analytics } from "@/components/layout/analytics";
import { WhatsAppFloat } from "@/components/layout/whatsapp-float";
import { SHORT_REDIRECTS } from "@/lib/short-redirects";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { IntroLoader } from "@/components/layout/intro-loader";

export const Route = createFileRoute("/$lang")({
  beforeLoad: ({ params }) => {
    const short = SHORT_REDIRECTS[`/${params.lang}`];
    if (short) throw redirect({ href: short, code: 301 });
    if (params.lang !== "en" && params.lang !== "ar") throw notFound();
  },
  loader: ({ params }) => getShellContent({ data: { lang: params.lang as "en" | "ar" } }),
  component: LanguageLayout,
});

function LanguageLayout() {
  const shell = Route.useLoaderData();
  return (
    <>
      <IntroLoader lang={shell.lang} />
      <ScrollProgress />
      <Analytics settings={shell.analytics} />
      <SiteHeader shell={shell} />
      <Outlet />
      <SiteFooter shell={shell} />
      <WhatsAppFloat phone={shell.contact.whatsapp || shell.contact.phone} lang={shell.lang} />
    </>
  );
}
