import * as React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface AdaptiveCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "glass" | "elevated" | "outlined" | "interactive";
  padding?: "none" | "sm" | "md" | "lg";
  hover?: boolean;
  loading?: boolean;
  skeleton?: boolean;
}

const AdaptiveCard = React.forwardRef<HTMLDivElement, AdaptiveCardProps>(
  ({ className, variant = "default", padding = "md", hover = false, loading = false, skeleton = false, children, ...props }, ref) => {
    const variants = {
      default: "bg-card text-card-foreground border shadow-sm",
      glass: "bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl",
      elevated: "bg-card text-card-foreground border-0 shadow-lg hover:shadow-xl transition-shadow duration-300",
      outlined: "bg-transparent border-2 border-border hover:border-primary/50 transition-colors duration-200",
      interactive: "bg-card text-card-foreground border shadow-sm hover:shadow-md hover:border-primary/50 cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
    };

    const paddings = {
      none: "",
      sm: "p-3",
      md: "p-6",
      lg: "p-8"
    };

    const baseClasses = cn(
      "rounded-lg transition-all duration-200",
      variants[variant],
      hover && "hover:shadow-md hover:scale-[1.01]",
      loading && "animate-pulse",
      className
    );

    if (skeleton) {
      return (
        <div ref={ref} className={cn(baseClasses, paddings[padding])} {...props}>
          <div className="space-y-3">
            <div className="h-4 bg-muted rounded animate-pulse" />
            <div className="h-3 bg-muted rounded animate-pulse w-3/4" />
            <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
          </div>
        </div>
      );
    }

    return (
      <Card ref={ref} className={cn(baseClasses, paddings[padding])} {...props}>
        {children}
      </Card>
    );
  }
);

AdaptiveCard.displayName = "AdaptiveCard";

// Enhanced card components with better semantics
const AdaptiveCardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    actions?: React.ReactNode;
  }
>(({ className, actions, children, ...props }, ref) => (
  <CardHeader ref={ref} className={cn("flex flex-row items-center justify-between space-y-0 pb-2", className)} {...props}>
    <div className="space-y-1 flex-1">
      {children}
    </div>
    {actions && (
      <div className="flex items-center space-x-2">
        {actions}
      </div>
    )}
  </CardHeader>
));
AdaptiveCardHeader.displayName = "AdaptiveCardHeader";

const AdaptiveCardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement> & {
    level?: 1 | 2 | 3 | 4 | 5 | 6;
  }
>(({ className, level = 3, children, ...props }, ref) => {
  const Component = `h${level}` as keyof JSX.IntrinsicElements;
  
  return (
    <CardTitle ref={ref} className={cn("text-xl font-semibold leading-none tracking-tight", className)} {...props}>
      <Component>{children}</Component>
    </CardTitle>
  );
});
AdaptiveCardTitle.displayName = "AdaptiveCardTitle";

const AdaptiveCardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <CardDescription ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
));
AdaptiveCardDescription.displayName = "AdaptiveCardDescription";

const AdaptiveCardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <CardContent ref={ref} className={cn("p-6 pt-0", className)} {...props} />
));
AdaptiveCardContent.displayName = "AdaptiveCardContent";

const AdaptiveCardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    actions?: React.ReactNode;
    align?: "left" | "center" | "right" | "between";
  }
>(({ className, actions, align = "right", children, ...props }, ref) => {
  const alignments = {
    left: "justify-start",
    center: "justify-center",
    right: "justify-end",
    between: "justify-between"
  };

  return (
    <CardFooter ref={ref} className={cn("flex items-center pt-0", alignments[align], className)} {...props}>
      {children}
      {actions}
    </CardFooter>
  );
});
AdaptiveCardFooter.displayName = "AdaptiveCardFooter";

export {
  AdaptiveCard,
  AdaptiveCardHeader,
  AdaptiveCardFooter,
  AdaptiveCardTitle,
  AdaptiveCardDescription,
  AdaptiveCardContent,
};