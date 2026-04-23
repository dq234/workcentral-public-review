import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const enhancedButtonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80 transform hover:scale-[1.02] active:scale-[0.98]",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground active:bg-accent/80",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/70 transform hover:scale-[1.02] active:scale-[0.98]",
        ghost: "hover:bg-accent hover:text-accent-foreground active:bg-accent/80",
        link: "text-primary underline-offset-4 hover:underline",
        premium: "bg-gradient-to-r from-primary to-secondary text-primary-foreground hover:shadow-lg hover:shadow-primary/25 transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-300",
        glass: "bg-white/10 backdrop-blur-lg border border-white/20 text-foreground hover:bg-white/20 active:bg-white/30 transition-all duration-300",
        cta: "bg-gradient-to-r from-primary via-secondary to-primary text-primary-foreground hover:shadow-2xl hover:shadow-primary/30 transform hover:scale-105 active:scale-95 font-semibold transition-all duration-300",
        urgent: "bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80 animate-pulse border-2 border-destructive-foreground/20"
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        xl: "h-12 rounded-lg px-10 text-base",
        icon: "h-10 w-10",
        touch: "h-12 w-12 min-h-touch min-w-touch" // Mobile-optimized touch target
      },
      state: {
        default: "",
        loading: "cursor-wait",
        success: "bg-success text-success-foreground",
        error: "bg-destructive text-destructive-foreground"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      state: "default"
    },
  }
);

export interface EnhancedButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof enhancedButtonVariants> {
  asChild?: boolean;
  loading?: boolean;
  loadingText?: string;
  success?: boolean;
  successText?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const EnhancedButton = React.forwardRef<HTMLButtonElement, EnhancedButtonProps>(
  ({ 
    className, 
    variant, 
    size, 
    state,
    asChild = false, 
    loading, 
    loadingText,
    success,
    successText,
    icon,
    rightIcon,
    children,
    disabled,
    ...props 
  }, ref) => {
    const Comp = asChild ? Slot : "button";
    
    const currentState = loading ? "loading" : success ? "success" : state;
    const currentText = loading ? loadingText : success ? successText : children;
    
    // When asChild is true, only render the children to avoid Slot errors
    if (asChild) {
      return (
        <Comp
          className={cn(enhancedButtonVariants({ variant, size, state: currentState, className }))}
          ref={ref}
          {...props}
        >
          {children}
        </Comp>
      );
    }
    
    return (
      <Comp
        className={cn(enhancedButtonVariants({ variant, size, state: currentState, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
        )}
        {!loading && icon && <span className="mr-1">{icon}</span>}
        {currentText}
        {!loading && rightIcon && <span className="ml-1">{rightIcon}</span>}
      </Comp>
    );
  }
);
EnhancedButton.displayName = "EnhancedButton";

export { EnhancedButton, enhancedButtonVariants };