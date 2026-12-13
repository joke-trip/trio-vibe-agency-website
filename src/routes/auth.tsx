import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getAdminSession } from "@/admin/admin.functions";

export const Route = createFileRoute("/auth")({ component: AuthPage, head: () => ({ meta: [{ title: "Admin sign in — Trio Vibe" }, { name: "description", content: "Protected Trio Vibe content editor sign in." }, { name: "robots", content: "noindex,nofollow" }, { property: "og:title", content: "Admin sign in — Trio Vibe" }, { property: "og:description", content: "Protected content editor." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }) });
function AuthPage() {
  const [error, setError] = useState(""); const [notice, setNotice] = useState(""); const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false); const [email, setEmail] = useState("");
  const navigate = useNavigate(); const session = useServerFn(getAdminSession);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    const form = new FormData(event.currentTarget);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("password")) });
    if (signInError) { setError("Email or password is incorrect."); setBusy(false); return; }
    try { await session(); await navigate({ to: "/admin" }); } catch { await supabase.auth.signOut(); setError("This account is not on the admin allowlist."); }
    setBusy(false);
  };
  const forgotPassword = async () => {
    setError(""); setNotice("");
    if (!email.trim()) { setError("Enter your email first, then choose “Forgot password?”."); return; }
    setBusy(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/auth` });
    setBusy(false);
    if (resetError) { setError("Could not send the reset email. Try again in a few minutes."); return; }
    setNotice("If this email is on the admin allowlist, a password-reset link is on its way. Open it, set a new password, then sign in here.");
  };
  const input = "mt-2 w-full rounded-lg border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary";
  return <main className="container-site grid min-h-screen place-items-center py-20"><form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-border bg-card p-8">
    <a href="/en" aria-label="Trio Vibe — home" className="block"><span className="font-display text-3xl font-bold tracking-tight text-primary">TRIO<span className="text-foreground">VIBE</span></span><span className="mt-1 block text-xs text-muted-foreground">Trio Vibe · you imagine, we creat</span></a>
    <h1 className="mt-8 font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">Admin sign in</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Allowlisted accounts only. A second factor is required before editing.</p>
    <label className="mt-7 block text-xs">Email<input required type="email" name="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className={input} /></label>
    <label className="mt-5 block text-xs">Password<span className="relative block"><input required type={showPassword ? "text" : "password"} name="password" autoComplete="current-password" className={`${input} pe-12`} /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute end-3 top-1/2 mt-1 -translate-y-1/2 p-1 text-muted-foreground hover:text-primary">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></span></label>
    <div className="mt-3 text-end"><button type="button" disabled={busy} onClick={() => void forgotPassword()} className="text-xs text-primary hover:underline disabled:opacity-50">Forgot password?</button></div>
    {error ? <p role="alert" className="mt-4 text-sm text-primary">{error}</p> : null}
    {notice ? <p role="status" className="mt-4 text-sm leading-6 text-muted-foreground">{notice}</p> : null}
    <button disabled={busy} className="mt-7 w-full rounded-full bg-primary px-6 py-3 text-sm text-primary-foreground disabled:opacity-50">{busy ? "Working…" : "Sign in"}</button>
  </form></main>;
}
