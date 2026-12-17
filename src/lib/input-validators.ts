// Hand-rolled input validators for the public server functions.
//
// These replace zod schemas that were identical in shape: inputValidator
// code ships to the browser (it runs client-side before the RPC), so
// importing zod here put the whole ~86 KB schemas chunk in the entry
// preload list of every page. The public inputs are tiny (lang enum,
// slug, page), so they are validated directly with the same semantics
// zod had: unknown keys stripped, defaults applied for undefined,
// invalid input throws. Contact/admin keep zod (route-split chunks,
// richer schemas) — see contact.ts / admin.functions.ts.

type Lang = "en" | "ar";

function asRecord(input: unknown): Record<string, unknown> {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new Error("Invalid input: expected an object.");
  }
  return input as Record<string, unknown>;
}

function langField(record: Record<string, unknown>): Lang {
  const lang = record["lang"];
  if (lang !== "en" && lang !== "ar") throw new Error('Invalid input: lang must be "en" or "ar".');
  return lang;
}

function stringField(
  record: Record<string, unknown>,
  key: string,
  {
    min = 0,
    max,
    pattern,
    fallback,
  }: { min?: number; max: number; pattern?: RegExp; fallback?: string },
): string {
  const value = record[key];
  if (value === undefined && fallback !== undefined) return fallback;
  if (
    typeof value !== "string" ||
    value.length < min ||
    value.length > max ||
    (pattern && !pattern.test(value))
  ) {
    throw new Error(`Invalid input: ${key}.`);
  }
  return value;
}

function pageField(record: Record<string, unknown>, max: number): number {
  const value = record["page"];
  if (value === undefined) return 1;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > max) {
    throw new Error("Invalid input: page.");
  }
  return value;
}

export function validateLangInput(input: unknown): { lang: Lang } {
  return { lang: langField(asRecord(input)) };
}

export type HomeScope = "home" | "work" | "services" | "full";

export function validateHomeInput(input: unknown): { lang: Lang; scope: HomeScope | undefined } {
  const record = asRecord(input);
  const scope = record["scope"];
  if (
    scope !== undefined &&
    scope !== "home" &&
    scope !== "work" &&
    scope !== "services" &&
    scope !== "full"
  ) {
    throw new Error("Invalid input: scope.");
  }
  return { lang: langField(record), scope: scope as HomeScope | undefined };
}

export function validateInsightsListInput(input: unknown): {
  lang: Lang;
  query: string;
  category: string;
  page: number;
} {
  const record = asRecord(input);
  return {
    lang: langField(record),
    query: stringField(record, "query", { max: 100, fallback: "" }),
    category: stringField(record, "category", { max: 80, fallback: "" }),
    page: pageField(record, 1000),
  };
}

export function validateInsightsSlugInput(input: unknown): { lang: Lang; slug: string } {
  const record = asRecord(input);
  return { lang: langField(record), slug: stringField(record, "slug", { min: 1, max: 180 }) };
}

const SLUG_PATTERN = /^[a-z0-9-]+$/;

export function validateSectorInput(input: unknown): { lang: Lang; slug: string; page: number } {
  const record = asRecord(input);
  return {
    lang: langField(record),
    slug: stringField(record, "slug", { max: Number.MAX_SAFE_INTEGER, pattern: SLUG_PATTERN }),
    page: pageField(record, 100),
  };
}

export function validateSlugInput(input: unknown): { lang: Lang; slug: string } {
  const record = asRecord(input);
  return {
    lang: langField(record),
    slug: stringField(record, "slug", { max: Number.MAX_SAFE_INTEGER, pattern: SLUG_PATTERN }),
  };
}

export function validateSeoPathInput(input: unknown): { path: string } {
  const record = asRecord(input);
  return { path: stringField(record, "path", { max: 500 }) };
}
