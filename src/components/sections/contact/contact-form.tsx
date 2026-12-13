import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, ChevronDown, Mail, MessageCircle, X } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { contactSchema } from "@/lib/contact";
import { submitBrief } from "@/lib/contact.functions";
import { trackEvent } from "@/lib/analytics";

const budgetValues = ["lean", "mid", "advanced", "not-sure"] as const;

// Country dial codes: Egypt default, Gulf first, then common Arab/world.
const COUNTRIES: { code: string; en: string; ar: string }[] = [
  { code: "+20", en: "Egypt", ar: "مصر" },
  { code: "+966", en: "Saudi Arabia", ar: "السعودية" },
  { code: "+971", en: "UAE", ar: "الإمارات" },
  { code: "+965", en: "Kuwait", ar: "الكويت" },
  { code: "+974", en: "Qatar", ar: "قطر" },
  { code: "+973", en: "Bahrain", ar: "البحرين" },
  { code: "+968", en: "Oman", ar: "عُمان" },
  { code: "+962", en: "Jordan", ar: "الأردن" },
  { code: "+961", en: "Lebanon", ar: "لبنان" },
  { code: "+964", en: "Iraq", ar: "العراق" },
  { code: "+963", en: "Syria", ar: "سوريا" },
  { code: "+970", en: "Palestine", ar: "فلسطين" },
  { code: "+967", en: "Yemen", ar: "اليمن" },
  { code: "+218", en: "Libya", ar: "ليبيا" },
  { code: "+216", en: "Tunisia", ar: "تونس" },
  { code: "+213", en: "Algeria", ar: "الجزائر" },
  { code: "+212", en: "Morocco", ar: "المغرب" },
  { code: "+249", en: "Sudan", ar: "السودان" },
  { code: "+222", en: "Mauritania", ar: "موريتانيا" },
  { code: "+252", en: "Somalia", ar: "الصومال" },
  { code: "+253", en: "Djibouti", ar: "جيبوتي" },
  { code: "+269", en: "Comoros", ar: "جزر القمر" },
  { code: "+90", en: "Türkiye", ar: "تركيا" },
  { code: "+44", en: "United Kingdom", ar: "بريطانيا" },
  { code: "+49", en: "Germany", ar: "ألمانيا" },
  { code: "+33", en: "France", ar: "فرنسا" },
  { code: "+39", en: "Italy", ar: "إيطاليا" },
  { code: "+34", en: "Spain", ar: "إسبانيا" },
  { code: "+31", en: "Netherlands", ar: "هولندا" },
  { code: "+1", en: "USA / Canada", ar: "أمريكا / كندا" },
  { code: "+61", en: "Australia", ar: "أستراليا" },
  { code: "+91", en: "India", ar: "الهند" },
  { code: "+92", en: "Pakistan", ar: "باكستان" },
  { code: "+60", en: "Malaysia", ar: "ماليزيا" },
  { code: "+62", en: "Indonesia", ar: "إندونيسيا" },
];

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
  // Legacy links carried internal codes (brand · EG · starter · low · launch);
  // never show those to the client — drop code-like summaries entirely.
  const looksLikeCodes = /^[a-z0-9\-·\s]+$/i.test(raw) && raw.includes("·");
  return { budget, message: isPlainValue || looksLikeCodes ? "" : raw.slice(0, 500) };
}

type Brief = { name: string; brand: string; email: string; phone: string; market: string; service_needed: string; budget_range: string; message: string };

export function ContactForm({ lang, capabilities, initialBudget }: { lang: Lang; capabilities: Tables<"capabilities">[]; initialBudget?: string | undefined }) {
  const submit = useServerFn(submitBrief);
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<string, string>>>({});
  const [openStep, setOpenStep] = useState(1);
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [popout, setPopout] = useState<{ brief: Brief; saved: boolean } | null>(null);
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
  useEffect(() => {
    if (!popout) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPopout(null); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [popout]);

  const t = lang === "en"
    ? { step1: "About you", step2: "Your project", step3: "Budget & details", name: "Your name", email: "Email", phone: "Phone / WhatsApp", country: "Country code", brand: "Brand / business", market: "Market", service: "Services needed (choose any that apply)", budget: "Budget range", message: "Where is your brand today? Tell us about the project.", submit: "Send my request", sending: "Sending…", error: "Please check the highlighted fields and try again.", choose: "Choose", budgets: { lean: "$100–500", mid: "$500–1,500", advanced: "$1,500–3,500+", "not-sure": "Not sure yet" }, markets: ["Egypt", "Saudi Arabia", "UAE", "Other"],
        successTitle: "Your request was sent successfully", successBody: "We saved your brief and prepared your full message below. Send it to us on WhatsApp or by email so we can reply faster.",
        failTitle: "Your message is ready", failBody: "We couldn't save your brief automatically, so please send the full message below on WhatsApp or by email — nothing is lost.",
        sendWhats: "Send on WhatsApp", sendMail: "Send by email", close: "Close", another: "Send another request", mailSubject: "New project request — Trio Vibe",
        sum: { name: "Name", brand: "Brand", service: "Service", market: "Market", budget: "Budget", phone: "Phone / WhatsApp", email: "Email", details: "Project details" } }
    : { step1: "عنك", step2: "مشروعك", step3: "الميزانية والتفاصيل", name: "اسمك", email: "البريد الإلكتروني", phone: "رقم الهاتف / واتساب", country: "كود الدولة", brand: "العلامة / النشاط", market: "السوق", service: "الخدمات المطلوبة (اختر كل ما ينطبق)", budget: "الميزانية التقريبية", message: "ما وضع علامتك اليوم؟ حدّثنا عن مشروعك.", submit: "إرسال الطلب", sending: "جارٍ الإرسال…", error: "راجع الحقول المحددة وحاول مرة أخرى.", choose: "اختر", budgets: { lean: "$100–500", mid: "$500–1,500", advanced: "$1,500–3,500+", "not-sure": "غير متأكد بعد" }, markets: ["مصر", "السعودية", "الإمارات", "أخرى"],
        successTitle: "تم إرسال طلبك بنجاح", successBody: "حفظنا طلبك وجهّزنا رسالتك كاملة بالأسفل. أرسلها عبر واتساب أو البريد الإلكتروني لنرد عليك أسرع.",
        failTitle: "رسالتك جاهزة", failBody: "تعذّر حفظ طلبك تلقائيًا، فأرسل الرسالة الكاملة بالأسفل عبر واتساب أو البريد الإلكتروني؛ لم يضع شيء.",
        sendWhats: "أرسل على واتساب", sendMail: "أرسل بالبريد الإلكتروني", close: "إغلاق", another: "إرسال طلب آخر", mailSubject: "طلب مشروع جديد — Trio Vibe",
        sum: { name: "الاسم", brand: "العلامة", service: "الخدمة", market: "السوق", budget: "الميزانية", phone: "الهاتف / واتساب", email: "البريد", details: "تفاصيل المشروع" } };
  const fieldErrorText: Record<string, string> = lang === "en"
    ? { name: "Please enter your name (at least 2 characters).", email: "Please enter a valid email address.", phone: "Please enter a valid phone number.", brand: "Please enter your brand or business name.", market: "Please choose your market.", service_needed: "Please choose at least one service.", budget_range: "Please choose a budget range.", message: "Please tell us a little more (at least 10 characters)." }
    : { name: "اكتب اسمك (حرفين على الأقل).", email: "اكتب بريدًا إلكترونيًا صحيحًا.", phone: "اكتب رقم هاتف صحيحًا.", brand: "اكتب اسم العلامة أو النشاط.", market: "اختر السوق.", service_needed: "اختر خدمة واحدة على الأقل.", budget_range: "اختر نطاق الميزانية.", message: "اكتب تفاصيل أكثر قليلًا (١٠ أحرف على الأقل)." };

  const buildMessage = (b: Brief) => [
    lang === "en" ? "Hello Trio Vibe, I'd like to start a project." : "أهلًا Trio Vibe، أرغب في بدء مشروع.",
    `${t.sum.name}: ${b.name}`,
    `${t.sum.brand}: ${b.brand}`,
    `${t.sum.service}: ${b.service_needed}`,
    `${t.sum.market}: ${b.market}`,
    `${t.sum.budget}: ${t.budgets[b.budget_range as keyof typeof t.budgets] ?? b.budget_range}`,
    `${t.sum.phone}: ${b.phone}`,
    `${t.sum.email}: ${b.email}`,
    `${t.sum.details}: ${b.message}`,
  ].join("\n");

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setState("sending"); setMessage(""); setFieldErrors({});
    const raw = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
    const localPhone = (raw["phone_local"] ?? "").replace(/[\s()-]/g, "").replace(/^0+/, "");
    const phone = `${raw["country_code"] ?? "+20"}${localPhone}`;
    const brief: Brief = { name: raw["name"] ?? "", brand: raw["brand"] ?? "", email: raw["email"] ?? "", phone, market: raw["market"] ?? "", service_needed: [...new FormData(event.currentTarget).getAll("service_needed")].map(String).join("، "), budget_range: raw["budget_range"] ?? "", message: raw["message"] ?? "" };
    if (!consent) { setConsentError(true); setState("error"); setMessage(lang === "en" ? "Please agree to the privacy terms so we can reply to you." : "وافق على شروط الخصوصية حتى نتمكن من الرد عليك."); setOpenStep(3); return; }
    const parsed = contactSchema.safeParse({ ...brief, company_website: raw["company_website"] ?? "", startedAt: startedAt.current });
    if (!parsed.success) {
      const errors: Partial<Record<string, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0] ?? "");
        if (field && !errors[field]) errors[field] = fieldErrorText[field] ?? t.error;
      }
      setFieldErrors(errors); setState("error"); setMessage(t.error);
      const stepOf = (f: string) => ["name","brand","phone","email"].includes(f) ? 1 : ["service_needed","market"].includes(f) ? 2 : 3;
      if (Object.keys(errors)[0]) setOpenStep(stepOf(Object.keys(errors)[0]!));
      const firstField = Object.keys(errors)[0];
      const focusName = firstField === "phone" ? "phone_local" : firstField;
      if (focusName) formRef.current?.querySelector<HTMLElement>(`[name="${focusName}"]`)?.focus({ preventScroll: false });
      return;
    }
    let saved = false;
    try {
      const result = await submit({ data: parsed.data });
      saved = Boolean(result.ok);
    } catch { saved = false; }
    if (saved) trackEvent("contact_submit");
    setState("idle");
    setPopout({ brief, saved });
    formRef.current?.reset();
    startedAt.current = Date.now();
  };

  const input = "min-h-11 w-full scroll-mt-32 rounded-xl border border-border bg-card px-4 py-3 text-base outline-none transition-colors focus:border-primary";
  const labelClass = "mb-2 block text-base font-medium";
  const req = <span aria-hidden className="text-primary"> *</span>;
  const chip = "flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-border bg-card px-4 py-2.5 text-center text-base transition-colors has-checked:border-primary has-checked:bg-primary has-checked:font-semibold has-checked:text-primary-foreground hover:border-primary/60";
  const errorFor = (field: string) => fieldErrors[field]
    ? <p id={`contact-${field}-error`} role="alert" className="mt-2 text-sm text-primary">{fieldErrors[field]}</p> : null;
  const describedBy = (field: string) => fieldErrors[field] ? `contact-${field}-error` : undefined;
  const stepHead = (n: number, label: string) => (
    <button type="button" onClick={() => setOpenStep(openStep === n ? 0 : n)} aria-expanded={openStep === n} className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-primary/30 bg-card px-4 py-3 text-start transition-colors hover:border-primary">
      <span dir="ltr" className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{n}</span>
      <span className="font-display text-lg font-bold sm:text-xl">{label}</span>
      <ChevronDown className={`ms-auto size-5 shrink-0 text-primary transition-transform duration-300 ${openStep === n ? "rotate-180" : ""}`} />
    </button>
  );
  // Smooth accordion: grid-rows 0fr->1fr with Velvet ease (no layout thrash
  // beyond the opening panel), fields stay mounted so values never reset.
  const stepWrap = (n: number) => `grid transition-[grid-template-rows,opacity] duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${openStep === n ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`;
  const stepBody = "grid gap-5 overflow-hidden rounded-2xl border border-border bg-card/40 p-4 sm:p-5";

  const popMessage = popout ? buildMessage(popout.brief) : "";

  // Guided steps: Continue validates the current step and names exactly
  // which fields are still missing instead of jumping ahead blindly.
  const stepFields: Record<number, string[]> = {
    1: ["name", "brand", "phone", "email"],
    2: ["service_needed", "market"],
    3: ["budget_range", "message"],
  };
  const fieldLabel: Record<string, string> = {
    name: t.name, brand: t.brand, phone: t.phone, email: t.email,
    service_needed: t.service, market: t.market, budget_range: t.budget, message: t.message,
  };
  const validateStep = (step: number): boolean => {
    const form = formRef.current;
    if (!form) return true;
    const data = new FormData(form);
    const localPhone = String(data.get("phone_local") ?? "").replace(/[\s()-]/g, "").replace(/^0+/, "");
    const values: Record<string, string> = {
      name: String(data.get("name") ?? ""), brand: String(data.get("brand") ?? ""),
      email: String(data.get("email") ?? ""), phone: `${data.get("country_code") ?? "+20"}${localPhone}`,
      market: String(data.get("market") ?? ""),
      service_needed: data.getAll("service_needed").map(String).join(", "),
      budget_range: String(data.get("budget_range") ?? ""), message: String(data.get("message") ?? ""),
    };
    const parsed = contactSchema.safeParse({ ...values, company_website: "", startedAt: startedAt.current });
    const errors: Partial<Record<string, string>> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0] ?? "");
        if (stepFields[step]?.includes(field) && !errors[field]) errors[field] = fieldErrorText[field] ?? t.error;
      }
    }
    setFieldErrors((prev) => {
      const next = { ...prev };
      stepFields[step]?.forEach((field) => { if (errors[field]) next[field] = errors[field]; else delete next[field]; });
      return next;
    });
    const missing = Object.keys(errors);
    if (missing.length) {
      setState("error");
      setMessage(lang === "en"
        ? `Almost there — still needed: ${missing.map((f) => fieldLabel[f]).join(", ")}.`
        : `اقتربت من الإنهاء؛ ما زلنا نحتاج: ${missing.map((f) => fieldLabel[f]).join("، ")}.`);
      const focusName = missing[0] === "phone" ? "phone_local" : missing[0];
      if (focusName) form.querySelector<HTMLElement>(`[name="${focusName}"]`)?.focus({ preventScroll: false });
      return false;
    }
    setState("idle"); setMessage("");
    return true;
  };
  const goStep = (from: number, to: number) => { if (validateStep(from)) setOpenStep(to); };

  return <>
    <form ref={formRef} onSubmit={onSubmit} className="relative grid scroll-mt-28 gap-3" noValidate>
      {stepHead(1, t.step1)}
      <div className={stepWrap(1)} aria-hidden={openStep !== 1} inert={openStep !== 1}><div className={stepBody}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="contact-name" className={labelClass}>{t.name}{req}</label><input id="contact-name" required name="name" type="text" autoComplete="name" minLength={2} maxLength={100} placeholder={t.name} aria-invalid={Boolean(fieldErrors["name"])} aria-describedby={describedBy("name")} className={input} />{errorFor("name")}</div>
        <div><label htmlFor="contact-brand" className={labelClass}>{t.brand}{req}</label><input id="contact-brand" required name="brand" type="text" autoComplete="organization" minLength={2} maxLength={120} placeholder={t.brand} aria-invalid={Boolean(fieldErrors["brand"])} aria-describedby={describedBy("brand")} className={input} />{errorFor("brand")}</div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-phone" className={labelClass}>{t.phone}{req}</label>
          <div dir="ltr" className="flex gap-2">
            <select name="country_code" aria-label={t.country} defaultValue="+20" className="min-h-11 w-[8.5rem] shrink-0 rounded-xl border border-border bg-card px-2 py-3 text-base outline-none focus:border-primary">
              {COUNTRIES.map((c) => <option key={`${c.code}-${c.en}`} value={c.code}>{c.code} {lang === "en" ? c.en : c.ar}</option>)}
            </select>
            <input id="contact-phone" required name="phone_local" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={15} placeholder="1X XXXX XXXX" aria-invalid={Boolean(fieldErrors["phone"])} aria-describedby={describedBy("phone")} className={input} />
          </div>
          {errorFor("phone")}
        </div>
        <div><label htmlFor="contact-email" className={labelClass}>{t.email}{req}</label><input id="contact-email" required name="email" type="email" inputMode="email" autoComplete="email" maxLength={160} placeholder="name@example.com" dir="ltr" aria-invalid={Boolean(fieldErrors["email"])} aria-describedby={describedBy("email")} className={input} />{errorFor("email")}</div>
      </div>

        <button type="button" onClick={() => goStep(1, 2)} className="min-h-11 justify-self-start rounded-full border border-primary px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">{lang === "en" ? "Continue to your project" : "تابع إلى مشروعك"}</button>
      </div></div>
      {stepHead(2, t.step2)}
      <div className={stepWrap(2)} aria-hidden={openStep !== 2} inert={openStep !== 2}><div className={stepBody}>
      <fieldset className="rounded-2xl border border-primary/25 bg-background/60 p-4">
        <legend className={labelClass}>{t.service}{req}</legend>
        <div className="grid gap-5">
          {([
            { discipline: "Brand", name: lang === "en" ? "Identity" : "هوية" },
            { discipline: "Content", name: lang === "en" ? "Content" : "محتوى" },
            { discipline: "Performance", name: lang === "en" ? "Growth" : "نمو" },
          ]).map((group) => (
            <div key={group.discipline}>
              <p className="eyebrow mb-2.5">{group.name}</p>
              <div className="flex flex-wrap gap-2.5">
                {capabilities.filter((item) => item.discipline === group.discipline).map((item) => { const title = localized(item, "title", lang); return (
                  <label key={item.id} className={chip}><input type="checkbox" name="service_needed" value={title} className="sr-only" />{title}</label>
                ); })}
              </div>
            </div>
          ))}
        </div>
        {errorFor("service_needed")}
      </fieldset>
      <fieldset>
        <legend className={labelClass}>{t.market}{req}</legend>
        <div className="flex flex-wrap gap-2.5">
          {t.markets.map((market) => (
            <label key={market} className={chip}><input type="radio" name="market" value={market} className="sr-only" />{market}</label>
          ))}
        </div>
        {errorFor("market")}
      </fieldset>

        <button type="button" onClick={() => goStep(2, 3)} className="min-h-11 justify-self-start rounded-full border border-primary px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">{lang === "en" ? "Continue to budget & details" : "تابع إلى الميزانية والتفاصيل"}</button>
      </div></div>
      {stepHead(3, t.step3)}
      <div className={stepWrap(3)} aria-hidden={openStep !== 3} inert={openStep !== 3}><div className={stepBody}>
      <fieldset>
        <legend className={labelClass}>{t.budget}{req}</legend>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {budgetValues.map((value) => (
            <label key={value} className={chip}><input type="radio" name="budget_range" value={value} defaultChecked={initial.budget === value} className="sr-only" />{t.budgets[value]}</label>
          ))}
        </div>
        {errorFor("budget_range")}
      </fieldset>
      <div><label htmlFor="contact-message" className={labelClass}>{t.message}{req}</label><textarea id="contact-message" required name="message" minLength={10} maxLength={2000} rows={5} defaultValue={initial.message} placeholder={t.message} aria-invalid={Boolean(fieldErrors["message"])} aria-describedby={describedBy("message")} className={input} />{errorFor("message")}</div>
      </div></div>
      <input name="company_website" tabIndex={-1} autoComplete="off" className="absolute -left-[10000px] h-px w-px" aria-hidden="true" />
      {import.meta.env["VITE_TURNSTILE_SITE_KEY"] ? <div className="cf-turnstile" data-sitekey={import.meta.env["VITE_TURNSTILE_SITE_KEY"]} data-theme="dark" /> : null}
      <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl border border-border bg-card/40 p-4 text-base leading-7">
        <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setConsentError(false); }} aria-invalid={consentError} className="mt-1.5 size-5 shrink-0 accent-[oklch(72.3%_0.181_48.5)]" />
        <span>{lang === "en" ? <>I agree that Trio Vibe may use my details to reply to this request, as described in the <a href={`/${lang}/privacy`} className="font-semibold text-primary underline">privacy page</a>.</> : <>أوافق على استخدام Trio Vibe لبياناتي للرد على هذا الطلب، كما هو موضح في <a href={`/${lang}/privacy`} className="font-semibold text-primary underline">صفحة الخصوصية</a>.</>}{req}</span>
      </label>
      {consentError ? <p role="alert" className="text-sm text-primary">{lang === "en" ? "Please tick the consent box to send your request." : "حدّد خانة الموافقة لإرسال طلبك."}</p> : null}
      <button type="submit" disabled={state === "sending" || !consent} className="relative z-10 min-h-12 scroll-mt-32 scroll-mb-10 rounded-full bg-primary px-7 py-4 text-base font-semibold text-primary-foreground transition-transform hover:scale-[1.01] disabled:opacity-50">{state === "sending" ? t.sending : t.submit}</button>
      {state === "error" && message ? <p role="alert" className="text-base text-primary">{message}</p> : null}
    </form>

    <AnimatePresence>
      {popout ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={popout.saved ? t.successTitle : t.failTitle} onClick={() => setPopout(null)}>
          <motion.div initial={{ opacity: 0, y: 32, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-primary/40 bg-background p-6 shadow-2xl sm:p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.12, type: "spring", stiffness: 260, damping: 18 }} className="grid size-14 shrink-0 place-items-center rounded-full bg-primary/15 text-primary"><CheckCircle2 className="size-8" /></motion.span>
              <button type="button" onClick={() => setPopout(null)} aria-label={t.close} className="grid size-11 shrink-0 place-items-center rounded-full border border-border hover:border-primary"><X className="size-5" /></button>
            </div>
            <h3 className="mt-4 font-display text-2xl sm:text-3xl">{popout.saved ? t.successTitle : t.failTitle}</h3>
            <p className="mt-3 text-base leading-8 text-muted-foreground">{popout.saved ? t.successBody : t.failBody}</p>
            <pre className="mt-5 whitespace-pre-wrap rounded-2xl border border-border bg-card p-4 font-sans text-base leading-7">{popMessage}</pre>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <a href={`https://wa.me/201094262726?text=${encodeURIComponent(popMessage)}`} target="_blank" rel="noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-base font-semibold text-primary-foreground transition-transform hover:scale-[1.02]"><MessageCircle className="size-5" />{t.sendWhats}</a>
              <a href={`mailto:triiovibe@gmail.com?subject=${encodeURIComponent(t.mailSubject)}&body=${encodeURIComponent(popMessage)}`} className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-primary px-5 py-3.5 text-base font-semibold text-primary transition-transform hover:scale-[1.02]"><Mail className="size-5" />{t.sendMail}</a>
            </div>
            <button type="button" onClick={() => setPopout(null)} className="mt-4 min-h-11 w-full rounded-full px-5 py-2.5 text-base text-muted-foreground hover:text-primary">{t.another}</button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  </>;
}
