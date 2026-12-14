import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

// Unified button family (black/orange identity, red evidence pin, thread):
// primary = orange gradient + pin + sheen (.btn-primary in styles.css),
// secondary/outline = black glass + orange border (.btn-secondary),
// chip = 44px glass pill, chipActive = gradient pill (.btn-chip*).
// Primary/secondary share one height (52px); ghost/chip/icon are 44px.
// Motion is shared: hover lift + orange glow, press scale .97,
// focus-visible orange outline, disabled opacity .55. An svg marked
// data-arrow rotates 45deg on hover (same as the Cta arrow disc).
const buttonVariants = cva(
  "group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-bold cursor-pointer transition-[transform,translate,box-shadow,border-color,background-color,color,opacity] duration-300 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-55 disabled:cursor-not-allowed active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&_[data-arrow]]:transition-transform [&_[data-arrow]]:duration-300 hover:[&_[data-arrow]]:rotate-45 motion-reduce:hover:[&_[data-arrow]]:rotate-0",
  {
    variants: {
      variant: {
        default: "btn-primary",
        destructive:
          "border border-destructive/60 bg-destructive text-destructive-foreground shadow-[0_16px_36px_-16px_rgb(0_0_0/0.9)] hover:-translate-y-0.5 hover:bg-destructive/90 hover:shadow-[0_0_26px_-8px_oklch(55%_0.21_25/0.8)] motion-reduce:hover:translate-y-0",
        outline: "btn-secondary",
        secondary: "btn-secondary",
        ghost:
          "border border-transparent text-muted-foreground backdrop-blur-md hover:-translate-y-0.5 hover:border-primary/45 hover:bg-black/55 hover:text-foreground hover:shadow-[0_0_24px_-10px_oklch(72.3%_0.181_48.5/0.75)] motion-reduce:hover:translate-y-0",
        chip: "btn-chip",
        chipActive: "btn-chip-active",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-[52px] px-7 py-3",
        sm: "min-h-11 px-5 py-2 text-[0.8125rem]",
        lg: "min-h-[52px] px-9 py-3 text-base",
        icon: "size-11 shrink-0 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  // Loading: spinner takes the arrow/icon slot, button is disabled and
  // aria-busy. With asChild the child owns its content, so only
  // aria-busy + data-loading are applied (no spinner is injected).
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, disabled, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={asChild ? undefined : disabled || loading}
        aria-busy={loading || undefined}
        aria-disabled={asChild && (disabled || loading) ? true : undefined}
        data-loading={loading || undefined}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {loading ? <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" /> : null}
            {children}
          </>
        )}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
