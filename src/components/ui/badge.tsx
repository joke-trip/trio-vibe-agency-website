import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// Chip label in the unified family: pill, black glass / orange gradient,
// orange focus outline. Non-interactive by default (a label, not a touch
// target); interactive chips use Button variant="chip" (44px).
const badgeVariants = cva(
  "inline-flex min-h-7 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-orange-200/50 bg-[linear-gradient(120deg,oklch(84%_0.125_64),oklch(76%_0.17_52)_55%,oklch(69%_0.185_44))] text-primary-foreground shadow-[0_10px_24px_-12px_oklch(72.3%_0.181_48.5/0.8)]",
        secondary:
          "border-primary/45 bg-black/55 text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] backdrop-blur-md",
        destructive:
          "border-destructive/60 bg-destructive text-destructive-foreground shadow-[0_10px_24px_-12px_rgb(0_0_0/0.9)]",
        outline: "border-primary/40 bg-black/40 text-orange-soft backdrop-blur-md",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
