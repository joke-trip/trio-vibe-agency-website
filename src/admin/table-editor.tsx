import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import type { AdminField, AdminRow, AdminTable } from "./registry";
import { registry } from "./registry";
import { deleteAdminRow, reorderAdminRows, saveAdminRow } from "./admin.functions";

function rowTitle(row: AdminRow) {
  return String(
    row["title_en"] ??
      row["name_en"] ??
      row["headline_en"] ??
      row["key"] ??
      row["name"] ??
      row["question_en"] ??
      row["slug"] ??
      row["storage_path"] ??
      row["email"] ??
      row["old_path"] ??
      row.id,
  );
}
export function TableEditor({
  table,
  initialRows,
  truncated = false,
  onChanged,
}: {
  table: AdminTable;
  initialRows: AdminRow[];
  truncated?: boolean;
  onChanged: () => void;
}) {
  const [rows, setRows] = useState(initialRows);
  const [editing, setEditing] = useState<AdminRow | "new" | null>(null);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragged, setDragged] = useState<string | null>(null);
  const save = useServerFn(saveAdminRow);
  const remove = useServerFn(deleteAdminRow);
  const reorder = useServerFn(reorderAdminRows);
  const definition = registry[table];
  const fields = definition.fields as readonly AdminField[];
  const open = (row: AdminRow | "new") => {
    setEditing(row);
    setError("");
    const next: Record<string, unknown> = {};
    fields.forEach((field) => {
      next[field.key] =
        row === "new"
          ? field.kind === "boolean"
            ? field.key !== "most_chosen"
            : field.kind === "number"
              ? field.key === "sort_order" || field.required
                ? 0
                : ""
              : field.kind === "json"
                ? field.key.startsWith("features")
                  ? []
                  : field.key === "currency_by_market"
                    ? { EG: "EGP", SA: "SAR", AE: "AED" }
                    : {}
                : field.kind === "select"
                  ? field.required
                    ? (field.options?.[0] ?? "")
                    : ""
                  : ""
          : (row[field.key] ?? "");
    });
    setValues(next);
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const cleaned: Record<string, unknown> = {};
      for (const field of fields) {
        const value = values[field.key];
        if (field.kind === "json")
          cleaned[field.key] = typeof value === "string" ? JSON.parse(value) : value;
        else if (field.kind === "number")
          cleaned[field.key] =
            value === "" || value === undefined || value === null
              ? field.required || field.key === "sort_order"
                ? 0
                : null
              : Number(value);
        else if (!field.required && (value === "" || value === undefined))
          cleaned[field.key] = null;
        else cleaned[field.key] = value;
      }
      const saved = (await save({
        data: {
          table,
          id: editing === "new" ? null : editing !== null ? editing.id : null,
          values: cleaned,
        },
      })) as AdminRow;
      setRows((current) =>
        editing === "new"
          ? [saved, ...current]
          : current.map((row) => (row.id === saved.id ? saved : row)),
      );
      setEditing(null);
      onChanged();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save this row.");
    } finally {
      setBusy(false);
    }
  };
  const drop = async (targetId: string) => {
    if (!dragged || dragged === targetId) return;
    const next = [...rows];
    const from = next.findIndex((row) => row.id === dragged);
    const to = next.findIndex((row) => row.id === targetId);
    const [item] = next.splice(from, 1);
    if (!item) return;
    next.splice(to, 0, item);
    setRows(next);
    setDragged(null);
    try {
      await reorder({ data: { table, ids: next.map((row) => row.id) } });
      onChanged();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not reorder.");
    }
  };
  if (editing)
    return (
      <form onSubmit={submit} className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl">{editing === "new" ? "New row" : "Edit row"}</h2>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="inline-flex min-h-11 items-center rounded-full px-4 text-sm btn-secondary"
          >
            Cancel
          </button>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {fields.map((field) => (
            <Field
              key={field.key}
              field={field}
              value={values[field.key]}
              onChange={(value) => setValues((current) => ({ ...current, [field.key]: value }))}
            />
          ))}
        </div>
        {error ? (
          <p role="alert" className="mt-5 text-sm text-primary">
            {error}
          </p>
        ) : null}
        <button
          disabled={busy}
          className="mt-7 inline-flex min-h-12 items-center rounded-full px-6 text-sm font-semibold btn-primary"
        >
          {busy ? "Saving…" : "Save"}
        </button>
      </form>
    );
  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {rows.length} rows{definition.sort ? " · drag to reorder" : ""}
        </p>
        {table !== "contact_submissions" ? (
          <button
            onClick={() => open("new")}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold btn-primary"
          >
            <Plus className="size-4" /> Add
          </button>
        ) : null}
      </div>
      {truncated ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-primary/40 bg-card p-4 text-sm text-primary"
        >
          Showing the first {initialRows.length} rows only — this collection has more. Older rows
          beyond the limit are not loaded here; narrow the collection in the database before editing
          or reordering.
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mb-4 text-sm text-primary">
          {error}
        </p>
      ) : null}
      <div className="overflow-hidden rounded-xl border border-border">
        {rows.map((row) => (
          <div
            key={row.id}
            draggable={definition.sort}
            onDragStart={() => setDragged(row.id)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => drop(row.id)}
            className="flex items-center gap-4 border-b border-border bg-card p-4 last:border-0"
          >
            <GripVertical
              className={`size-4 text-muted-foreground ${definition.sort ? "cursor-grab" : "invisible"}`}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{rowTitle(row)}</p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {String(
                  row["status"] ??
                    row["slug"] ??
                    row["category"] ??
                    row["role"] ??
                    row["storage_path"] ??
                    "",
                )}
              </p>
              {table === "contact_submissions" ? (
                <details className="mt-3 text-xs leading-6 text-muted-foreground">
                  <summary className="flex min-h-11 cursor-pointer items-center text-primary">
                    Read brief
                  </summary>
                  <dl className="mt-3 grid gap-2">
                    {[
                      "name",
                      "email",
                      "phone",
                      "brand",
                      "market",
                      "service_needed",
                      "budget_range",
                      "recommended_plan",
                      "message",
                      "created_at",
                    ].map((key) => (
                      <div key={key}>
                        <dt className="inline font-semibold text-foreground">{key}: </dt>
                        <dd className="inline">{String(row[key] ?? "")}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              ) : null}
            </div>
            <button
              aria-label={`Edit ${rowTitle(row)}`}
              onClick={() => open(row)}
              className="btn-icon shrink-0"
            >
              <Pencil className="size-4" />
            </button>
            {table !== "contact_submissions" ? (
              <button
                aria-label={`Delete ${rowTitle(row)}`}
                onClick={async () => {
                  if (!window.confirm("Delete this row? This cannot be undone.")) return;
                  try {
                    await remove({ data: { table, id: row.id } });
                    setRows((current) => current.filter((item) => item.id !== row.id));
                    onChanged();
                  } catch (cause) {
                    setError(cause instanceof Error ? cause.message : "Could not delete.");
                  }
                }}
                className="btn-icon shrink-0"
              >
                <Trash2 className="size-4" />
              </button>
            ) : null}
          </div>
        ))}
      </div>
      {!rows.length ? (
        <p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">
          No rows yet.
        </p>
      ) : null}
    </div>
  );
}
function Field({
  field,
  value,
  onChange,
}: {
  field: AdminField;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const className =
    "mt-2 min-h-12 w-full rounded-xl border border-border bg-background px-4 py-3 text-base outline-none transition-colors duration-200 focus:border-primary";
  const shown = field.kind === "json" ? JSON.stringify(value ?? {}, null, 2) : String(value ?? "");
  return (
    <label
      className={
        field.kind === "textarea" || field.kind === "markdown" || field.kind === "json"
          ? "md:col-span-2"
          : ""
      }
    >
      <span className="text-sm font-medium">
        {field.label}
        {field.required ? " *" : ""}
      </span>
      {field.kind === "boolean" ? (
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
          className="ms-3 accent-primary"
        />
      ) : field.kind === "select" ? (
        <select
          required={field.required}
          value={shown}
          onChange={(event) => onChange(event.target.value)}
          className={className}
        >
          {field.required ? null : <option value="">—</option>}
          {field.options?.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : field.kind === "textarea" || field.kind === "markdown" || field.kind === "json" ? (
        <textarea
          required={field.required}
          rows={field.kind === "markdown" ? 14 : field.kind === "json" ? 12 : 5}
          value={shown}
          onChange={(event) => onChange(event.target.value)}
          className={`${className} font-mono`}
        />
      ) : (
        <input
          required={field.required}
          type={field.kind === "number" ? "number" : "text"}
          step={field.kind === "number" ? "any" : undefined}
          value={shown}
          onChange={(event) => onChange(event.target.value)}
          className={className}
        />
      )}
    </label>
  );
}
