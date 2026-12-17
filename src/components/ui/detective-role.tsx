import type { Lang } from "@/lib/content.types";
import type { DetectiveRole } from "@/lib/detective-system";
import { BrandCharacter } from "./brand-character";
import { brandSrcSet } from "./brand-image-dims";

// Reusable detective-role presentation for articles, pages and social-post
// templates: same character, role-specific prop, red evidence pin/thread and
// a short case label. Keep the detective on one side and copy on the other;
// never place body text over the character.
export function DetectiveRoleCard({
  role,
  lang,
  compact = false,
  className = "",
}: {
  role: DetectiveRole;
  lang: Lang;
  compact?: boolean;
  className?: string;
}) {
  const ar = lang === "ar";
  return (
    <div
      className={`evidence-board relative overflow-hidden rounded-3xl border border-border ${className}`}
    >
      <span
        aria-hidden
        className="evidence-string case-thread opacity-70"
        style={{ top: "0.65rem" }}
      />
      <span aria-hidden className="evidence-pin start-6 top-4 z-10" />
      <div
        className={`relative z-[1] grid items-center gap-3 ${compact ? "grid-cols-[minmax(0,0.58fr)_minmax(0,1.42fr)] p-4 sm:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]" : "grid-cols-[minmax(0,0.58fr)_minmax(0,1.42fr)] p-5 sm:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] sm:p-6"}`}
      >
        <div className="relative mx-auto w-full max-w-24 sm:max-w-36">
          <BrandCharacter
            src={role.detective}
            label={ar ? `${role.title_ar} من Trio Vibe` : `${role.title_en} from Trio Vibe`}
            sizes="(max-width: 640px) 96px, 144px"
            className="w-full"
            imgClassName="mx-auto max-h-56 w-auto sm:max-h-64"
          />
          <img
            src={role.prop}
            srcSet={brandSrcSet(role.prop)}
            sizes="(max-width: 640px) 40px, 48px"
            alt={ar ? `أداة ${role.title_ar}` : `${role.title_en} tool`}
            width={160}
            height={160}
            loading="lazy"
            decoding="async"
            className="absolute bottom-0 -end-2 h-14 w-10 object-contain drop-shadow-card sm:h-16 sm:w-12"
          />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-black uppercase tracking-[0.16em] text-[oklch(81.2%_0.135_62)] rtl:tracking-normal">
            {ar ? "ملف المحقق" : "Detective file"}
          </p>
          <p className="type-card-title mt-1">{ar ? role.title_ar : role.title_en}</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {ar ? role.job_ar : role.job_en}
          </p>
          <span
            data-brand-tag
            data-tag-placement="inline"
            className="mt-3 inline-flex max-w-full -rotate-2 whitespace-normal rounded-md border border-primary/50 bg-black/70 px-2.5 py-1 text-center text-[13px] font-bold leading-[1.45] sm:text-sm text-primary [hyphens:none] [overflow-wrap:normal] [word-break:normal]"
          >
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
    <span
      data-brand-tag
      data-tag-placement="badge"
      className="inline-flex min-h-11 max-w-full items-center gap-2 whitespace-normal rounded-full border border-primary/40 bg-black/70 py-1 pe-3.5 ps-1 text-[13px] font-bold leading-[1.45] text-primary backdrop-blur-sm [hyphens:none] [overflow-wrap:normal] [word-break:normal]"
    >
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-primary/30 bg-black/50"
      >
        <img
          src={role.detective}
          srcSet={brandSrcSet(role.detective)}
          sizes="24px"
          alt=""
          aria-hidden
          width={48}
          height={56}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          className="h-7 w-6 object-contain object-bottom"
        />
      </span>
      {ar ? role.title_ar : role.title_en}
    </span>
  );
}
