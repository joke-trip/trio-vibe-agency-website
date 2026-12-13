import { createFileRoute, Outlet } from "@tanstack/react-router";

// Layout route: renders the insights index ($lang.insights.index.tsx) and
// article pages ($lang.insights.$slug.tsx) through the Outlet.
export const Route = createFileRoute("/$lang/insights")({
  component: () => <Outlet />,
});
