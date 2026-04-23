
import React from "react";
import { Lightbulb } from "lucide-react";

interface CategoryBadgeProps {
  category?: string;
  currentIndex: number;
  totalQuestions: number;
}

export const CategoryBadge = ({ category, currentIndex, totalQuestions }: CategoryBadgeProps) => {
  const getCategoryLabel = (category?: string) => {
    switch (category) {
      case "immediate":
        return "Immediate Needs";
      case "longterm":
        return "Long-term Strategy";
      case "budget":
        return "Budget & Timeline";
      case "context":
        return "Business Context";
      default:
        return "Assessment";
    }
  };

  return (
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center gap-2">
        <span className="bg-primary/10 text-primary font-medium px-3 py-1 rounded-full text-sm">
          {getCategoryLabel(category)}
        </span>
        <span className="text-sm text-muted-foreground">
          Question {currentIndex + 1} of {totalQuestions}
        </span>
      </div>
      
      {category === "immediate" && (
        <div className="flex items-center gap-1 text-blue-600 text-sm">
          <Lightbulb className="h-4 w-4" />
          <span>Helps us understand your priorities</span>
        </div>
      )}
    </div>
  );
};
