import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, CheckCircle2, ChevronDown, Mail, X } from "lucide-react";
import { BrandSelect, WhatsAppIcon } from "@/components/ui/brand-select";
import { RouteLink as Link } from "@/components/ui/internal-link";
import type { Lang } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { contactSchema, packServiceNeeded } from "@/lib/contact";
import { fallbackServices } from "@/lib/fallback-content";
import { submitBrief } from "@/lib/contact.functions";
import { readLeadSource, trackEvent } from "@/lib/analytics";
import {
  BUDGET_TO_FORM,
  MARKET_LABELS,
  SERVICE_CAPABILITIES,
  type ContactPrefill,
} from "@/lib/contact-prefill";

const budgetValues = ["lean", "mid", "advanced", "not-sure"] as const;

// All 42 services the site sells, from the actual data source
// (fallbackServices = legacy service pages + og-services taxonomy),
// excluding the 5 discipline/group pages (brand/content/performance/
// strategy/websites-apps). Four groups, matching og-services: legacy
// Performance services sit in Content & Performance, where the og
// taxonomy already puts advertising. DB capabilities rows (13) no
// longer limit the list; `capabilities` stays a prop for compatibility.
const GROUP_PAGE_SLUGS = new Set(["brand", "content", "performance", "strategy", "websites-apps"]);
export const CONTACT_SERVICES = fallbackServices
  .filter((item) => !GROUP_PAGE_SLUGS.has(item.slug))
  .map((item) => ({
    id: item.slug,
    discipline: item.discipline,
    group: item.discipline === "Performance" ? "Content" : item.discipline,
    title_en: item.title_en,
    title_ar: item.title_ar,
  }));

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

// Resolve calculator/plan hand-off into real control pre-selections:
// budget chip, market radio and service checkboxes — not just textarea text.
function resolveInitial(initial: ContactPrefill | undefined, lang: Lang) {
  return {
    budget: initial?.budget ? (BUDGET_TO_FORM[initial.budget] ?? "") : "",
    market: initial?.market ? (MARKET_LABELS[initial.market]?.[lang] ?? "") : "",
    service: initial?.service ?? "",
    diagnostic: initial?.intent === "diagnostic",
    // Calculator summary stays separate and editable — never dumped into
    // the client's own message box.
    message: "",
    summary: (initial?.summary ?? "").slice(0, 500),
  };
}

type FieldErrorCode = "invalid" | "phone-fix-or-clear" | "phone-or-email" | "email-fix-or-clear";

type Brief = {
  name: string;
  brand: string;
  email: string;
  phone: string;
  market: string;
  service_needed: string;
  budget_range: string;
  message: string;
};

// Cloudflare Turnstile explicit-render API (loaded on demand below).
declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: Record<string, unknown>) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
      getResponse: (widgetId?: string) => string | undefined;
    };
  }
}

export function ContactForm({
  lang,
  capabilities,
  initial: prefill,
}: {
  lang: Lang;
  capabilities: Tables<"capabilities">[];
  initial?: ContactPrefill | undefined;
}) {
  const submit = useServerFn(submitBrief);
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  // Errors are stored as codes, never as rendered text: the wording is
  // resolved from the current lang at render time, so switching language
  // retranslates live errors instead of leaving the old language behind.
  const [message, setMessage] = useState<
    | { kind: "missing"; fields: string[] }
    | { kind: "error" }
    | { kind: "consent" }
    | { kind: "turnstile" }
    | null
  >(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<string, FieldErrorCode>>>({});
  const [openStep, setOpenStep] = useState(1);
  const [completed, setCompleted] = useState<Record<number, boolean>>({});
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [countryCode, setCountryCode] = useState(
    prefill?.market === "SA" ? "+966" : prefill?.market === "AE" ? "+971" : "+20",
  );
  const [popout, setPopout] = useState<{ brief: Brief; saved: boolean } | null>(null);
  const [review, setReview] = useState<Record<string, string> | null>(null);
  const startedAt = useRef(0);
  const startedRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const turnstileSiteKey = import.meta.env["VITE_TURNSTILE_SITE_KEY"] as string | undefined;
  const turnstileRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetId = useRef<string | undefined>(undefined);
  const turnstileTokenRef = useRef("");
  const [turnstileError, setTurnstileError] = useState(false);
  const initial = resolveInitial(prefill, lang);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  // Turnstile, explicit rendering: the widget lives in step 4, which
  // starts display:none, so it is rendered the first time that step
  // opens (rendering into a hidden container can leave a broken or
  // zero-size challenge). The callback stores the token, expiry/error
  // clear it, and onSubmit sends it to the server for verification —
  // previously the widget rendered but its token was never read, so
  // every submission failed verification whenever the secret was set.
  useEffect(() => {
    if (!turnstileSiteKey || openStep !== 4 || turnstileWidgetId.current) return;
    let cancelled = false;
    const render = () => {
      if (cancelled || !turnstileRef.current || turnstileWidgetId.current) return true;
      if (!window.turnstile) return false;
      turnstileWidgetId.current = window.turnstile.render(turnstileRef.current, {
        sitekey: turnstileSiteKey,
        action: "contact_brief",
        theme: "dark",
        callback: (token: string) => {
          turnstileTokenRef.current = token;
          setTurnstileError(false);
        },
        "expired-callback": () => {
          turnstileTokenRef.current = "";
        },
        "error-callback": () => {
          turnstileTokenRef.current = "";
        },
      });
      return true;
    };
    if (render()) return;
    if (!document.getElementById("turnstile-script")) {
      const script = document.createElement("script");
      script.id = "turnstile-script";
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      document.head.appendChild(script);
    }
    const poll = window.setInterval(() => {
      if (render()) window.clearInterval(poll);
    }, 200);
    const stop = window.setTimeout(() => window.clearInterval(poll), 15000);
    return () => {
      cancelled = true;
      window.clearInterval(poll);
      window.clearTimeout(stop);
    };
  }, [openStep, turnstileSiteKey]);
  useEffect(
    () => () => {
      if (turnstileWidgetId.current) {
        try {
          window.turnstile?.remove(turnstileWidgetId.current);
        } catch {
          /* already gone */
        }
        turnstileWidgetId.current = undefined;
      }
    },
    [],
  );
  // Tokens are single-use: after any submit attempt the widget resets
  // so a retry always carries a fresh token.
  const resetTurnstile = () => {
    turnstileTokenRef.current = "";
    try {
      if (turnstileWidgetId.current) window.turnstile?.reset(turnstileWidgetId.current);
    } catch {
      /* widget not rendered yet */
    }
    const hidden = formRef.current?.querySelector<HTMLInputElement>(
      'input[name="cf-turnstile-response"]',
    );
    if (hidden) hidden.value = "";
  };
  // Success/fallback dialog: move focus into it on open, trap Tab
  // inside it, close on Escape, and return focus on close. The submit
  // button sits in step 4, which the reset folds away, so when the
  // previously focused element is no longer visible focus returns to
  // the step 1 heading instead of being dropped on <body>.
  useEffect(() => {
    if (!popout) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panel = dialogRef.current;
    panel?.focus({ preventScroll: true });
    const focusable = () => {
      if (!panel) return [];
      const all = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      const visible = all.filter((el) => el.getClientRects().length > 0);
      return visible.length ? visible : all;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setPopout(null);
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panel || !panel.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !panel.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      const target =
        previouslyFocused?.isConnected && previouslyFocused.getClientRects().length > 0
          ? previouslyFocused
          : document.getElementById("contact-step-1-head");
      target?.focus({ preventScroll: false });
    };
  }, [popout]);

  const t =
    lang === "en"
      ? {
          step1: "About you",
          step2: "Your project",
          step3: "Budget & details",
          step4: "Review & send",
          name: "Your name",
          email: "Email",
          phone: "Phone / WhatsApp",
          country: "Country code",
          brand: "Brand / business",
          market: "Market",
          service: "What do you need? Services (choose any that apply)",
          budget: "Budget band (approximate is fine)",
          message:
            "Where is your brand today? Tell us about the project (optional — not sure yet is fine).",
          submit: "Send my request",
          sending: "Sending…",
          error: "Please check the highlighted fields and try again.",
          turnstileError: "Please complete the security check, then send again.",
          choose: "Choose",
          budgets: {
            lean: "$250–800",
            mid: "$400–1,200",
            advanced: "$1,000–3,000",
            "not-sure": "Not sure yet",
          },
          markets: ["Egypt", "Saudi Arabia", "UAE", "Other"],
          optional: "optional",
          placeholders: {
            name: "e.g. Ahmed Samy",
            brand: "e.g. Noor Skincare",
            phone: "50 123 4567",
            message:
              "e.g. We sell skincare online in Egypt — ads bring visits but few orders, and we want to fix that before scaling.",
          },
          successTitle: "Your request was sent successfully",
          successBody:
            "We saved your brief — that is enough, nothing else is required. We aim to reply within one business day. If you prefer, you can also send the same message on WhatsApp or by email below.",
          failTitle: "Your message is ready",
          failBody:
            "We couldn't save your brief automatically, so please send the full message below on WhatsApp or by email — nothing is lost.",
          sendWhats: "Send on WhatsApp",
          sendMail: "Send by email",
          close: "Close",
          another: "Send another request",
          mailSubject: "New project request — Trio Vibe",
          sum: {
            name: "Name",
            brand: "Brand",
            service: "Service",
            market: "Market",
            budget: "Budget",
            phone: "Phone / WhatsApp",
            email: "Email",
            details: "Project details",
          },
        }
      : {
          step1: "عنك",
          step2: "مشروعك",
          step3: "الميزانية والتفاصيل",
          step4: "المراجعة والإرسال",
          name: "اسمك",
          email: "البريد الإلكتروني",
          phone: "رقم الهاتف / واتساب",
          country: "كود الدولة",
          brand: "العلامة / اسم نشاطك",
          market: "السوق",
          service: "محتاج إيه؟ الخدمات اللي تنطبق عليك (اختار كل اللي ينطبق)",
          budget: "نطاق ميزانيتك التقريبية (تقريبي عادي)",
          message:
            "علامتك واقفة فين النهاردة؟ احكي لنا عن مشروعك (اختياري — لو لسه مش متأكد، عادي).",
          submit: "إرسال الطلب",
          sending: "بنرسل طلبك…",
          error: "راجع الخانات اللي عليها علامة حمرا وحاول تاني.",
          turnstileError: "كمّل خطوة التحقق الأمني وبعدين ابعت تاني.",
          choose: "اختار",
          budgets: {
            lean: "$250–800",
            mid: "$400–1,200",
            advanced: "$1,000–3,000",
            "not-sure": "غير متأكد بعد",
          },
          markets: ["مصر", "السعودية", "الإمارات", "أخرى"],
          optional: "اختياري",
          placeholders: {
            name: "مثال: أحمد سامي",
            brand: "مثال: نور للعناية بالبشرة",
            phone: "50 123 4567",
            message:
              "مثال: نبيع منتجات عناية بالبشرة أونلاين في مصر، والإعلانات تجيب زيارات لكن الطلبات قليلة، وعايزين نصلح ده قبل التوسع.",
          },
          successTitle: "وصلنا طلبك بنجاح",
          successBody:
            "حفظنا طلبك، وكده كفاية ومش مطلوب منك حاجة تانية. هنرد خلال يوم عمل واحد. ولو حابب، تقدر تبعت نفس الرسالة واتساب أو إيميل من تحت.",
          failTitle: "رسالتك جاهزة للإرسال",
          failBody:
            "معرفناش نحفظ طلبك تلقائيًا، فابعت الرسالة كاملة من تحت واتساب أو إيميل، ومفيش حاجة ضاعت.",
          sendWhats: "ابعت على واتساب",
          sendMail: "ابعت بالإيميل",
          close: "إغلاق",
          another: "ابعت طلب تاني",
          mailSubject: "طلب مشروع جديد — Trio Vibe",
          sum: {
            name: "الاسم",
            brand: "العلامة",
            service: "الخدمة",
            market: "السوق",
            budget: "الميزانية",
            phone: "الهاتف / واتساب",
            email: "البريد",
            details: "تفاصيل المشروع",
          },
        };
  const fieldErrorText: Record<string, string> =
    lang === "en"
      ? {
          name: "Please enter your name (at least 2 characters).",
          email: "Please enter a valid email address.",
          phone: "Please enter a valid phone number.",
          brand: initial.diagnostic
            ? "Brand is optional — leave it blank, or enter at least 2 characters."
            : "Please enter your brand or business name.",
          market: "Please choose your market.",
          service_needed: "Please choose at least one service.",
          budget_range: "Please choose a budget range.",
          message: "Your message is too long — please keep it to 2,000 characters or less.",
        }
      : {
          name: "اكتب اسمك (حرفين على الأقل).",
          email: "اكتب بريد إلكتروني صحيح.",
          phone: "اكتب رقم هاتف صحيح.",
          brand: initial.diagnostic
            ? "العلامة اختيارية؛ سيبها فاضية أو اكتب حرفين على الأقل."
            : "اكتب اسم العلامة أو النشاط.",
          market: "اختار السوق اللي هتشتغل فيه.",
          service_needed: "اختار خدمة واحدة على الأقل.",
          budget_range: "اختار نطاق ميزانيتك.",
          message: "رسالتك طويلة؛ اختصرها إلى 2000 حرف أو أقل.",
        };

  // One diagnostic definition everywhere in this form: a review with a
  // reply within one business day naming the starting point and the
  // first fix. No free-call promise and no invented duration or price.
  const diagnosticNext =
    lang === "en"
      ? "We review your current position and reply within one business day with the starting point and the first fix."
      : "هنراجع وضعك الحالي ونرد خلال يوم عمل واحد بنقطة البداية وأول حاجة محتاجة تتصلح.";
  const successBody = initial.diagnostic
    ? lang === "en"
      ? `We saved your diagnostic request — that is enough, nothing else is required. ${diagnosticNext} If you prefer, you can also send the same message on WhatsApp or by email below.`
      : `حفظنا طلب التشخيص، وكده كفاية ومش مطلوب منك حاجة تانية. ${diagnosticNext} ولو حابب، تقدر تبعت نفس الرسالة واتساب أو إيميل من تحت.`
    : t.successBody;

  const buildMessage = (b: Brief) =>
    [
      lang === "en"
        ? "Hello Trio Vibe, I'd like to start a project."
        : "أهلًا Trio Vibe، حابب أبدأ مشروع.",
      `${t.sum.name}: ${b.name}`,
      ...(b.brand ? [`${t.sum.brand}: ${b.brand}`] : []),
      `${t.sum.service}: ${b.service_needed}`,
      `${t.sum.market}: ${b.market}`,
      ...(b.budget_range
        ? [
            `${t.sum.budget}: ${t.budgets[b.budget_range as keyof typeof t.budgets] ?? b.budget_range}`,
          ]
        : []),
      ...(b.phone ? [`${t.sum.phone}: ${b.phone}`] : []),
      ...(b.email ? [`${t.sum.email}: ${b.email}`] : []),
      ...(b.message ? [`${t.sum.details}: ${b.message}`] : []),
    ].join("\n");

  // --- Validation helpers -------------------------------------------------
  const stepFields: Record<number, string[]> = {
    1: ["name", "brand", "phone", "email"],
    2: ["service_needed", "market"],
    3: ["budget_range", "message"],
    4: [],
  };
  const stepOf = (f: string) =>
    stepFields[1]!.includes(f) ? 1 : stepFields[2]!.includes(f) ? 2 : 3;
  const fieldLabel: Record<string, string> = {
    name: t.name,
    brand: t.brand,
    phone: t.phone,
    email: t.email,
    service_needed: t.service,
    market: t.market,
    budget_range: t.budget,
    message: t.message,
  };
  const collect = (form: HTMLFormElement) => {
    const data = new FormData(form);
    const code = String(data.get("country_code") ?? "+20");
    // Egyptian numbers are typed with a leading 0 locally (010…); with the
    // +20 dial code that single zero is dropped, never all leading zeros.
    // Accept a pasted full number too: drop a repeated dial code, then
    // the single local leading zero (010… with +20 selected).
    const dialDigits = code.replace(/\D/g, "");
    let local = String(data.get("phone_local") ?? "")
      .replace(/[\s()-]/g, "")
      .replace(/^\+/, "");
    if (dialDigits && local.startsWith(dialDigits) && local.length > dialDigits.length + 5)
      local = local.slice(dialDigits.length);
    local = local.replace(/^0/, "");
    const packed = packServiceNeeded(data.getAll("service_needed").map(String));
    const values: Record<string, string> = {
      name: String(data.get("name") ?? ""),
      brand: String(data.get("brand") ?? ""),
      email: String(data.get("email") ?? "").trim(),
      phone: local ? `${code}${local}` : "",
      market: String(data.get("market") ?? ""),
      service_needed: packed.service_needed,
      budget_range: String(data.get("budget_range") ?? ""),
      message: [
        String(data.get("message") ?? "").trim(),
        packed.overflow.length
          ? `— ${lang === "en" ? "More services chosen" : "خدمات إضافية مختارة"}: ${packed.overflow.join("، ")}`
          : "",
        String(data.get("summary_prefill") ?? "").trim()
          ? `— ${lang === "en" ? "Calculator summary" : "ملخص الحاسبة"}:\n${String(data.get("summary_prefill")).trim()}`
          : "",
      ]
        .filter(Boolean)
        .join("\n\n"),
    };
    return { data, code, local, values };
  };
  const validateValues = (values: Record<string, string>, code: string, local: string) => {
    const errors: Partial<Record<string, FieldErrorCode>> = {};
    const parsed = contactSchema.safeParse({
      ...values,
      intent: initial.diagnostic ? ("diagnostic" as const) : ("project" as const),
      company_website: "",
      startedAt: startedAt.current,
    });
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0] ?? "");
        if (field && field in fieldLabel && !errors[field]) errors[field] = "invalid";
      }
    }
    // Real Egyptian mobile shape: 010/011/012/015 + 8 digits (10 digits
    // once the leading zero is dropped for +20). Other countries: 6–14 digits.
    // Phone OR email: validate whichever was given; require at least one.
    if (local) {
      const phoneOk = code === "+20" ? /^1[0125]\d{8}$/.test(local) : /^\d{6,14}$/.test(local);
      if (!phoneOk) errors["phone"] = values["email"] ? "phone-fix-or-clear" : "invalid";
    } else if (!values["email"]) {
      errors["phone"] = "phone-or-email";
      delete errors["email"];
    } else {
      delete errors["phone"];
    }
    if (!values["email"]) delete errors["email"];
    else if (errors["email"] && local && !errors["phone"]) {
      errors["email"] = "email-fix-or-clear";
    }
    return errors;
  };
  const focusField = (field: string) => {
    // Wait a frame so the target step is un-hidden before focusing.
    // Scroll the error banner into view first (its scroll-mt clears the
    // fixed header), then focus without scrolling: focusing with scroll
    // pushed the banner's top under the header in Arabic (2026-12-17
    // review). The field sits in the same step, right below the banner.
    requestAnimationFrame(() => {
      const name = field === "phone" ? "phone_local" : field === "consent" ? "consent" : field;
      const el = formRef.current?.querySelector<HTMLElement>(`[name="${name}"]`);
      // Consent sits far below the banner (step 4 review): scroll to
      // the checkbox itself there; steps 1-3 fields fit under the
      // banner in one viewport, so banner-first keeps both visible.
      if (field === "consent") {
        el?.focus({ preventScroll: false });
        return;
      }
      bannerRef.current?.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
      el?.focus({ preventScroll: true });
    });
  };
  const refreshCompleted = () => {
    const form = formRef.current;
    if (!form) return;
    const { values, code, local } = collect(form);
    const errors = validateValues(values, code, local);
    setCompleted({
      1: stepFields[1]!.every((f) => !errors[f]),
      2: stepFields[2]!.every((f) => !errors[f]),
      3: stepFields[3]!.every((f) => !errors[f]),
      4: false,
    });
  };
  // Mount-only: reflect prefilled controls in the completion badges.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    refreshCompleted();
  }, []);
  const validateFieldOnBlur = (event: React.FocusEvent<HTMLFormElement>) => {
    const target = event.target as unknown as HTMLInputElement;
    const field = target.name === "phone_local" ? "phone" : target.name;
    if (!["name", "brand", "phone", "email", "message"].includes(field)) return;
    const form = formRef.current;
    if (!form) return;
    const { values, code, local } = collect(form);
    const hasValue = field === "phone" ? Boolean(local) : Boolean(values[field]?.trim());
    if (!hasValue && !fieldErrors[field] && state !== "error") return;
    const errs = validateValues(values, code, local);
    const fields = field === "phone" || field === "email" ? ["phone", "email"] : [field];
    setFieldErrors((prev) => {
      const next = { ...prev };
      for (const f of fields) {
        if (errs[f]) next[f] = errs[f];
        else delete next[f];
      }
      return next;
    });
  };
  const validateStep = (step: number): boolean => {
    const form = formRef.current;
    if (!form) return true;
    const { values, code, local } = collect(form);
    const all = validateValues(values, code, local);
    const errors: Partial<Record<string, FieldErrorCode>> = {};
    for (const field of stepFields[step]!) if (all[field]) errors[field] = all[field];
    setFieldErrors((prev) => {
      const next = { ...prev };
      stepFields[step]!.forEach((field) => {
        if (errors[field]) next[field] = errors[field];
        else delete next[field];
      });
      return next;
    });
    refreshCompleted();
    const missing = Object.keys(errors);
    if (missing.length) {
      setState("error");
      setMessage({ kind: "missing", fields: missing });
      setOpenStep(step);
      focusField(missing[0]!);
      return false;
    }
    setState("idle");
    setMessage(null);
    return true;
  };
  // No step jumping: opening a later step first validates every step
  // before it and stops on the first incomplete one. Going back is free.
  const requestStep = (n: number) => {
    if (openStep === n) {
      setOpenStep(0);
      return;
    }
    for (let step = 1; step < n; step++) if (!validateStep(step)) return;
    if (n === 4 && formRef.current) setReview(collect(formRef.current).values);
    setOpenStep(n);
  };
  const goStep = (from: number, to: number) => {
    if (!validateStep(from)) return;
    trackEvent("contact_form_step_complete", { step: from });
    if (to === 4 && formRef.current) setReview(collect(formRef.current).values);
    setOpenStep(to);
    requestAnimationFrame(() =>
      document.getElementById(`contact-step-${to}-head`)?.focus({ preventScroll: false }),
    );
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    const form = event.currentTarget;
    const { data, code, local, values } = collect(form);
    const brief: Brief = {
      name: values["name"]!,
      brand: values["brand"]!,
      email: values["email"]!,
      phone: values["phone"]!,
      market: values["market"]!,
      service_needed: values["service_needed"]!,
      budget_range: values["budget_range"]!,
      message: values["message"]!,
    };
    const errors = validateValues(values, code, local);
    if (Object.keys(errors).length || !consent) {
      setFieldErrors(errors);
      setConsentError(!consent);
      setState("error");
      const missing = Object.keys(errors);
      setMessage(!consent && !missing.length ? { kind: "consent" } : { kind: "error" });
      setOpenStep(missing.length ? stepOf(missing[0]!) : 4);
      focusField(missing[0] ?? "consent");
      refreshCompleted();
      return;
    }
    // Turnstile token: callback value first, then the hidden
    // cf-turnstile-response input the widget injects, then the API.
    // When a site key is configured a missing token stops the submit
    // here with a clear error instead of failing silently server-side.
    const turnstileToken =
      turnstileTokenRef.current ||
      String(data.get("cf-turnstile-response") ?? "").trim() ||
      window.turnstile?.getResponse(turnstileWidgetId.current) ||
      "";
    if (turnstileSiteKey && !turnstileToken) {
      setState("error");
      setTurnstileError(true);
      setMessage({ kind: "turnstile" });
      setOpenStep(4);
      requestAnimationFrame(() => turnstileRef.current?.focus({ preventScroll: false }));
      return;
    }
    setTurnstileError(false);
    setFieldErrors({});
    setState("sending");
    const intent = initial.diagnostic ? ("diagnostic" as const) : ("project" as const);
    const leadSource = readLeadSource();
    // One deduplication id for the stored lead, the webhook and the
    // dormant GA4/Meta lead events (future CAPI dedupe).
    const eventId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `lead-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const parsed = contactSchema.safeParse({
      ...brief,
      intent,
      lead_source: leadSource,
      event_id: eventId,
      consent: true,
      consent_version: "reply-2026-12",
      turnstileToken: turnstileToken || undefined,
      company_website: String(data.get("company_website") ?? ""),
      startedAt: startedAt.current,
    });
    let saved = false;
    let failureCode: string | undefined;
    if (parsed.success) {
      try {
        const result = await submit({ data: parsed.data });
        saved = Boolean(result.ok);
        if (!result.ok) failureCode = result.code;
      } catch {
        saved = false;
      }
    }
    resetTurnstile();
    // A rejected/expired token is fixable on the spot: stay on the
    // form (values intact, widget already reset) with a clear error.
    // Other failures keep the WhatsApp/email fallback popout below.
    if (failureCode === "turnstile_missing" || failureCode === "turnstile_failed") {
      setState("error");
      setTurnstileError(true);
      setMessage({ kind: "turnstile" });
      setOpenStep(4);
      requestAnimationFrame(() => turnstileRef.current?.focus({ preventScroll: false }));
      return;
    }
    if (saved) {
      // GA4 standard generate_lead (Meta: standard Lead). Code only —
      // with no GA4/Pixel IDs configured nothing is loaded or sent.
      // No value/currency: none is known at lead stage, none invented.
      trackEvent("generate_lead", {
        event_id: eventId,
        intent,
        method: "contact_form",
        ...(leadSource.utm_source ? { utm_source: leadSource.utm_source } : {}),
        ...(leadSource.utm_medium ? { utm_medium: leadSource.utm_medium } : {}),
        ...(leadSource.utm_campaign ? { utm_campaign: leadSource.utm_campaign } : {}),
      });
      trackEvent("contact_submit", { intent });
    }
    setState("idle");
    setPopout({ brief, saved });
    form.reset();
    setConsent(false);
    setConsentError(false);
    setOpenStep(1);
    startedAt.current = Date.now();
    requestAnimationFrame(refreshCompleted);
  };

  const input =
    "min-h-14 w-full scroll-mt-40 row-surface px-5 py-3.5 text-base outline-none transition-colors duration-200 placeholder:font-normal focus:border-primary";
  // Clear red error state: red border + ring, not just coloured text.
  const inputCls = (field: string) =>
    fieldErrors[field]
      ? `${input} border-red-400 ring-1 ring-red-400/70 focus:border-red-400`
      : input;
  const groupCls = (field: string) =>
    `scroll-mt-40 rounded-2xl border p-4 sm:p-5 ${fieldErrors[field] ? "border-red-400 ring-1 ring-red-400/70" : "border-border/60"}`;
  const labelClass = "type-card-title mb-2.5 block [unicode-bidi:plaintext]";
  const req = (
    <span aria-hidden className="text-primary">
      {" "}
      *
    </span>
  );
  // Diagnostic path only: brand and budget are optional and say so,
  // instead of carrying the required asterisk.
  const optionalTag = (
    <bdi className="text-sm font-normal text-muted-foreground"> ({t.optional})</bdi>
  );
  // Phone and email are not both optional: either one alone is enough,
  // and the label says exactly that instead of a bare "(optional)".
  const oneOfTag = (
    <bdi className="text-sm font-normal text-primary">
      {" "}
      ({lang === "en" ? "one is enough" : "واحد كفاية"})
    </bdi>
  );
  const chip =
    "flex min-h-12 scroll-mt-40 cursor-pointer items-center justify-center rounded-full border border-border bg-card px-5 py-3 text-center text-base transition-colors duration-200 has-checked:border-primary has-checked:bg-[image:var(--gradient-cta)] has-checked:font-bold has-checked:text-primary-foreground has-checked:shadow-card hover:border-primary/60 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary";
  // Reserved error slot: the line is always there (empty = nbsp), so an
  // error appearing/clearing never pushes the form up or down.
  const errorText = (field: string): string | undefined => {
    switch (fieldErrors[field]) {
      case "invalid":
        return fieldErrorText[field] ?? t.error;
      case "phone-fix-or-clear":
        return lang === "en"
          ? "Fix this phone number, or clear it — your email alone is enough."
          : "صلّح رقم الهاتف أو امسحه، البريد اللي سيبته كفاية.";
      case "phone-or-email":
        return lang === "en"
          ? "Leave a phone/WhatsApp number or an email — one is enough for us to reply."
          : "سيب رقم هاتف/واتساب أو بريد إلكتروني، واحد منهم كفاية عشان نرد عليك.";
      case "email-fix-or-clear":
        return lang === "en"
          ? "Fix this email, or clear it — your phone/WhatsApp alone is enough."
          : "صلّح البريد الإلكتروني أو امسحه، رقم الهاتف/واتساب اللي سيبته كفاية.";
      default:
        return undefined;
    }
  };
  const errorFor = (field: string) => (
    <p
      id={`contact-${field}-error`}
      role={fieldErrors[field] ? "alert" : undefined}
      aria-hidden={!fieldErrors[field]}
      className="mt-1.5 min-h-5 text-sm font-medium leading-5 text-red-300"
    >
      {errorText(field) ?? "\u00a0"}
    </p>
  );
  const messageText = !message
    ? ""
    : message.kind === "missing"
      ? lang === "en"
        ? `Almost there — still needed: ${message.fields.map((f) => fieldLabel[f]).join(", ")}.`
        : `قربت تخلص، لسه ناقص: ${message.fields.map((f) => fieldLabel[f]).join("، ")}.`
      : message.kind === "consent"
        ? lang === "en"
          ? "Please agree to the privacy terms so we can reply to you."
          : "وافق على شروط الخصوصية عشان نقدر نرد عليك."
        : message.kind === "turnstile"
          ? t.turnstileError
          : t.error;
  const describedBy = (field: string) =>
    fieldErrors[field] ? `contact-${field}-error` : undefined;
  const stepHead = (n: number, label: string) => (
    <button
      type="button"
      id={`contact-step-${n}-head`}
      onClick={() => requestStep(n)}
      aria-expanded={openStep === n}
      aria-controls={`contact-step-${n}-body`}
      className="flex min-h-16 w-full scroll-mt-36 items-center gap-4 card-accent px-5 py-4 text-start transition-colors hover:border-primary"
    >
      <span
        dir="ltr"
        className={`grid size-11 shrink-0 place-items-center rounded-full text-base font-black ${completed[n] ? "bg-primary text-primary-foreground" : "border border-primary/50 text-primary"}`}
      >
        {completed[n] ? <Check aria-hidden className="size-5" /> : n}
      </span>
      <span className="type-title">{label}</span>
      {completed[n] ? (
        <span className="text-sm font-semibold text-primary">
          {lang === "en" ? "Complete" : "مكتمل"}
        </span>
      ) : null}
      <ChevronDown
        aria-hidden
        className={`ms-auto size-5 shrink-0 text-primary transition-transform duration-300 ${openStep === n ? "rotate-180" : ""}`}
      />
    </button>
  );
  // Closed steps are display:none — actually folded, not just transparent
  // or clipped — while staying mounted so entered values never reset.
  const stepWrap = (n: number) => (openStep === n ? "grid" : "hidden");
  const stepBody = "grid gap-4 card-surface/40 p-3 sm:p-5";

  const popMessage = popout ? buildMessage(popout.brief) : "";
  // Capability ids pre-checked from the calculator's service choice.
  const preCheckedServices = new Set<string>();
  for (const group of SERVICE_CAPABILITIES[initial.service] ?? []) {
    const hit =
      group.titles
        .map((title) =>
          CONTACT_SERVICES.find((item) => item.title_en === title || item.title_ar === title),
        )
        .find(Boolean) ??
      CONTACT_SERVICES.find(
        (item) => item.discipline === group.discipline || item.group === group.discipline,
      );
    if (hit) preCheckedServices.add(hit.id);
  }
  void capabilities;

  return (
    <>
      <form
        ref={formRef}
        onSubmit={onSubmit}
        onFocus={() => {
          if (!startedRef.current) {
            startedRef.current = true;
            trackEvent("contact_form_start", {
              intent: initial.diagnostic ? "diagnostic" : "project",
            });
          }
        }}
        onBlur={validateFieldOnBlur}
        onChange={(e) => {
          refreshCompleted();
          const name = (e.target as unknown as HTMLInputElement).name;
          const field = name === "phone_local" ? "phone" : name;
          if (field && fieldErrors[field]) {
            const { values, code, local } = collect(e.currentTarget);
            const errs = validateValues(values, code, local);
            if (!errs[field])
              setFieldErrors((prev) => {
                const next = { ...prev };
                delete next[field];
                return next;
              });
          }
        }}
        className="relative grid scroll-mt-36 gap-4"
        noValidate
      >
        {/* Step indicator + progress: where you are, what is done, how far
          is left. Non-interactive on purpose — the step heads below are
          the controls, and they validate before moving (no jumping). */}
        <div className="panel-surface-soft px-4 py-4 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-base font-black">
              {lang === "en"
                ? `Step ${openStep === 0 ? 1 : openStep} of 4`
                : `خطوة ${openStep === 0 ? 1 : openStep} من 4`}
            </p>
            <p className="text-sm font-medium text-muted-foreground">
              {[1, 2, 3].filter((n) => completed[n]).length === 3
                ? lang === "en"
                  ? "Almost done — review and send"
                  : "قربت تخلص، راجع وابعت"
                : lang === "en"
                  ? "4 short steps"
                  : "4 خطوات قصيرة"}
            </p>
          </div>
          <ol
            className="grid-cards mt-2.5 grid grid-cols-4 gap-1.5"
            aria-label={lang === "en" ? "Form steps" : "خطوات النموذج"}
          >
            {(lang === "en"
              ? ["About", "Project", "Budget", "Review"]
              : ["عنك", "مشروعك", "الميزانية", "المراجعة"]
            ).map((label, i) => {
              const n = i + 1;
              const current = (openStep === 0 ? 1 : openStep) === n;
              return (
                <li
                  key={label}
                  aria-current={current ? "step" : undefined}
                  className={`flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-1.5 text-center ${current ? "border-primary bg-primary/10 text-foreground" : completed[n] ? "border-primary/40 text-primary" : "border-border text-muted-foreground"}`}
                >
                  <span
                    dir="ltr"
                    className={`grid size-6 place-items-center rounded-full text-xs font-bold ${completed[n] ? "bg-primary text-primary-foreground" : current ? "bg-primary text-primary-foreground" : "border border-border"}`}
                  >
                    {completed[n] ? <Check aria-hidden className="size-3.5" /> : n}
                  </span>
                  <span className="whitespace-nowrap text-[13px] font-semibold leading-5">
                    {label}
                  </span>
                </li>
              );
            })}
          </ol>
          <div
            role="progressbar"
            aria-label={lang === "en" ? "Form progress" : "تقدم النموذج"}
            aria-valuemin={1}
            aria-valuemax={4}
            aria-valuenow={openStep === 0 ? 1 : openStep}
            className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/10"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${((openStep === 0 ? 1 : openStep) / 4) * 100}%` }}
            />
          </div>
        </div>
        {/* Reserved slot: the summary error never pushes the steps down. */}
        <div ref={bannerRef} aria-live="polite" className="scroll-mt-32 empty:hidden">
          {state === "error" && message ? (
            <p
              role="alert"
              className="flex min-h-11 items-center rounded-2xl border border-red-400/70 bg-red-400/10 px-4 py-2 text-base font-medium leading-6 text-red-200 [unicode-bidi:plaintext]"
            >
              {messageText}
            </p>
          ) : null}
        </div>
        {stepHead(1, t.step1)}
        <div
          id="contact-step-1-body"
          role="region"
          aria-labelledby="contact-step-1-head"
          className={stepWrap(1)}
          aria-hidden={openStep !== 1}
          inert={openStep !== 1}
        >
          <div className={stepBody}>
            <div className="grid-cards grid sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className={labelClass}>
                  {t.name}
                  {req}
                </label>
                <input
                  id="contact-name"
                  required
                  name="name"
                  type="text"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  placeholder={t.placeholders.name}
                  aria-invalid={fieldErrors["name"] ? true : undefined}
                  aria-describedby={describedBy("name")}
                  className={inputCls("name")}
                />
                {errorFor("name")}
              </div>
              <div>
                <label htmlFor="contact-brand" className={labelClass}>
                  {t.brand}
                  {initial.diagnostic ? optionalTag : req}
                </label>
                <input
                  id="contact-brand"
                  required={!initial.diagnostic}
                  name="brand"
                  type="text"
                  autoComplete="organization"
                  minLength={initial.diagnostic ? undefined : 2}
                  maxLength={120}
                  placeholder={t.placeholders.brand}
                  aria-invalid={fieldErrors["brand"] ? true : undefined}
                  aria-describedby={describedBy("brand")}
                  className={inputCls("brand")}
                />
                {errorFor("brand")}
              </div>
            </div>
            <div className="grid-cards grid sm:grid-cols-2">
              <div>
                <label htmlFor="contact-phone" className={labelClass}>
                  {t.phone}
                  {oneOfTag}
                </label>
                <div dir="ltr" className="flex gap-2">
                  <BrandSelect
                    name="country_code"
                    value={countryCode}
                    onChange={(v) => {
                      setCountryCode(v);
                      requestAnimationFrame(refreshCompleted);
                    }}
                    label={t.country}
                    placeholder="+20"
                    className="w-40 shrink-0 sm:w-44"
                    options={COUNTRIES.map((c) => ({
                      value: c.code,
                      label: lang === "en" ? `${c.code} ${c.en}` : `${c.ar} \u2066${c.code}\u2069`,
                    }))}
                  />
                  <input
                    id="contact-phone"
                    name="phone_local"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    maxLength={15}
                    dir="ltr"
                    placeholder={countryCode === "+20" ? "10xx xxx xxxx" : t.placeholders.phone}
                    aria-invalid={fieldErrors["phone"] ? true : undefined}
                    aria-describedby={[describedBy("phone"), "contact-phone-hint"]
                      .filter(Boolean)
                      .join(" ")}
                    className={`${inputCls("phone")} min-w-0 flex-1`}
                  />
                </div>
                <p
                  id="contact-phone-hint"
                  className="mt-2 min-h-5 text-sm leading-5 text-muted-foreground"
                >
                  {countryCode === "+20" ? (
                    lang === "en" ? (
                      <>
                        Egyptian mobile without the leading zero,{" "}
                        <span dir="ltr" className="whitespace-nowrap">
                          e.g. 10xx xxx xxxx.
                        </span>
                      </>
                    ) : (
                      <>
                        رقم موبايل مصري بدون صفر البداية، مثال:{" "}
                        <bdi dir="ltr" className="whitespace-nowrap">
                          10xx xxx xxxx
                        </bdi>
                        .
                      </>
                    )
                  ) : lang === "en" ? (
                    "Your mobile without the country code."
                  ) : (
                    "رقم موبايلك بدون كود الدولة."
                  )}
                </p>
                {errorFor("phone")}
              </div>
              <div>
                <label htmlFor="contact-email" className={labelClass}>
                  {t.email}
                  {oneOfTag}
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={160}
                  placeholder="name@example.com"
                  dir="ltr"
                  aria-invalid={fieldErrors["email"] ? true : undefined}
                  aria-describedby={describedBy("email")}
                  className={inputCls("email")}
                />
                {errorFor("email")}
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              {lang === "en"
                ? "Phone/WhatsApp or email — one is enough. Leave whichever you actually check."
                : "هاتف/واتساب أو بريد إلكتروني، واحد منهم كفاية. سيب اللي بتتابعه فعلًا."}
            </p>
            <button
              type="button"
              onClick={() => goStep(1, 2)}
              className="min-h-12 w-full rounded-full px-6 py-3 text-base font-bold btn-primary sm:w-auto sm:justify-self-start"
            >
              {lang === "en" ? "Continue to your project" : "تابع إلى مشروعك"}
            </button>
          </div>
        </div>
        {stepHead(2, t.step2)}
        <div
          id="contact-step-2-body"
          role="region"
          aria-labelledby="contact-step-2-head"
          className={stepWrap(2)}
          aria-hidden={openStep !== 2}
          inert={openStep !== 2}
        >
          <div className={stepBody}>
            <fieldset
              aria-describedby={describedBy("service_needed")}
              className={`${groupCls("service_needed")} bg-background/60`}
            >
              <legend className={labelClass}>
                {t.service}
                {req}
              </legend>
              <p className="mb-4 text-sm leading-6 text-muted-foreground">
                {lang === "en"
                  ? "Pick every service that fits — not sure yet is a valid answer too."
                  : "اختار كل خدمة تنطبق عليك، ولو لسه مش متأكد فده اختيار موجود تحت."}
              </p>
              <div className="grid gap-4">
                {[
                  {
                    group: "Strategy",
                    name: lang === "en" ? "Marketing & Strategy" : "التسويق والاستراتيجية",
                  },
                  {
                    group: "Brand",
                    name: lang === "en" ? "Branding & Design" : "العلامة والتصميم",
                  },
                  {
                    group: "Content",
                    name:
                      lang === "en"
                        ? "Content, Digital Marketing & Performance"
                        : "المحتوى والتسويق الرقمي والأداء",
                  },
                  { group: "Web", name: lang === "en" ? "Websites & Apps" : "المواقع والتطبيقات" },
                ].map((group) => (
                  <div key={group.group}>
                    <p className="eyebrow mb-2.5">{group.name}</p>
                    <div className="flex flex-wrap gap-2.5">
                      {CONTACT_SERVICES.filter((item) => item.group === group.group).map((item) => {
                        const title = lang === "ar" ? item.title_ar : item.title_en;
                        return (
                          <label key={item.id} className={chip}>
                            <input
                              type="checkbox"
                              name="service_needed"
                              value={title}
                              defaultChecked={preCheckedServices.has(item.id)}
                              className="sr-only"
                            />
                            {title}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5">
                <label className={chip}>
                  <input
                    type="checkbox"
                    name="service_needed"
                    value={
                      lang === "en"
                        ? "Marketing diagnostic — help me decide"
                        : "تشخيص تسويقي — ساعدوني في الاختيار"
                    }
                    defaultChecked={initial.diagnostic}
                    className="sr-only"
                  />
                  {lang === "en"
                    ? "Not sure yet — help me decide"
                    : "لست متأكدًا بعد — ساعدوني في الاختيار"}
                </label>
              </div>
              {errorFor("service_needed")}
            </fieldset>
            <fieldset aria-describedby={describedBy("market")} className={groupCls("market")}>
              <legend className={labelClass}>
                {t.market}
                {req}
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {t.markets.map((market) => (
                  <label key={market} className={chip}>
                    <input
                      type="radio"
                      required
                      name="market"
                      value={market}
                      defaultChecked={initial.market === market}
                      className="sr-only"
                    />
                    {market}
                  </label>
                ))}
              </div>
              {errorFor("market")}
            </fieldset>

            <button
              type="button"
              onClick={() => goStep(2, 3)}
              className="min-h-12 w-full rounded-full px-6 py-3 text-base font-bold btn-primary sm:w-auto sm:justify-self-start"
            >
              {lang === "en" ? "Continue to budget & details" : "تابع إلى الميزانية والتفاصيل"}
            </button>
          </div>
        </div>
        {stepHead(3, t.step3)}
        <div
          id="contact-step-3-body"
          role="region"
          aria-labelledby="contact-step-3-head"
          className={stepWrap(3)}
          aria-hidden={openStep !== 3}
          inert={openStep !== 3}
        >
          <div className={stepBody}>
            <fieldset
              aria-describedby={describedBy("budget_range")}
              className={groupCls("budget_range")}
            >
              <legend className={labelClass}>
                {t.budget}
                {initial.diagnostic ? optionalTag : req}
              </legend>
              <p className="mb-4 text-sm leading-6 text-muted-foreground">
                {lang === "en"
                  ? "A band, not a final price — scope, final price and currency are fixed in writing before any work starts."
                  : "ده نطاق تقريبي مش سعر نهائي؛ حجم الشغل والسعر النهائي وعملته بيتثبتوا كتابةً قبل ما نبدأ."}
              </p>
              <div className="grid-cards grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {budgetValues.map((value) => (
                  <label key={value} className={`${chip} min-h-14 text-lg font-bold`}>
                    <input
                      type="radio"
                      required={!initial.diagnostic}
                      name="budget_range"
                      value={value}
                      defaultChecked={initial.budget === value}
                      className="sr-only"
                    />
                    <span dir="ltr">{t.budgets[value]}</span>
                  </label>
                ))}
              </div>
              {errorFor("budget_range")}
            </fieldset>
            <div>
              <label htmlFor="contact-message" className={labelClass}>
                {t.message}
              </label>
              <textarea
                id="contact-message"
                name="message"
                maxLength={2000}
                rows={5}
                defaultValue={initial.message}
                placeholder={t.placeholders.message}
                aria-invalid={fieldErrors["message"] ? true : undefined}
                aria-describedby={[describedBy("message"), "contact-message-hint"]
                  .filter(Boolean)
                  .join(" ")}
                className={inputCls("message")}
              />
              <p id="contact-message-hint" className="mt-2 text-sm text-muted-foreground">
                {lang === "en"
                  ? "Optional — a short note is fine, or leave it blank. Up to 2,000 characters."
                  : "اختياري — سطرين كفاية، أو سيبه فاضي. لحد 2000 حرف."}
              </p>
              {errorFor("message")}
            </div>
            {initial.diagnostic && !initial.summary ? (
              <input
                type="hidden"
                name="summary_prefill"
                value={
                  lang === "en"
                    ? "Request: marketing diagnostic — review and reply within one business day with the starting point and the first fix."
                    : "الطلب: تشخيص تسويقي — مراجعة ورد خلال يوم عمل واحد بنقطة البداية وأول إصلاح."
                }
              />
            ) : null}
            {initial.summary ? (
              <div className="rounded-2xl border border-primary/30 bg-background/60 p-4">
                <label htmlFor="contact-summary" className={labelClass}>
                  {lang === "en"
                    ? "Your calculator summary (editable)"
                    : "ملخص الحاسبة الخاص بك (قابل للتحرير)"}
                </label>
                <textarea
                  id="contact-summary"
                  name="summary_prefill"
                  rows={4}
                  defaultValue={initial.summary}
                  className={input}
                />
                <p className="mt-2 text-sm text-muted-foreground">
                  {lang === "en"
                    ? "Sent separately from your project details. Edit or clear it freely."
                    : "بيتبعت لوحده بعيد عن تفاصيل مشروعك، وتقدر تعدّله أو تمسحه."}
                </p>
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => goStep(3, 4)}
              className="min-h-12 w-full rounded-full px-6 py-3 text-base font-bold btn-primary sm:w-auto sm:justify-self-start"
            >
              {lang === "en" ? "Review before sending" : "راجع قبل الإرسال"}
            </button>
          </div>
        </div>
        {stepHead(4, t.step4)}
        <div
          id="contact-step-4-body"
          role="region"
          aria-labelledby="contact-step-4-head"
          className={stepWrap(4)}
          aria-hidden={openStep !== 4}
          inert={openStep !== 4}
        >
          <div className={stepBody}>
            {review ? (
              <dl className="grid gap-4">
                {(
                  [
                    ["name", 1],
                    ["brand", 1],
                    ["phone", 1],
                    ["email", 1],
                    ["service_needed", 2],
                    ["market", 2],
                    ["budget_range", 3],
                    ["message", 3],
                  ] as [string, number][]
                ).map(([field, step]) => (
                  <div
                    key={field}
                    className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background/60 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <dt className="text-sm font-semibold text-muted-foreground">
                        {fieldLabel[field]}
                      </dt>
                      <dd className="mt-1 whitespace-pre-wrap break-words text-base">
                        {field === "budget_range"
                          ? (t.budgets[review[field] as keyof typeof t.budgets] ?? review[field]) ||
                            (lang === "en" ? "— not provided —" : "— غير مُدخل —")
                          : review[field] || (lang === "en" ? "— not provided —" : "— غير مُدخل —")}
                      </dd>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenStep(step)}
                      className="min-h-11 shrink-0 rounded-full px-4 py-2 text-sm font-semibold btn-secondary"
                    >
                      {lang === "en" ? "Edit" : "تعديل"}
                    </button>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-base text-muted-foreground">
                {lang === "en"
                  ? "Complete the earlier steps to review your request here."
                  : "كمّل الخطوات اللي قبلها عشان تراجع طلبك هنا."}
              </p>
            )}
            <div className="rounded-2xl border border-border bg-background/60 p-4 text-base leading-7 text-muted-foreground">
              <p>
                {initial.diagnostic
                  ? lang === "en"
                    ? `What happens next: ${diagnosticNext}`
                    : `إيه اللي هيحصل بعد ما تبعت؟ ${diagnosticNext}`
                  : lang === "en"
                    ? "What happens next: we review your brief and aim to reply within one business day on the phone/WhatsApp or email you left. A short call then fixes scope, final price and currency in writing before any work starts."
                    : "إيه اللي هيحصل بعد ما تبعت؟ هنراجع طلبك ونرد خلال يوم عمل واحد على الهاتف/واتساب أو البريد اللي سيبته. وبعدها مكالمة قصيرة نثبّت فيها حجم الشغل والسعر النهائي وعملته كتابةً قبل ما نبدأ أي شغل."}
              </p>
              <p className="mt-2">
                {lang === "en" ? (
                  <>
                    Your details are used only to reply to this request, are never sold, and you can
                    ask us to delete them any time — see the{" "}
                    <Link
                      to="/$lang/privacy"
                      params={{ lang }}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 font-semibold text-primary underline"
                    >
                      privacy page
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    بياناتك بتتستخدم للرد على الطلب ده بس، ومش بتتباع أبدًا، وتقدر تطلب حذفها في أي
                    وقت — راجع{" "}
                    <Link
                      to="/$lang/privacy"
                      params={{ lang }}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 font-semibold text-primary underline"
                    >
                      صفحة الخصوصية
                    </Link>
                    .
                  </>
                )}
              </p>
            </div>
            <label
              htmlFor="contact-consent"
              className={`flex min-h-11 scroll-mt-40 cursor-pointer items-start gap-3 rounded-2xl border bg-card/40 p-4 text-base leading-7 ${consentError ? "border-red-400 ring-1 ring-red-400/70" : "border-border"}`}
            >
              <input
                id="contact-consent"
                name="consent"
                type="checkbox"
                aria-required="true"
                checked={consent}
                onChange={(e) => {
                  setConsent(e.target.checked);
                  setConsentError(false);
                }}
                aria-invalid={consentError ? true : undefined}
                aria-describedby={consentError ? "contact-consent-error" : undefined}
                className="brand-check mt-1"
              />
              <span>
                {req}
                {lang === "en" ? (
                  <>
                    {" "}
                    I agree that Trio Vibe may use my details to reply to this request, as described
                    in the{" "}
                    <Link
                      to="/$lang/privacy"
                      params={{ lang }}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 font-semibold text-primary underline"
                    >
                      privacy page
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    {" "}
                    أوافق إن Trio Vibe تستخدم بياناتي للرد على الطلب ده، زي ما هو موضح في{" "}
                    <Link
                      to="/$lang/privacy"
                      params={{ lang }}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 font-semibold text-primary underline"
                    >
                      صفحة الخصوصية
                    </Link>
                    .
                  </>
                )}
              </span>
            </label>
            <p
              id="contact-consent-error"
              role={consentError ? "alert" : undefined}
              aria-hidden={!consentError}
              className="min-h-5 text-sm font-medium leading-5 text-red-300"
            >
              {consentError
                ? lang === "en"
                  ? "Please tick the consent box to send your request."
                  : "علّم على خانة الموافقة عشان تبعت طلبك."
                : "\u00a0"}
            </p>
            {turnstileSiteKey ? (
              <div>
                <div
                  ref={turnstileRef}
                  tabIndex={-1}
                  role="group"
                  aria-label={lang === "en" ? "Security check" : "التحقق الأمني"}
                  aria-invalid={turnstileError ? true : undefined}
                  aria-describedby={turnstileError ? "contact-turnstile-error" : undefined}
                  className="min-h-[65px] scroll-mt-40 outline-none"
                />
                <p
                  id="contact-turnstile-error"
                  role={turnstileError ? "alert" : undefined}
                  aria-hidden={!turnstileError}
                  className="mt-1.5 min-h-5 text-sm font-medium leading-5 text-red-300"
                >
                  {turnstileError ? t.turnstileError : "\u00a0"}
                </p>
              </div>
            ) : null}
            {/* Submit stays enabled and validates on submit; only the sending
          state disables it, at full contrast (no faded opacity). */}
            <button
              type="submit"
              disabled={state === "sending"}
              aria-busy={state === "sending"}
              className="relative z-10 min-h-14 w-full scroll-mt-40 scroll-mb-10 rounded-full px-7 py-4 text-lg font-bold disabled:cursor-wait disabled:hover:scale-100 btn-primary"
            >
              {state === "sending" ? t.sending : t.submit}
            </button>
            <p className="text-center text-sm text-muted-foreground">
              {lang === "en"
                ? "We reply within one business day. No commitment before a written scope."
                : "هنرد خلال يوم عمل واحد، ومفيش التزام قبل نطاق مكتوب."}
            </p>
          </div>
        </div>
        <input
          name="company_website"
          tabIndex={-1}
          autoComplete="off"
          className="sr-only"
          aria-hidden="true"
        />
      </form>

      <AnimatePresence>
        {popout ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.25 }}
            className="fixed inset-0 z-[90] grid place-items-center bg-black/70 p-4 backdrop-blur-sm gap-4"
            onClick={() => setPopout(null)}
          >
            <motion.div
              ref={dialogRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby="contact-popout-title"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 32, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: reduced ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-primary/40 bg-background p-6 shadow-2xl outline-none sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <motion.span
                  initial={reduced ? { opacity: 0 } : { scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { delay: 0.12, type: "spring", stiffness: 260, damping: 18 }
                  }
                  className="grid size-14 shrink-0 place-items-center rounded-full bg-primary/15 text-primary gap-4"
                >
                  <CheckCircle2 className="size-8" />
                </motion.span>
                <button
                  type="button"
                  onClick={() => setPopout(null)}
                  aria-label={t.close}
                  className="btn-icon shrink-0"
                >
                  <X className="size-5" />
                </button>
              </div>
              <h3 id="contact-popout-title" className="mt-4 type-card-title">
                {popout.saved ? t.successTitle : t.failTitle}
              </h3>
              <p className="mt-3 text-base leading-8 text-muted-foreground">
                {popout.saved ? successBody : t.failBody}
              </p>
              {popout.saved ? (
                <ol className="mt-4 list-decimal space-y-1.5 ps-5 text-sm leading-6 text-muted-foreground">
                  {initial.diagnostic ? (
                    <li>{diagnosticNext}</li>
                  ) : (
                    <>
                      <li>
                        {lang === "en"
                          ? "We review your brief and reply within one business day on the phone/WhatsApp or email you left."
                          : "نراجع طلبك ونرد خلال يوم عمل واحد على الهاتف/واتساب أو البريد الذي تركته."}
                      </li>
                      <li>
                        {lang === "en"
                          ? "A short call fixes scope, final price and currency in writing."
                          : "مكالمة قصيرة تثبّت حجم العمل والسعر النهائي وعملته كتابةً."}
                      </li>
                    </>
                  )}
                </ol>
              ) : null}
              <pre className="mt-5 whitespace-pre-wrap card-surface p-4 font-sans text-base leading-7">
                {popMessage}
              </pre>
              <div className="grid-cards mt-6 grid sm:grid-cols-2">
                <a
                  href={`https://wa.me/201094262726?text=${encodeURIComponent(popMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", { location: "contact_success" })}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-3.5 text-base font-semibold btn-primary"
                >
                  <WhatsAppIcon className="size-5" />
                  {t.sendWhats}
                </a>
                <a
                  href={`mailto:triiovibe@gmail.com?subject=${encodeURIComponent(t.mailSubject)}&body=${encodeURIComponent(popMessage)}`}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-3.5 text-base font-semibold btn-secondary"
                >
                  <Mail className="size-5" />
                  {t.sendMail}
                </a>
              </div>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                {lang === "en" ? (
                  <>
                    Your details are used only to reply to this request — see the{" "}
                    <Link
                      className="font-semibold text-primary underline"
                      to="/$lang/privacy"
                      params={{ lang }}
                    >
                      privacy page
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    بياناتك بتتستخدم للرد على الطلب ده بس — راجع{" "}
                    <Link
                      className="font-semibold text-primary underline"
                      to="/$lang/privacy"
                      params={{ lang }}
                    >
                      صفحة الخصوصية
                    </Link>
                    .
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => setPopout(null)}
                className="mt-4 min-h-11 w-full rounded-full px-5 py-2.5 text-base text-muted-foreground hover:text-primary"
              >
                {t.another}
              </button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
