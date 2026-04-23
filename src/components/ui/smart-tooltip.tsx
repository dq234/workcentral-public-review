import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "@/lib/utils";

const SmartTooltipProvider = TooltipPrimitive.Provider;

const SmartTooltip = TooltipPrimitive.Root;

const SmartTooltipTrigger = TooltipPrimitive.Trigger;

const SmartTooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content> & {
    variant?: "default" | "help" | "warning" | "error" | "success";
    size?: "sm" | "md" | "lg";
  }
>(({ className, sideOffset = 4, variant = "default", size = "md", ...props }, ref) => {
  const variants = {
    default: "bg-popover text-popover-foreground border",
    help: "bg-info text-info-foreground border-info/20",
    warning: "bg-warning text-warning-foreground border-warning/20",
    error: "bg-destructive text-destructive-foreground border-destructive/20",
    success: "bg-success text-success-foreground border-success/20"
  };

  const sizes = {
    sm: "px-2 py-1 text-xs max-w-48",
    md: "px-3 py-1.5 text-sm max-w-64",
    lg: "px-4 py-2 text-base max-w-80"
  };

  return (
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        "z-50 overflow-hidden rounded-md shadow-md animate-in fade-in-0 zoom-in-95",
        "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
        "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2",
        "data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
});
SmartTooltipContent.displayName = TooltipPrimitive.Content.displayName;

// Smart tooltip hook for contextual help
export const useSmartTooltip = (
  content: string | React.ReactNode,
  options?: {
    variant?: "default" | "help" | "warning" | "error" | "success";
    delay?: number;
    disabled?: boolean;
  }
) => {
  const { variant = "default", delay = 500, disabled = false } = options || {};

  return {
    "data-tooltip": content,
    "data-tooltip-variant": variant,
    "data-tooltip-delay": delay,
    "data-tooltip-disabled": disabled
  };
};

export { SmartTooltip, SmartTooltipTrigger, SmartTooltipContent, SmartTooltipProvider };