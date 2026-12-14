import * as React from "react";
import * as TogglePrimitive from "@radix-ui/react-toggle";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// Chip toggle in the unified family: 44px glass pill, gradient + red pin
// when on (.btn-chip-active), hover lift/glow, press .97, orange focus
// outline, disabled opacity .55.
const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-bold cursor-pointer transition-[transform,translate,box-shadow,border-color,background-color,color,opacity] duration-300 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-55 disabled:cursor-not-allowed active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 data-[state=on]:btn-chip-active [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border border-transparent text-muted-foreground backdrop-blur-md hover:-translate-y-0.5 hover:border-primary/45 hover:bg-black/55 hover:text-foreground hover:shadow-[0_0_24px_-10px_oklch(72.3%_0.181_48.5/0.75)] motion-reduce:hover:translate-y-0 data-[state=on]:text-primary-foreground",
        outline:
          "btn-chip hover:text-foreground data-[state=on]:text-primary-foreground",
      },
      size: {
        default: "min-h-11 min-w-11 px-5 py-2",
        sm: "min-h-11 min-w-11 px-4 py-2 text-[0.8125rem]",
        lg: "min-h-[52px] min-w-[52px] px-7 py-3 text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const Toggle = React.forwardRef<
  React.ElementRef<typeof TogglePrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>
>(({ className, variant, size, ...props }, ref) => (
  <TogglePrimitive.Root
    ref={ref}
    className={cn(toggleVariants({ variant, size, className }))}
    {...props}
  />
));

Toggle.displayName = TogglePrimitive.Root.displayName;

export { Toggle, toggleVariants };
