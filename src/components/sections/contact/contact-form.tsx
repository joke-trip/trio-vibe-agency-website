import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { contactSchema } from "@/lib/contact";
import { submitBrief } from "@/lib/contact.functions";
import { trackEvent } from "@/lib/analytics";

const budgetValues = ["lean", "mid", "advanced", "not-sure"] as const;

// The pricing page links here with ?budget=<summary> (service · market ·
// scope · timeline · low|mid|high · plan). Map the range token to the
// select and keep the full summary as the starting message.
function parseInitialBudget(initialBudget?: string) {
  const raw = (initialBudget ?? "").trim();
  if (!raw) return { budget: "", message: "" };
  const lower = raw.toLowerCase();
  const budget = lower === "lean" || lower === "low" ? "lean"
    : lower === "mid" ? "mid"
    : lower === "advanced" || lower === "high" ? "advanced"
    : lower === "not-sure" ? "not-sure"
    : /(^|[·\s])high([·\s]|$)/.test(lower) ? "advanced"
    : /(^|[·\s])mid([·\s]|$)/.test(lower) ? "mid"
    : /(^|[·\s])low([·\s]|$)/.test(lower) ? "lean"
    : "";
  const isPlainValue = (budgetValues as readonly string[]).includes(lower) || ["low", "high"].includes(lower);
  return { budget, message: isPlainValue ? "" : raw.slice(0, 500) };
}

export function ContactForm({ lang, capabilities, initialBudget }: { lang: Lang; capabilities: Tables<"capabilities">[]; initialBudget?: string | undefined }) {
  const submit = useServerFn(submitBrief);
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<string, string>>>({});
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const initial = parseInitialBudget(initialBudget);
  useEffect(() => { startedAt.current = Date.now(); }, []);
  useEffect(() => {
    const siteKey = import.meta.env["VITE_TURNSTILE_SITE_KEY"] as string | undefined;
    if (!siteKey || document.getElementById("turnstile-script")) return;
    const script = document.createElement("script"); script.id = "turnstile-script"; script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js"; script.async = true;
    document.head.appendChild(script);
  }, []);
  const labels = lang === "en"
    ? { name: "Your name", email: "Email", phone: "Phone / WhatsApp", brand: "Brand / business", market: "Market", service: "Service needed", budget: "Budget range", message: "Where is your brand today?", submit: "Send brief", success: "Your brief is saved. We’ll read it and come back with an honest first take.", error: "Please check the highlighted fields and try again.", choose: "Choose", budgets: { lean: "Lean", mid: "Mid", advanced: "Advanced", "not-sure": "Not sure yet" } }
    : { name: "اسمك", email: "البريد الإلكتروني", phone: "الهاتف / واتساب", brand: "العلامة / النشاط", market: "السوق", service: "الخدمة المطلوبة", budget: "الميزانية التقريبية", message: "ما وضع علامتك اليوم؟", submit: "إرسال الطلب", success: "تم حفظ طلبك. سنقرأه ونعود إليك بقراءة صادقة لما تبدأ به.", error: "راجع الحقول المحددة وحاول مرة أخرى.", choose: "اختر", budgets: { lean: "اقتصادي", mid: "متوسط", advanced: "متقدم", "not-sure": "مش متأكد لسه" } };
  const fieldErrorText: Record<string, string> = lang === "en"
    ? { name: "Please enter your name (at least 2 characters).", email: "Please enter a valid email address.", phone: "Please enter a valid phone number.", brand: "Please enter your brand or business name.", market: "Please choose your market.", service_needed: "Please choose the service you need.", budget_range: "Please choose a budget range.", message: "Please tell us a little more (at least 10 characters)." }
    : { name: "اكتب اسمك (حرفين على الأقل).", email: "اكتب بريدًا إلكترونيًا صحيحًا.", phone: "اكتب رقم هاتف صحيحًا.", brand: "اكتب اسم العلامة أو النشاط.", market: "اختر السوق.", service_needed: "اختر الخدمة المطلوبة.", budget_range: "اختر نطاق الميزانية.", message: "اكتب تفاصيل أكثر قليلًا (١٠ أحرف على الأقل)." };
  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setState("sending"); setMessage(""); setFieldErrors({});
    const raw = Object.fromEntries(new FormData(event.currentTarget).entries());
    const parsed = contactSchema.safeParse({ ...raw, startedAt: startedAt.current });
    if (!parsed.success) {
      const errors: Partial<Record<string, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0] ?? "");
        if (field && !errors[field]) errors[field] = fieldErrorText[field] ?? labels.error;
      }
      setFieldErrors(errors); setState("error"); setMessage(labels.error);
      const firstField = Object.keys(errors)[0];
      if (firstField) formRef.current?.querySelector<HTMLElement>(`[name="${firstField}"]`)?.focus({ preventScroll: false });
      return;
    }
    try {
      const result = await submit({ data: parsed.data });
      if (!result.ok) { setState("error"); setMessage(result.message ?? labels.error); return; }
      setState("success"); trackEvent("contact_submit"); formRef.current?.reset();
    } catch { setState("error"); setMessage(labels.error); }
  };
  const input = "w-full scroll-mt-32 rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none transition-colors focus:border-primary";
  const labelClass = "mb-2 block text-sm font-medium";
  const errorFor = (field: string) => fieldErrors[field]
    ? <p id={`contact-${field}-error`} role="alert" className="mt-2 text-sm text-primary">{fieldErrors[field]}</p>
    : null;
  const describedBy = (field: string) => fieldErrors[field] ? `contact-${field}-error` : undefined;
  if (state === "success") return <div role="status" className="rounded-2xl border border-primary/40 bg-primary/5 p-8"><p className="font-display text-3xl text-primary">{lang === "en" ? "Brief received." : "وصلنا طلبك."}</p><p className="mt-4 text-base leading-8 text-muted-foreground">{labels.success}</p></div>;
  return <form ref={formRef} onSubmit={onSubmit} className="relative grid scroll-mt-28 gap-5" noValidate>
    <div className="grid gap-5 sm:grid-cols-2">
      <div><label htmlFor="contact-name" className={labelClass}>{labels.name}</label><input id="contact-name" required name="name" type="text" autoComplete="name" minLength={2} maxLength={100} placeholder={labels.name} aria-invalid={Boolean(fieldErrors["name"])} aria-describedby={describedBy("name")} className={input} />{errorFor("name")}</div>
      <div><label htmlFor="contact-brand" className={labelClass}>{labels.brand}</label><input id="contact-brand" required name="brand" type="text" autoComplete="organization" minLength={2} maxLength={120} placeholder={labels.brand} aria-invalid={Boolean(fieldErrors["brand"])} aria-describedby={describedBy("brand")} className={input} />{errorFor("brand")}</div>
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      <div><label htmlFor="contact-email" className={labelClass}>{labels.email}</label><input id="contact-email" required name="email" type="email" inputMode="email" autoComplete="email" maxLength={160} placeholder="name@example.com" dir="ltr" aria-invalid={Boolean(fieldErrors["email"])} aria-describedby={describedBy("email")} className={input} />{errorFor("email")}</div>
      <div><label htmlFor="contact-phone" className={labelClass}>{labels.phone}</label><input id="contact-phone" required name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={24} placeholder="+20 ..." dir="ltr" aria-invalid={Boolean(fieldErrors["phone"])} aria-describedby={describedBy("phone")} className={input} />{errorFor("phone")}</div>
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      <div><label htmlFor="contact-market" className={labelClass}>{labels.market}</label><select id="contact-market" required name="market" aria-invalid={Boolean(fieldErrors["market"])} aria-describedby={describedBy("market")} className={input} defaultValue=""><option value="" disabled>{labels.choose}</option>{(lang === "en" ? ["Egypt", "Saudi Arabia", "UAE"] : ["مصر", "السعودية", "الإمارات"]).map((market) => <option key={market}>{market}</option>)}</select>{errorFor("market")}</div>
      <div><label htmlFor="contact-service" className={labelClass}>{labels.service}</label><select id="contact-service" required name="service_needed" aria-invalid={Boolean(fieldErrors["service_needed"])} aria-describedby={describedBy("service_needed")} className={input} defaultValue=""><option value="" disabled>{labels.choose}</option>{capabilities.map((item) => <option key={item.id} value={localized(item, "title", lang)}>{localized(item, "title", lang)}</option>)}</select>{errorFor("service_needed")}</div>
    </div>
    <div><label htmlFor="contact-budget" className={labelClass}>{labels.budget}</label><select id="contact-budget" required name="budget_range" aria-invalid={Boolean(fieldErrors["budget_range"])} aria-describedby={describedBy("budget_range")} className={input} defaultValue={initial.budget}><option value="" disabled>{labels.choose}</option>{budgetValues.map((value) => <option key={value} value={value}>{labels.budgets[value]}</option>)}</select>{errorFor("budget_range")}</div>
    <div><label htmlFor="contact-message" className={labelClass}>{labels.message}</label><textarea id="contact-message" required name="message" minLength={10} maxLength={2000} rows={5} defaultValue={initial.message} placeholder={labels.message} aria-invalid={Boolean(fieldErrors["message"])} aria-describedby={describedBy("message")} className={input} />{errorFor("message")}</div>
    <input name="company_website" tabIndex={-1} autoComplete="off" className="absolute -left-[10000px] h-px w-px" aria-hidden="true" />
    {import.meta.env["VITE_TURNSTILE_SITE_KEY"] ? <div className="cf-turnstile" data-sitekey={import.meta.env["VITE_TURNSTILE_SITE_KEY"]} data-theme="dark" /> : null}
    <button type="submit" disabled={state === "sending"} className="relative z-10 scroll-mt-32 scroll-mb-10 rounded-full bg-primary px-7 py-4 text-sm font-semibold text-primary-foreground disabled:opacity-50">{state === "sending" ? "…" : labels.submit}</button>
    {state === "error" && message ? <p role="alert" className="text-sm text-primary">{message}</p> : null}
  </form>;
}
