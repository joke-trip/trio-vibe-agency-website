import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { supabase } = await import("@/integrations/supabase/client");
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
  },
  component: () => <Outlet />,
  head: () => ({
    meta: [
      { title: "Content editor — Trio Vibe" },
      { name: "robots", content: "noindex,nofollow,noarchive" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
