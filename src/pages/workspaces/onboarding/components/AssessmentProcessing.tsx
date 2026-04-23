
import React from "react";
import { LoadingSpinner } from "@/components/loading/LoadingSpinner";

interface AssessmentProcessingProps {
  userSource?: "direct" | "invite";
}

export const AssessmentProcessing = ({ userSource = "direct" }: AssessmentProcessingProps) => {
  return (
    <div className="flex flex-col items-center justify-center py-8 space-y-4">
      <LoadingSpinner size="lg" />
      <p className="text-center text-muted-foreground">
        {userSource === "invite" 
          ? "Analyzing your preferences to optimize team collaboration..."
          : "Analyzing your needs to recommend the most suitable services..."}
      </p>
    </div>
  );
};
