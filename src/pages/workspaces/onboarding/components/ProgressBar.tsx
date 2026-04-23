
import React from "react";

interface ProgressBarProps {
  progress: number;
  showPercentage?: boolean;
  size?: "sm" | "md" | "lg";
  color?: "primary" | "blue" | "green" | "amber" | "purple";
  className?: string;
  label?: string;
  animated?: boolean;
  showValue?: boolean | string;
}

export const ProgressBar = ({ 
  progress, 
  showPercentage = false,
  size = "md",
  color = "primary",
  className = "",
  label,
  animated = false,
  showValue
}: ProgressBarProps) => {
  // Get height based on size
  const getHeight = () => {
    switch (size) {
      case "sm": return "h-1.5";
      case "lg": return "h-3.5";
      default: return "h-2.5";
    }
  };
  
  // Get color class
  const getColorClass = () => {
    switch (color) {
      case "blue": return "bg-blue-600";
      case "green": return "bg-green-600";
      case "amber": return "bg-amber-500";
      case "purple": return "bg-purple-600";
      default: return "bg-primary";
    }
  };

  // Calculate the capped progress for display
  const cappedProgress = Math.min(Math.max(progress, 0), 100);
  
  return (
    <div className={`flex flex-col gap-1 w-full ${className}`}>
      {label && (
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-medium">{label}</span>
          {showValue && (
            <span className="text-sm text-muted-foreground">
              {typeof showValue === "string" ? showValue : `${Math.round(cappedProgress)}%`}
            </span>
          )}
        </div>
      )}
      <div className="flex items-center gap-2 w-full">
        <div className={`w-full bg-gray-200 rounded-full ${getHeight()}`}>
          <div 
            className={`${getColorClass()} ${getHeight()} rounded-full transition-all duration-500 ease-out ${
              animated ? "animate-pulse" : ""
            }`} 
            style={{ width: `${cappedProgress}%` }}
          >
            {size === "lg" && cappedProgress >= 15 && (
              <div className="h-full flex items-center justify-center">
                <span className="text-xs text-white font-medium">
                  {Math.round(cappedProgress)}%
                </span>
              </div>
            )}
          </div>
        </div>
        {showPercentage && (
          <span className="text-sm text-muted-foreground w-12 text-right">
            {Math.round(cappedProgress)}%
          </span>
        )}
      </div>
    </div>
  );
};
