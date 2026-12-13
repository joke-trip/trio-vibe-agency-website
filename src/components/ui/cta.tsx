import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

export function Cta({ href, children, secondary = false, onClick, download, className = "" }: {
  href: string; children: ReactNode; secondary?: boolean; onClick?: () => void; download?: string; className?: string;
}) {
  const external = /^https?:/.test(href);
  return (
    <a
      href={href} onClick={onClick} download={download}
      target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}
      className={`group relative inline-flex min-h-12 items-center justify-center gap-3 overflow-hidden rounded-full px-6 text-xs font-semibold ltr:tracking-[0.08em] transition-transform duration-300 hover:-translate-y-0.5 ${secondary ? "border border-border bg-card/40 text-foreground" : "bg-primary text-primary-foreground"} ${className}`}
    >
      <span className="absolute inset-0 origin-left scale-x-0 bg-orange-soft transition-transform duration-500 ease-out group-hover:scale-x-100" />
      <span className="relative">{children}</span>
      <ArrowUpRight className="relative size-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 rtl:-scale-x-100" />
    </a>
  );
}
