import { Download } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { trackEvent } from "@/lib/analytics";
import { Reveal } from "@/components/ui/reveal";

// Downloads mirrors the reference's final capability card and pill actions.
export function Downloads({
  section,
  documents,
  urls,
  lang,
  compact = false,
}: {
  section: Tables<"sections">;
  documents: Tables<"documents">[];
  urls: Record<string, string>;
  lang: Lang;
  compact?: boolean;
}) {
  const ordered = [...documents]
    .filter((doc) => urls[doc.language])
    .sort((a) => (a.language === lang ? -1 : 1));
  if (!ordered.length) return null;
  if (compact)
    return (
      <Reveal className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-gradient-to-br from-card to-background px-5 py-5 sm:px-7">
        <div className="min-w-0">
          <p className="eyebrow">{localized(section, "eyebrow", lang)}</p>
          <h3 className="mt-1.5 font-display text-xl font-bold sm:text-2xl">
            {localized(section, "headline", lang)}
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {ordered.map((doc) => (
            <a
              key={doc.id}
              href={urls[doc.language]}
              target="_blank"
              rel="noopener noreferrer"
              download={`trio-vibe-content-plan-${doc.language}.pdf`}
              onClick={() => trackEvent("pdf_download", { language: doc.language })}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 ${doc.language === lang ? "btn-primary" : "btn-secondary"}`}
            >
              <Download className="size-4" />
              {doc.language === "ar" ? "PDF عربي" : "PDF English"}
            </a>
          ))}
        </div>
      </Reveal>
    );
  return (
    <Reveal className="mt-8 rounded-2xl border border-primary/30 bg-gradient-to-br from-card to-background p-5 sm:p-7">
      <p className="eyebrow">{localized(section, "eyebrow", lang)}</p>
      <h3 className="mt-3 font-display text-3xl sm:text-4xl md:text-5xl">
        {localized(section, "headline", lang)}
      </h3>
      <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
        {localized(section, "sub", lang)}
      </p>
      <ul className="mt-5 flex flex-wrap gap-2">
        {(lang === "en"
          ? [
              "Content pillars",
              "30-day calendar",
              "Hooks that stop the scroll",
              "Monthly publishing system",
              "KPIs to track",
            ]
          : [
              "ركائز المحتوى",
              "تقويم 30 يومًا",
              "بدايات إعلان توقف التمرير",
              "نظام نشر شهري",
              "مؤشرات قياس",
            ]
        ).map((item) => (
          <li key={item} className="rounded-full border border-border px-3.5 py-1.5 text-sm">
            {item}
          </li>
        ))}
      </ul>
      <div className="mt-6 grid items-stretch gap-4 md:grid-cols-2">
        {ordered.map((doc) => (
          <div
            key={doc.id}
            className={`flex h-full flex-col rounded-xl border p-5 ${doc.language === lang ? "border-primary bg-primary/5" : "border-border"}`}
          >
            <p className="text-sm font-semibold">{localized(doc, "title", lang)}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {doc.language === "ar" ? "العربية" : "English"} · PDF ·{" "}
              <span className="bidi-num">{doc.page_count}</span> {lang === "en" ? "pages" : "صفحة"}
            </p>
            {localized(doc, "description", lang) ? (
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {localized(doc, "description", lang)}
              </p>
            ) : null}
            <div className="mt-auto pt-5">
              <a
                href={urls[doc.language]}
                target="_blank"
                rel="noopener noreferrer"
                download={`trio-vibe-content-plan-${doc.language}.pdf`}
                onClick={() => trackEvent("pdf_download", { language: doc.language })}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold ${doc.language === lang ? "btn-primary" : "btn-secondary"}`}
              >
                <Download className="size-4" />
                {lang === "en" ? "Download PDF" : "تحميل PDF"}
              </a>
            </div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}
