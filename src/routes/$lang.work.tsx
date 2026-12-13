import { createFileRoute, Outlet } from "@tanstack/react-router";

// Layout route: renders the work index ($lang.work.index.tsx) and sector
// pages ($lang.work.$sector.tsx) through the Outlet.
export const Route = createFileRoute("/$lang/work")({
  component: () => <Outlet />,
});
