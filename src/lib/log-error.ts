// One place to describe an error for the logs.
// Keeps the whole reason (code, message, details, hint) that Supabase returns,
// so a failure is never reduced to a friendly sentence. The UI keeps showing
// the friendly message; this is only for whoever is debugging.
export type ErrorDetail = {
  code: string | null;
  message: string;
  details: string | null;
  hint: string | null;
};

export function describeError(error: unknown): ErrorDetail {
  if (error && typeof error === "object") {
    const value = error as Record<string, unknown>;
    const text = (key: string) => (typeof value[key] === "string" ? (value[key] as string) : null);
    return {
      code: text("code"),
      message: text("message") ?? String(error),
      details: text("details"),
      hint: text("hint"),
    };
  }
  return { code: null, message: String(error), details: null, hint: null };
}
