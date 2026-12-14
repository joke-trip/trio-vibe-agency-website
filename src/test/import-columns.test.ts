import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clientLogoRows, testimonialRows, workCaseGalleryRows, workCaseMetricRows, workCaseRows, workCaseSectionRows, workCaseStepRows } from "@/lib/content-seed";
import { IMPORT_TABLES } from "@/admin/import.functions";

// Reads the real migration and returns each table's column names plus which
// ones are required. A row set or a conflict target that does not match the
// table it is written to fails here instead of in production.
const migration = readFileSync("supabase/migrations/20261214130000_phase_b_content_tables.sql", "utf8");

function tableColumns(table: string) {
  const start = migration.indexOf(`create table if not exists public.${table} (`);
  if (start === -1) throw new Error(`no create table for ${table}`);
  const body = migration.slice(start + `create table if not exists public.${table} (`.length);
  const end = body.indexOf("\n);");
  const block = body.slice(0, end);
  const columns = new Map<string, { notNull: boolean; hasDefault: boolean }>();
  for (const raw of block.split("\n")) {
    const line = raw.trim().replace(/,$/, "");
    if (!line) continue;
    if (/^(primary key|unique|constraint|check|foreign key)\b/i.test(line)) continue;
    const match = line.match(/^([a-z_][a-z0-9_]*)\s+(.*)$/i);
    if (!match) continue;
    const [, name, rest] = match;
    columns.set(name!, { notNull: /\bnot null\b/i.test(rest!), hasDefault: /\bdefault\b/i.test(rest!) });
  }
  return columns;
}

const expected: Record<string, () => Record<string, unknown>[]> = {
  testimonials: testimonialRows,
  client_logos: clientLogoRows,
  work_cases: workCaseRows,
  work_case_sections: workCaseSectionRows,
  work_case_steps: workCaseStepRows,
  work_case_gallery: workCaseGalleryRows,
  work_case_metrics: workCaseMetricRows,
};

describe("import column sets", () => {
  it("covers every table exactly once", () => {
    expect(IMPORT_TABLES.map((spec) => spec.table).sort()).toEqual(Object.keys(expected).sort());
  });

  for (const [table, build] of Object.entries(expected)) {
    describe(table, () => {
      const columns = tableColumns(table);
      const rows = build();
      const spec = IMPORT_TABLES.find((item) => item.table === table);

      it("sends only columns the table has", () => {
        expect(rows.length).toBeGreaterThan(0);
        const unknown = new Set<string>();
        for (const row of rows) for (const key of Object.keys(row)) if (!columns.has(key)) unknown.add(key);
        expect([...unknown]).toEqual([]);
      });

      it("sends every required column", () => {
        const missing = [...columns.entries()].filter(([, meta]) => meta.notNull && !meta.hasDefault).map(([name]) => name).filter((name) => !(name in rows[0]!));
        expect(missing).toEqual([]);
      });

      it("uses a conflict target that exists on this table", () => {
        const conflict = spec?.conflict ?? null;
        if (!conflict) return;
        const wrong = conflict.split(",").filter((column) => !columns.has(column.trim()));
        expect(wrong).toEqual([]);
      });
    });
  }

  it("still totals 863 rows", () => {
    const total = Object.values(expected).reduce((sum, build) => sum + build().length, 0);
    expect(total).toBe(863);
  });
});
