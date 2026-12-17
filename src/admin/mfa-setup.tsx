import { useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export function MfaSetup() {
  const [factorId, setFactorId] = useState("");
  const [qr, setQr] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const router = useRouter();
  useEffect(() => {
    void (async () => {
      const { data, error: listError } = await supabase.auth.mfa.listFactors();
      if (listError) {
        setError(listError.message);
        return;
      }
      const existing = data.totp.find((factor) => factor.status === "verified");
      if (existing) setFactorId(existing.id);
      else {
        const { data: enrolled, error: enrollError } = await supabase.auth.mfa.enroll({
          factorType: "totp",
          friendlyName: "Trio Vibe Admin",
        });
        if (enrollError) {
          setError(enrollError.message);
          return;
        }
        setFactorId(enrolled.id);
        setQr(enrolled.totp.qr_code);
      }
      setReady(true);
    })();
  }, []);
  const verify = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({
      factorId,
    });
    if (challengeError) {
      setError(challengeError.message);
      return;
    }
    const { error: verifyError } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.id,
      code,
    });
    if (verifyError) {
      setError(verifyError.message);
      return;
    }
    await router.invalidate();
  };
  return (
    <main className="container-site grid min-h-screen place-items-center py-20">
      <form
        onSubmit={verify}
        className="w-full max-w-md rounded-2xl border border-border bg-card p-8"
      >
        <p className="eyebrow">Admin security</p>
        <h1 className="mt-4 font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">
          {qr ? "Set up your authenticator." : "Confirm your authenticator."}
        </h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          {qr
            ? "Scan this QR code with your authenticator app, then enter its six-digit code. Content actions unlock only after this step."
            : "Enter the current six-digit code from your authenticator app."}
        </p>
        {qr ? (
          <img
            src={qr}
            alt="Authenticator QR code"
            className="mx-auto my-7 w-56 rounded-lg bg-white p-3"
          />
        ) : null}
        <input
          required
          inputMode="numeric"
          pattern="[0-9]{6}"
          maxLength={6}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="000000"
          aria-label="Six-digit authentication code"
          className="mt-6 min-h-12 w-full rounded-xl border border-border bg-background px-4 py-3 text-center font-display text-2xl font-bold tabular-nums tracking-[0.4em] outline-none transition-colors duration-200 focus:border-primary"
        />
        {error ? (
          <p role="alert" className="mt-4 text-sm text-primary">
            {error}
          </p>
        ) : null}
        <button
          disabled={!ready || !factorId}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full px-6 text-sm font-semibold btn-primary"
        >
          Verify and continue
        </button>
      </form>
    </main>
  );
}
