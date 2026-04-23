
import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft } from "lucide-react";

interface QuestionNavigationProps {
  currentQuestionIndex: number;
  isFirstQuestion: boolean;
  isLastQuestion: boolean;
  onPrevious: () => void;
  onSkip: () => void;
  onFinish: () => void;
}

export const QuestionNavigation = ({ 
  currentQuestionIndex, 
  isFirstQuestion, 
  isLastQuestion, 
  onPrevious, 
  onSkip, 
  onFinish 
}: QuestionNavigationProps) => {
  return (
    <div className="flex justify-between">
      <Button 
        variant="outline" 
        onClick={onPrevious}
        disabled={isFirstQuestion}
      >
        <ArrowLeft className="h-4 w-4 mr-2" /> Previous
      </Button>
      <Button 
        variant="ghost" 
        onClick={onSkip}
        className="text-muted-foreground"
      >
        Skip this question
      </Button>
      {!isLastQuestion ? (
        <Button onClick={onSkip}>
          Next <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      ) : (
        <Button onClick={onFinish}>
          Finish Assessment
        </Button>
      )}
    </div>
  );
};
