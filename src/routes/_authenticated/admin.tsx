import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getAdminData } from "@/admin/admin.functions";
import { tableNames, registry } from "@/admin/registry";
import type { AdminRow, AdminTable } from "@/admin/registry";
import { TableEditor } from "@/admin/table-editor";
import { MediaLibrary } from "@/admin/media-library";
import { MfaSetup } from "@/admin/mfa-setup";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  loader: async () => (await import("@/admin/admin.functions")).getAdminSession(),
  component: AdminPage,
  head: () => ({
    meta: [
      { title: "Content editor — Trio Vibe" },
      { name: "description", content: "Protected Trio Vibe content management." },
      { name: "robots", content: "noindex,nofollow,noarchive" },
      { property: "og:title", content: "Content editor — Trio Vibe" },
      { property: "og:description", content: "Protected content management." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
function AdminPage() {
  const session = Route.useLoaderData();
  const router = useRouter();
  const load = useServerFn(getAdminData);
  const [table, setTable] = useState<AdminTable>("sections");
  const [rows, setRows] = useState<AdminRow[]>([]);
  const [loadedTable, setLoadedTable] = useState<AdminTable | null>(null);
  const [error, setError] = useState("");
  const [truncated, setTruncated] = useState(false);
  if (session.aal !== "aal2") return <MfaSetup />;
  const open = async (next: AdminTable) => {
    setTable(next);
    setError("");
    try {
      const result = await load({ data: { table: next } });
      setRows(result.rows as AdminRow[]);
      setTruncated(Boolean(result.truncated));
      setLoadedTable(next);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load this collection.");
      setRows([]);
      setLoadedTable(next);
    }
  };
  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container-site flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <a href="/en" className="font-display text-2xl text-primary">
              Trio Vibe
            </a>
            <p className="mt-1 text-xs text-muted-foreground">Content editor · {session.email}</p>
          </div>
          <div className="flex gap-3">
            <a
              href="/en"
              target="_blank"
              className="inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm btn-secondary"
            >
              View site
            </a>
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                await router.navigate({ to: "/auth" });
              }}
              className="inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm btn-secondary"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>
      <div className="container-site grid gap-8 py-8 lg:grid-cols-[240px_1fr]">
        <aside>
          <nav className="grid gap-2">
            {tableNames.map((name) => (
              <button
                key={name}
                onClick={() => open(name)}
                className={`min-h-11 rounded-xl px-4 py-2 text-start text-sm transition-colors duration-200 ${table === name ? "border border-[oklch(90%_0.06_70/0.55)] bg-[image:var(--gradient-cta)] font-semibold text-primary-foreground" : "border border-transparent text-muted-foreground hover:bg-card hover:text-foreground"}`}
              >
                {registry[name].label}
              </button>
            ))}
          </nav>
        </aside>
        <section>
          <h1 className="mb-6 font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">
            {registry[table].label}
          </h1>
          {table === "media" ? (
            <>
              <MediaLibrary />
              <details className="mt-10">
                <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-primary">
                  Edit media rows (alt text, section, visibility)
                </summary>
                <div className="mt-5">
                  {loadedTable !== table ? (
                    <button
                      onClick={() => open(table)}
                      className="inline-flex min-h-12 items-center rounded-full px-6 text-sm font-semibold btn-primary"
                    >
                      Load rows
                    </button>
                  ) : (
                    <TableEditor
                      key={table}
                      table={table}
                      initialRows={rows}
                      truncated={truncated}
                      onChanged={() => undefined}
                    />
                  )}
                </div>
              </details>
            </>
          ) : loadedTable !== table ? (
            <button
              onClick={() => open(table)}
              className="inline-flex min-h-12 items-center rounded-full px-6 text-sm font-semibold btn-primary"
            >
              Open collection
            </button>
          ) : (
            <TableEditor
              key={table}
              table={table}
              initialRows={rows}
              truncated={truncated}
              onChanged={() => undefined}
            />
          )}
          {error ? (
            <p role="alert" className="mt-5 text-sm text-primary">
              {error}
            </p>
          ) : null}
        </section>
      </div>
    </main>
  );
}
