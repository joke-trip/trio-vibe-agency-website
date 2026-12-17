// Language of the content actually presented, not the pending URL.
// TanStack updates location before loaders commit, so deriving
// <html lang/dir> from the pathname flips direction while the previous
// page is still painted (Back /en -> /ar briefly showed English in RTL).
// The committed $lang match changes in the same commit as the content.
export function presentedArabic(state: {
  location: { pathname: string };
  matches: ReadonlyArray<{ routeId: string; params?: Record<string, unknown> }>;
}): boolean {
  const langMatch = state.matches.find((match) => match.routeId === "/$lang");
  if (langMatch) return langMatch.params?.["lang"] === "ar";
  return state.location.pathname.startsWith("/ar");
}
