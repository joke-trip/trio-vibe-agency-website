import type { Lang } from "@/lib/content.types";
import type { DetectiveRole } from "@/lib/detective-system";
import { BrandCharacter } from "./brand-character";

// Reusable detective-role presentation for articles, pages and social-post
// templates: same character, role-specific prop, red evidence pin/thread and
// a short case label. Keep the detective on one side and copy on the other;
// never place body text over the character.
export function DetectiveRoleCard({
  role, lang, compact = false, className = "",
}: {
  role: DetectiveRole;
  lang: Lang;
  compact?: boolean;
  className?: string;
}) {
  const ar = lang === "ar";
  return (
    <div className={`evidence-board relative overflow-hidden rounded-3xl border border-border ${className}`}>
      <span aria-hidden className="evidence-string case-thread opacity-70" style={{ top: "0.65rem" }} />
      <span aria-hidden className="evidence-pin start-6 top-4 z-10" />
      <div className={`relative z-[1] grid items-center gap-3 ${compact ? "grid-cols-[0.72fr_1.28fr] p-4" : "grid-cols-[0.72fr_1.28fr] p-5 sm:p-6"}`}>
        <div className="relative mx-auto w-full max-w-28 sm:max-w-36">
          <BrandCharacter
            src={role.detective}
            label={ar ? `${role.title_ar} من Trio Vibe` : `${role.title_en} from Trio Vibe`}
            className="w-full" imgClassName="mx-auto max-h-56 w-auto sm:max-h-64"
          />
          <img
            src={role.prop}
            alt={ar ? `أداة ${role.title_ar}` : `${role.title_en} tool`}
            width={160}
            height={160}
            loading="lazy"
            decoding="async"
            className="absolute bottom-0 -end-2 h-14 w-10 object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)] sm:h-16 sm:w-12"
          />
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-black uppercase tracking-[0.16em] text-[oklch(81.2%_0.135_62)] rtl:tracking-normal">
            {ar ? "ملف المحقق" : "Detective file"}
          </p>
          <p className="mt-1 font-display text-xl font-black leading-tight rtl:leading-[1.4] sm:text-2xl">
            {ar ? role.title_ar : role.title_en}
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {ar ? role.job_ar : role.job_en}
          </p>
          <span className="mt-3 inline-flex -rotate-2 rounded-md border border-primary/50 bg-black/70 px-2.5 py-1 text-xs font-bold text-primary">
            {ar ? role.tag_ar : role.tag_en}
          </span>
        </div>
      </div>
    </div>
  );
}

export function DetectiveRoleBadge({ role, lang }: { role: DetectiveRole; lang: Lang }) {
  const ar = lang === "ar";
  return (
    <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-primary/40 bg-black/70 py-1 pe-3 ps-1 text-xs font-bold text-primary backdrop-blur-sm">
      <img src={role.detective} alt="" aria-hidden width={48} height={56} loading="lazy" decoding="async" className="h-7 w-6 object-contain" />
      {ar ? role.title_ar : role.title_en}
    </span>
  );
}
