import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { contactSchema } from "@/lib/contact";
import { submitBrief } from "@/lib/contact.functions";
import { trackEvent } from "@/lib/analytics";

export function ContactForm({ lang, capabilities }: { lang: Lang; capabilities: Tables<"capabilities">[] }) {
  const submit = useServerFn(submitBrief);
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => { startedAt.current = Date.now(); }, []);
  useEffect(() => {
    const siteKey = import.meta.env["VITE_TURNSTILE_SITE_KEY"] as string | undefined;
    if (!siteKey || document.getElementById("turnstile-script")) return;
    const script = document.createElement("script"); script.id = "turnstile-script"; script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js"; script.async = true;
    document.head.appendChild(script);
  }, []);
  const labels = lang === "en" ? { name: "Your name", brand: "Brand / business", market: "Market", service: "Service needed", budget: "Budget range", message: "Where is your brand today?", submit: "Send brief", success: "Your brief is saved. We’ll read it and come back with an honest first take.", error: "Please check the fields and try again." } : { name: "اسمك", brand: "العلامة / النشاط", market: "السوق", service: "الخدمة المطلوبة", budget: "الميزانية التقريبية", message: "ما وضع علامتك اليوم؟", submit: "إرسال الطلب", success: "تم حفظ طلبك. سنقرأه ونعود إليك بقراءة صادقة لما تبدأ به.", error: "راجع الحقول وحاول مرة أخرى." };
  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setState("sending"); setMessage("");
    const raw = Object.fromEntries(new FormData(event.currentTarget).entries());
    const parsed = contactSchema.safeParse({ ...raw, startedAt: startedAt.current });
    if (!parsed.success) { setState("error"); setMessage(labels.error); return; }
    try {
      const result = await submit({ data: parsed.data });
      if (!result.ok) { setState("error"); setMessage(result.message ?? labels.error); return; }
      setState("success"); trackEvent("contact_submit"); formRef.current?.reset();
    } catch { setState("error"); setMessage(labels.error); }
  };
  const input = "w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none transition-colors focus:border-primary";
  if (state === "success") return <div role="status" className="rounded-2xl border border-primary/40 bg-primary/5 p-8"><p className="font-display text-3xl text-primary">{lang === "en" ? "Brief received." : "وصلنا طلبك."}</p><p className="mt-4 text-sm leading-7 text-muted-foreground">{labels.success}</p></div>;
  return <form ref={formRef} onSubmit={onSubmit} className="grid gap-4" noValidate>
    <div className="grid gap-4 sm:grid-cols-2"><input required name="name" minLength={2} maxLength={100} placeholder={labels.name} aria-label={labels.name} className={input} /><input required name="brand" minLength={2} maxLength={120} placeholder={labels.brand} aria-label={labels.brand} className={input} /></div>
    <div className="grid gap-4 sm:grid-cols-2"><select required name="market" aria-label={labels.market} className={input} defaultValue=""><option value="" disabled>{labels.market}</option>{(lang === "en" ? ["Egypt", "Saudi Arabia", "UAE"] : ["مصر", "السعودية", "الإمارات"]).map((market) => <option key={market}>{market}</option>)}</select><select required name="service_needed" aria-label={labels.service} className={input} defaultValue=""><option value="" disabled>{labels.service}</option>{capabilities.map((item) => <option key={item.id} value={localized(item, "title", lang)}>{localized(item, "title", lang)}</option>)}</select></div>
    <input required name="budget_range" maxLength={80} placeholder={labels.budget} aria-label={labels.budget} className={input} />
    <textarea required name="message" minLength={10} maxLength={2000} rows={5} placeholder={labels.message} aria-label={labels.message} className={input} />
    <input name="company_website" tabIndex={-1} autoComplete="off" className="absolute -left-[10000px] h-px w-px" aria-hidden="true" />
    {import.meta.env["VITE_TURNSTILE_SITE_KEY"] ? <div className="cf-turnstile" data-sitekey={import.meta.env["VITE_TURNSTILE_SITE_KEY"]} data-theme="dark" /> : null}
    <button disabled={state === "sending"} className="rounded-full bg-primary px-7 py-4 text-xs font-semibold text-primary-foreground disabled:opacity-50">{state === "sending" ? "…" : labels.submit}</button>
    {state === "error" ? <p role="alert" className="text-sm text-primary">{message}</p> : null}
  </form>;
}
