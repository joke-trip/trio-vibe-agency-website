import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getAdminSession } from "@/admin/admin.functions";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
  head: () => ({
    meta: [
      { title: "Admin sign in — Trio Vibe" },
      { name: "description", content: "Protected Trio Vibe content editor sign in." },
      { name: "robots", content: "noindex,nofollow" },
      { property: "og:title", content: "Admin sign in — Trio Vibe" },
      { property: "og:description", content: "Protected content editor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
function AuthPage() {
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [recovery, setRecovery] = useState(false);
  const navigate = useNavigate();
  const session = useServerFn(getAdminSession);
  // Password recovery: the reset email links back here. Supabase parses
  // the recovery token from the URL and fires PASSWORD_RECOVERY with a
  // temporary session; only then do we show the set-new-password form.
  // Expired/used links come back with #error=... instead — say so
  // plainly rather than dropping the admin on a silent sign-in form.
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    if (hash.get("error")) {
      setError(
        "This password-reset link is invalid or has expired. Enter your email and choose \u201cForgot password?\u201d to get a new one.",
      );
      window.history.replaceState(null, "", window.location.pathname);
    }
    // PKCE-configured projects return ?code= instead of a hash token.
    const code = new URLSearchParams(window.location.search).get("code");
    if (code) {
      void supabase.auth.exchangeCodeForSession(code).then(({ error: exchangeError }) => {
        window.history.replaceState(null, "", window.location.pathname);
        if (exchangeError)
          setError(
            "This password-reset link is invalid or has expired. Enter your email and choose \u201cForgot password?\u201d to get a new one.",
          );
        else setRecovery(true);
      });
    }
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecovery(true);
        setError("");
        setNotice("");
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const resetPassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("new-password") ?? "");
    if (password.length < 8) {
      setError("Use at least 8 characters for the new password.");
      return;
    }
    if (password !== String(form.get("confirm-password") ?? "")) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    // Always end the temporary recovery session: the admin signs in
    // fresh afterwards, so the allowlist check and MFA (aal2) run
    // exactly as on a normal sign-in. Recovery never bypasses them.
    await supabase.auth.signOut();
    setBusy(false);
    setRecovery(false);
    if (updateError) {
      setError("Could not set the new password. Request a new reset link and try again.");
      return;
    }
    setNotice(
      "Password updated. Sign in with the new password; your second factor is still required before editing.",
    );
  };
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (signInError) {
      setError("Email or password is incorrect.");
      setBusy(false);
      return;
    }
    try {
      await session();
      await navigate({ to: "/admin" });
    } catch {
      await supabase.auth.signOut();
      setError("This account is not on the admin allowlist.");
    }
    setBusy(false);
  };
  const forgotPassword = async () => {
    setError("");
    setNotice("");
    if (!email.trim()) {
      setError("Enter your email first, then choose “Forgot password?”.");
      return;
    }
    setBusy(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth`,
    });
    setBusy(false);
    if (resetError) {
      setError("Could not send the reset email. Try again in a few minutes.");
      return;
    }
    setNotice(
      "If this email is on the admin allowlist, a password-reset link is on its way. Open it, set a new password, then sign in here.",
    );
  };
  const input =
    "mt-2 min-h-12 w-full rounded-xl border border-border bg-card px-4 py-3 text-base outline-none transition-colors duration-200 focus:border-primary";
  if (recovery)
    return (
      <>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <main
          id="main-content"
          tabIndex={-1}
          className="container-site grid min-h-screen place-items-center py-20"
        >
          <form
            onSubmit={resetPassword}
            className="w-full max-w-md rounded-2xl border border-border bg-card p-8"
          >
            <a href="/en" aria-label="Trio Vibe — home" className="block">
              <span className="font-display text-3xl font-bold tracking-tight text-primary">
                TRIO<span className="text-foreground">VIBE</span>
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                Trio Vibe · you imagine, we creat
              </span>
            </a>
            <h1 className="mt-8 font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">
              Set a new password
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              You opened a password-reset link. Choose a new password, then sign in again — the
              allowlist and second factor still apply.
            </p>
            <label className="mt-7 block text-sm font-medium">
              New password
              <input
                required
                type="password"
                name="new-password"
                autoComplete="new-password"
                minLength={8}
                className={input}
              />
            </label>
            <label className="mt-5 block text-sm font-medium">
              Confirm new password
              <input
                required
                type="password"
                name="confirm-password"
                autoComplete="new-password"
                minLength={8}
                className={input}
              />
            </label>
            {error ? (
              <p role="alert" className="mt-4 text-sm text-primary">
                {error}
              </p>
            ) : null}
            {notice ? (
              <p role="status" className="mt-4 text-sm leading-6 text-muted-foreground">
                {notice}
              </p>
            ) : null}
            <button
              disabled={busy}
              className="mt-7 min-h-12 w-full rounded-full px-6 py-3 text-sm font-semibold disabled:opacity-50 btn-primary"
            >
              {busy ? "Working…" : "Set new password"}
            </button>
          </form>
        </main>
      </>
    );
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <main
        id="main-content"
        tabIndex={-1}
        className="container-site grid min-h-screen place-items-center py-20"
      >
        <form
          onSubmit={submit}
          className="w-full max-w-md rounded-2xl border border-border bg-card p-8"
        >
          <a href="/en" aria-label="Trio Vibe — home" className="block">
            <span className="font-display text-3xl font-bold tracking-tight text-primary">
              TRIO<span className="text-foreground">VIBE</span>
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">
              Trio Vibe · you imagine, we creat
            </span>
          </a>
          <h1 className="mt-8 font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">
            Admin sign in
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Allowlisted accounts only. A second factor is required before editing.
          </p>
          <label className="mt-7 block text-sm font-medium">
            Email
            <input
              required
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={input}
            />
          </label>
          <label className="mt-5 block text-sm font-medium">
            Password
            <span className="relative block">
              <input
                required
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                className={`${input} pe-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute end-1 top-1/2 mt-1 grid size-11 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </span>
          </label>
          <div className="mt-3 text-end">
            <button
              type="button"
              disabled={busy}
              onClick={() => void forgotPassword()}
              className="inline-flex min-h-11 items-center px-2 text-sm text-primary hover:underline disabled:opacity-50"
            >
              Forgot password?
            </button>
          </div>
          {error ? (
            <p role="alert" className="mt-4 text-sm text-primary">
              {error}
            </p>
          ) : null}
          {notice ? (
            <p role="status" className="mt-4 text-sm leading-6 text-muted-foreground">
              {notice}
            </p>
          ) : null}
          <button
            disabled={busy}
            className="mt-7 min-h-12 w-full rounded-full px-6 py-3 text-sm font-semibold disabled:opacity-50 btn-primary"
          >
            {busy ? "Working…" : "Sign in"}
          </button>
        </form>
      </main>
    </>
  );
}
