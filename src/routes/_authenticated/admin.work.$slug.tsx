import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { getAdminData, getAdminSession } from "@/admin/admin.functions";
import { MfaSetup } from "@/admin/mfa-setup";
import { TableEditor } from "@/admin/table-editor";
import type { AdminRow, AdminTable } from "@/admin/registry";

// One case at a time: details, chapters, steps and gallery, without scrolling a
// flat list of 459 gallery images.
const TABS = [
  { key: "work_cases", label: "Details" },
  { key: "work_case_sections", label: "Chapters" },
  { key: "work_case_steps", label: "Steps" },
  { key: "work_case_gallery", label: "Gallery" },
] as const;

export const Route = createFileRoute("/_authenticated/admin/work/$slug")({
  loader: async ({ params }) => {
    const session = await getAdminSession();
    if (session.aal !== "aal2") return { session, slug: params.slug, rows: {} as Record<string, AdminRow[]> };
    const loaded = await Promise.all(TABS.map((tab) => getAdminData({ data: { table: tab.key, caseSlug: params.slug } })));
    const rows: Record<string, AdminRow[]> = {};
    TABS.forEach((tab, index) => { rows[tab.key] = (loaded[index]?.rows ?? []) as AdminRow[]; });
    return { session, slug: params.slug, rows };
  },
  component: CaseEditor,
  head: () => ({ meta: [{ title: "Case editor — Trio Vibe" }, { name: "robots", content: "noindex,nofollow,noarchive" }] }),
});

function CaseEditor() {
  const data = Route.useLoaderData();
  const [tab, setTab] = useState<AdminTable>("work_cases");
  if (data.session.aal !== "aal2") return <MfaSetup />;
  const rows = data.rows[tab] ?? [];
  return <main className="min-h-screen bg-background">
    <header className="border-b border-border"><div className="container-site flex flex-wrap items-center justify-between gap-4 py-5">
      <div>
        <Link to="/admin" className="font-display text-2xl text-primary">Trio Vibe</Link>
        <p className="mt-1 text-xs text-muted-foreground">Case editor · {data.slug}</p>
      </div>
      <div className="flex gap-3">
        <Link to="/$lang/work/case/$slug" params={{ lang: "en", slug: data.slug }} target="_blank" className="rounded-full border border-border px-4 py-2 text-xs">View page</Link>
        <Link to="/admin" className="rounded-full border border-border px-4 py-2 text-xs">All collections</Link>
      </div>
    </div></header>
    <div className="container-site py-8">
      <nav className="flex flex-wrap gap-2" aria-label="Case sections">
        {TABS.map((item) => <button key={item.key} type="button" onClick={() => setTab(item.key)} aria-pressed={tab === item.key} className={`rounded-full px-4 py-2 text-sm ${tab === item.key ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground"}`}>{item.label}</button>)}
      </nav>
      <section className="mt-6"><TableEditor key={tab} table={tab} initialRows={rows} onChanged={() => undefined} /></section>
    </div>
  </main>;
}
