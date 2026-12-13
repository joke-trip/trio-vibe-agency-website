import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getAdminSession } from "@/admin/admin.functions";

export const Route = createFileRoute("/auth")({ component: AuthPage, head: () => ({ meta: [{ title: "Admin sign in — Trio Vibe" }, { name: "description", content: "Protected Trio Vibe content editor sign in." }, { name: "robots", content: "noindex,nofollow" }, { property: "og:title", content: "Admin sign in — Trio Vibe" }, { property: "og:description", content: "Protected content editor." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }) });
function AuthPage() {
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const navigate = useNavigate(); const session = useServerFn(getAdminSession);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("password")) });
    if (signInError) { setError("Email or password is incorrect."); setBusy(false); return; }
    try { await session(); await navigate({ to: "/admin" }); } catch { await supabase.auth.signOut(); setError("This account is not on the admin allowlist."); }
    setBusy(false);
  };
  const input = "mt-2 w-full rounded-lg border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary";
  return <main className="container-site grid min-h-screen place-items-center py-20"><form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-border bg-card p-8"><a href="/en" className="font-display text-2xl text-primary">Trio Vibe</a><h1 className="mt-8 font-display text-4xl">Admin sign in</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Allowlisted accounts only. A second factor is required before editing.</p><label className="mt-7 block text-xs">Email<input required type="email" name="email" autoComplete="email" className={input} /></label><label className="mt-5 block text-xs">Password<input required type="password" name="password" autoComplete="current-password" className={input} /></label>{error ? <p role="alert" className="mt-4 text-sm text-primary">{error}</p> : null}<button disabled={busy} className="mt-7 w-full rounded-full bg-primary px-6 py-3 text-sm text-primary-foreground disabled:opacity-50">{busy ? "Signing in…" : "Sign in"}</button><button type="button" onClick={async () => { const email = String(new FormData(eventTarget(form)).get("email") ?? ""); }} className="hidden" /></form></main>;
}
function eventTarget(form: HTMLFormElement) { return form; }
