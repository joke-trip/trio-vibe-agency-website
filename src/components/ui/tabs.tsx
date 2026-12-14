import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

import { cn } from "@/lib/utils";

// Chip tabs in the unified family: black-glass pill rail, 44px triggers,
// gradient active state, press .97, orange focus outline, disabled .55.
const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      "inline-flex min-h-11 flex-wrap items-center justify-center gap-1 rounded-full border border-primary/30 bg-black/55 p-1 text-muted-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_16px_36px_-24px_rgb(0_0_0/0.9)] backdrop-blur-md",
      className,
    )}
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full px-5 py-2 text-sm font-bold cursor-pointer transition-[transform,box-shadow,border-color,background-color,color,opacity] duration-300 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-55 disabled:cursor-not-allowed active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 hover:text-foreground data-[state=active]:border data-[state=active]:border-orange-200/50 data-[state=active]:bg-[linear-gradient(120deg,oklch(84%_0.125_64),oklch(76%_0.17_52)_55%,oklch(69%_0.185_44))] data-[state=active]:text-primary-foreground data-[state=active]:shadow-[0_14px_32px_-14px_oklch(72.3%_0.181_48.5/0.85)]",
      className,
    )}
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-2 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
      className,
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
