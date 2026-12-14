import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { importBuiltInContent, previewImport } from "./import.functions";

// One-time import of the built-in copy into the Phase B tables. Idempotent:
// it never updates a row, so a second run cannot undo an edit.
export function ImportPanel() {
  const preview = useServerFn(previewImport);
  const run = useServerFn(importBuiltInContent);
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    preview().then((value) => { if (live) setCounts(value as Record<string, number>); }).catch(() => undefined);
    return () => { live = false; };
  }, [preview]);

  const total = counts ? Object.values(counts).reduce((sum, value) => sum + value, 0) : 0;

  const start = async () => {
    setBusy(true); setError(""); setNotice("");
    try {
      const value = await run() as { results: { table: string; inserted: number }[] };
      setNotice(value.results.map((row) => `${row.table}: ${row.inserted}`).join(" · "));
    } catch (cause) {
      console.error("[import] failed:", cause);
      setError(cause instanceof Error ? cause.message : "The import failed.");
    } finally { setBusy(false); }
  };

  return <div className="mt-6 rounded-xl border border-border bg-card p-3 text-xs leading-5">
    <p className="font-semibold text-foreground">Import built-in content</p>
    <p className="mt-1 text-muted-foreground">{counts ? `${total} rows ready to copy: ${Object.entries(counts).map(([key, value]) => `${key} ${value}`).join(", ")}.` : "Checking how much content is ready."}</p>
    <button type="button" disabled={busy || !total} onClick={() => void start()} className="mt-3 w-full rounded-full border border-primary/40 px-3 py-2 text-xs text-primary disabled:opacity-50">{busy ? "Importing..." : "Import now"}</button>
    <p className="mt-2 text-muted-foreground">Runs once. Existing rows are never changed.</p>
    {notice ? <p role="status" className="mt-2 text-primary">{notice}</p> : null}
    {error ? <p role="alert" className="mt-2 text-primary">{error}</p> : null}
  </div>;
}
