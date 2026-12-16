import type { SVGProps } from "react";

/**
 * Trio Vibe mafia icon set — custom inline SVG, one drawing language:
 * 24 viewBox, 1.7 stroke, round caps/joins, currentColor only.
 * Motifs: fedora, overcoat, cigar, wax seal, the Don's table, ledger,
 * skeleton key, chess queen, agreement, signet ring, pocket watch,
 * toast glass, laurel wreath, palazzo arch, lapel rose. Decorative by
 * default (aria-hidden); label at call site.
 */
export type MafiaIconName =
  | "fedora"
  | "overcoat"
  | "cigar"
  | "wax-seal"
  | "family-table"
  | "ledger"
  | "skeleton-key"
  | "chess-queen"
  | "agreement"
  | "signet-ring"
  | "pocket-watch"
  | "toast"
  | "laurel"
  | "arch"
  | "rose";

const PATHS: Record<MafiaIconName, React.ReactNode> = {
  fedora: (
    <>
      <path d="M3 17.5c2.8 1.1 5.8 1.6 9 1.6s6.2-.5 9-1.6" />
      <path d="M6.5 17.2 7.6 9.4c.2-1.4 1.2-2.4 2.6-2.6 1.2-.2 2.4-.2 3.6 0 1.4.2 2.4 1.2 2.6 2.6l1.1 7.8" />
      <path d="M7.2 13.6c3.1.8 6.5.8 9.6 0" />
      <path d="M10 6.9c.7.7 1.3 1 2 1s1.3-.3 2-1" />
    </>
  ),
  overcoat: (
    <>
      <path d="M9 3.5 5 6l-1.6 13.5h5.1V9" />
      <path d="m15 3.5 4 2.5 1.6 13.5h-5.1V9" />
      <path d="M9 3.5 12 8l3-4.5" />
      <path d="M8.5 19.5h7" />
      <path d="M12 11v8.5" />
      <circle cx="12" cy="13.4" r=".4" fill="currentColor" stroke="none" />
      <circle cx="12" cy="16.2" r=".4" fill="currentColor" stroke="none" />
    </>
  ),
  cigar: (
    <>
      <path d="M3.5 16.5 15 8.2c1.5-1 3.4-.7 4.4.8.9 1.4.6 3.2-.8 4.2L7.2 20.5" />
      <path d="M3.5 16.5c-.8 1.6.2 3.4 1.9 3.9.6.2 1.2.2 1.8.1" />
      <path d="M15.8 7.6l2.7 3.9" />
      <path d="M18.6 4.2c.9.8.9 1.9.1 2.8" />
      <path d="M20.8 2.8c1.2 1.1 1.2 2.7.1 3.9" />
    </>
  ),
  "wax-seal": (
    <>
      <circle cx="12" cy="12" r="7.2" />
      <circle cx="12" cy="12" r="4.6" />
      <path d="M12 8.9v6.2M9.9 10.2h4.2M9.9 13.8h4.2" />
      <path d="M6.2 6.4 4.8 4.6M17.8 6.4l1.4-1.8M6.2 17.6l-1.4 1.8M17.8 17.6l1.4 1.8" />
    </>
  ),
  "family-table": (
    <>
      <ellipse cx="12" cy="13.5" rx="8.5" ry="4.6" />
      <ellipse cx="12" cy="13.5" rx="4.4" ry="2.1" />
      <path d="M12 5.2v2.4M5.4 7.4l1.5 1.9M18.6 7.4l-1.5 1.9" />
      <circle cx="12" cy="4" r="1.1" />
      <circle cx="4.4" cy="6.4" r="1.1" />
      <circle cx="19.6" cy="6.4" r="1.1" />
    </>
  ),
  ledger: (
    <>
      <path d="M6 3.5h12.5v17H6z" />
      <path d="M6 3.5C4.8 3.5 4 4.4 4 5.6v12.8c0 1.2.8 2.1 2 2.1" />
      <path d="M9 8h6.5M9 11.5h6.5M9 15h4" />
      <circle cx="16.4" cy="16.6" r="1.7" />
    </>
  ),
  "skeleton-key": (
    <>
      <circle cx="7" cy="7" r="3.6" />
      <path d="m9.6 9.6 9 9" />
      <path d="M15.6 15.6l2.8-.4M18.2 18.2l2.4-.3" />
      <path d="M5.4 5.4h.01M8.6 8.6h.01" />
    </>
  ),
  "chess-queen": (
    <>
      <path d="M5 20h14M6.2 16.8h11.6" />
      <path d="m7 16.8 1-8.2 3 3.4L12 6l1 6.2 3-3.4 1 8.2" />
      <circle cx="7.6" cy="6.2" r="1.15" />
      <circle cx="12" cy="4.4" r="1.15" />
      <circle cx="16.4" cy="6.2" r="1.15" />
    </>
  ),
  agreement: (
    <>
      <path d="M7 3.5h7l3.5 3.5v13.5H7z" />
      <path d="M14 3.5v3.5h3.5" />
      <path d="M9.8 10h4.9M9.8 13h4.9" />
      <path d="m9.6 18.4c1.4-1.6 3-1.6 4.4 0" />
      <circle cx="15.9" cy="17.6" r="1.6" />
    </>
  ),
  "signet-ring": (
    <>
      <circle cx="12" cy="14.5" r="6" />
      <path d="M8.6 9.6 10 4.8h4l1.4 4.8" />
      <path d="M10 4.8c1.3.9 2.7.9 4 0" />
      <path d="M12 12.2v4.6M10.2 13.6h3.6M10.2 15.8h3.6" />
    </>
  ),
  "pocket-watch": (
    <>
      <circle cx="12" cy="14" r="6.6" />
      <path d="M12 4.2V7M9.6 3.4h4.8" />
      <path d="M12 10.8V14l2.3 1.6" />
      <path d="M12 8.6v.01M17.4 14h.01M12 19.4v.01M6.6 14h.01" />
    </>
  ),
  toast: (
    <>
      <path d="M7 3.5h10l-1.1 6.2a4.2 4.2 0 0 1-7.8 0z" />
      <path d="M12 14v5.4M8.6 20.5h6.8" />
      <path d="M7.6 7h8.8" />
      <path d="M9.4 5.2v.01M12.6 4.6v.01M14.8 5.6v.01" />
    </>
  ),
  laurel: (
    <>
      <path d="M8.2 20.6C5.6 18.2 4.3 15 4.6 11.4" />
      <path d="M15.8 20.6c2.6-2.4 3.9-5.6 3.6-9.2" />
      <path d="M5.2 14.8c-1.3-.1-2.3-.9-2.8-2.2 1.3-.1 2.4.5 3.2 1.6" />
      <path d="M6.4 11.2C5.2 10.6 4.5 9.5 4.4 8.1c1.2.3 2.1 1.2 2.6 2.5" />
      <path d="M18.8 14.8c1.3-.1 2.3-.9 2.8-2.2-1.3-.1-2.4.5-3.2 1.6" />
      <path d="M17.6 11.2c1.2-.6 1.9-1.7 2-3.1-1.2.3-2.1 1.2-2.6 2.5" />
      <path d="m12 4.2 1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z" />
      <path d="M8.2 20.6c1.2.6 2.5.9 3.8.9s2.6-.3 3.8-.9" />
    </>
  ),
  arch: (
    <>
      <path d="M5 21V11a7 7 0 0 1 14 0v10" />
      <path d="M8.6 21v-9.4a3.4 3.4 0 0 1 6.8 0V21" />
      <path d="M3.4 21h17.2" />
      <path d="M12 4v2.6M6.2 6.4l1.7 1.7M17.8 6.4l-1.7 1.7" />
    </>
  ),
  rose: (
    <>
      <circle cx="12" cy="9.6" r="4.7" />
      <path d="M12 6.9a2.7 2.7 0 1 1-2.7 2.7" />
      <path d="M12 9.6h.01" />
      <path d="M12 14.3V21" />
      <path d="M12 17.6c-2 .3-3.6-.7-4.3-2.6 2-.4 3.7.5 4.3 2.6" />
      <path d="M12 19.6c2 .3 3.6-.7 4.3-2.6-2-.4-3.7.5-4.3 2.6" />
    </>
  ),
};

export function MafiaIcon({
  name,
  size = 22,
  className,
  ...props
}: { name: MafiaIconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
      className={className}
      {...props}
    >
      {PATHS[name]}
    </svg>
  );
}

/** Wax-seal chip that frames a mafia icon — the site's one icon container. */
export function MafiaSeal({
  name,
  size = 20,
  className = "",
}: {
  name: MafiaIconName;
  size?: number;
  className?: string;
}) {
  return (
    <span aria-hidden className={`mafia-seal ${className}`}>
      <MafiaIcon name={name} size={size} />
    </span>
  );
}
