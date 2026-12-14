import * as React from "react";

import { cn } from "@/lib/utils";

// Unified card: one radius (24px), border/shadow tokens, black surface
// with an inset top highlight. Identity marks are opt-in so existing
// callers render exactly as before: `pin` = red evidence pin,
// `thread` = red-to-orange thread along the top edge, `caseNo` = case
// file number chip. Decorated cards clip their marks (overflow-hidden);
// plain cards do not, so dropdowns/popovers inside keep working.
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  pin?: boolean;
  thread?: boolean;
  caseNo?: string;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, pin = false, thread = false, caseNo, children, ...props }, ref) => {
    const decorated = pin || thread || Boolean(caseNo);
    return (
      <div
        ref={ref}
        className={cn(
          "relative rounded-[24px] border border-border bg-card text-card-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_24px_60px_-32px_rgb(0_0_0/0.9)]",
          decorated && "overflow-hidden",
          className,
        )}
        {...props}
      >
        {thread ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[linear-gradient(90deg,transparent,oklch(55%_0.21_25)_18%,oklch(72.3%_0.181_48.5)_55%,oklch(55%_0.21_25)_84%,transparent)] rtl:bg-[linear-gradient(270deg,transparent,oklch(55%_0.21_25)_18%,oklch(72.3%_0.181_48.5)_55%,oklch(55%_0.21_25)_84%,transparent)]"
          />
        ) : null}
        {pin ? (
          <span
            aria-hidden
            className="pointer-events-none absolute start-4 top-4 z-10 size-[0.42rem] rounded-full bg-[oklch(55%_0.21_25)] shadow-[0_0_0_2px_rgb(0_0_0/0.35),0_0_10px_oklch(55%_0.21_25/0.9)]"
          />
        ) : null}
        {caseNo ? (
          <span
            dir="ltr"
            className="pointer-events-none absolute end-4 top-4 z-10 inline-flex min-h-7 items-center rounded-full border border-primary/40 bg-black/55 px-2.5 font-display text-[0.68rem] font-bold tracking-[0.14em] text-orange-soft backdrop-blur-md"
          >
            {caseNo}
          </span>
        ) : null}
        {children}
      </div>
    );
  },
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
  ),
);
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("font-display font-bold leading-tight tracking-tight", className)}
      {...props}
    />
  ),
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("text-sm leading-6 text-muted-foreground", className)} {...props} />
  ),
);
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
  ),
);
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center p-6 pt-0", className)} {...props} />
  ),
);
CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };
