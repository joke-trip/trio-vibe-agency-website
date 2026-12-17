// Published DB rows win; code fallback only fills gaps.
//
// Previously several merges did the opposite (fallback title/excerpt/
// intro/body overwrote the DB row unconditionally), so editing an
// article or service in admin changed nothing on the public site and
// stale code copy kept shipping. These helpers make the precedence
// explicit and testable.

const isEmpty = (value: unknown): boolean =>
  value === null || value === undefined || (typeof value === "string" && value.trim() === "");

/** Return db with each listed field filled from fb only when db's is empty. */
export function fillGaps<T extends Record<string, unknown>>(
  db: T,
  fb: Partial<T> | undefined,
  fields: readonly string[],
): T {
  if (!fb) return db;
  const out: Record<string, unknown> = { ...db };
  for (const field of fields) {
    if (isEmpty(out[field]) && !isEmpty(fb[field])) out[field] = fb[field];
  }
  return out as T;
}

/**
 * Body precedence: a real DB body wins. The transferred long-form
 * bodies live in code while some DB rows carry only a short stand-in,
 * so a DB body under the threshold is treated as a stand-in and the
 * full code body fills it; anything at/over it is the owner's text.
 */
export function preferDbBody(
  dbBody: string | null | undefined,
  fallbackBody: string | null | undefined,
  minDbLength = 500,
): string {
  const db = dbBody ?? "";
  if (db.trim().length >= minDbLength) return db;
  return fallbackBody && fallbackBody.trim().length > db.trim().length ? fallbackBody : db;
}
