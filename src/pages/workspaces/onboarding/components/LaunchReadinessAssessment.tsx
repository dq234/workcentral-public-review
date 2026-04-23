import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ModuleRecommendations } from "../components/ModuleRecommendations";
import { OnboardingQuestion } from "../components/OnboardingQuestion";
import { questions, getNextQuestions, Question } from "../constants/questions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";

// Import our new components
import { ProgressBar } from "../components/ProgressBar";
import { CategoryBadge } from "../components/CategoryBadge";
import { QuestionNavigation } from "../components/QuestionNavigation";
import { AssessmentProcessing } from "../components/AssessmentProcessing";
import { WelcomeMessage } from "../components/WelcomeMessage";

interface AIOnboardingProps {
  onComplete: () => void;
  userSource?: "direct" | "invite";
}

export const AIOnboarding = ({ onComplete, userSource = "direct" }: AIOnboardingProps) => {
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [visibleQuestions, setVisibleQuestions] = useState<Question[]>([]);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [assessmentProgress, setAssessmentProgress] = useState(0);

  // Initialize available questions based on user source and dependencies
  useEffect(() => {
    const initialQuestions = getNextQuestions({});
    setVisibleQuestions(initialQuestions);
  }, []);

  const handleAnswer = (questionId: string, answer: string | string[]) => {
    const newAnswers = { ...answers, [questionId]: answer };
    setAnswers(newAnswers);
    
    // Get updated questions based on new answers
    const updatedQuestions = getNextQuestions(newAnswers);
    setVisibleQuestions(updatedQuestions);
    
    // Move to next question if available
    if (currentQuestionIndex < updatedQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      finishAssessment();
    }
    
    // Update progress percentage
    setAssessmentProgress(
      Math.min(100, ((currentQuestionIndex + 1) / updatedQuestions.length) * 100)
    );
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const finishAssessment = () => {
    setIsProcessing(true);
    // Simulate processing time for analysis
    setTimeout(() => {
      setIsProcessing(false);
      setShowRecommendations(true);
    }, 1500);
  };

  const handleSkip = () => {
    if (currentQuestionIndex < visibleQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      finishAssessment();
    }
  };

  if (showRecommendations) {
    return <ModuleRecommendations onComplete={onComplete} answers={answers} userSource={userSource} />;
  }

  if (isProcessing) {
    return <AssessmentProcessing userSource={userSource} />;
  }

  const currentQuestion = visibleQuestions[currentQuestionIndex];
  if (!currentQuestion) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <AlertDescription>
            No questions available. Please try refreshing the page.
          </AlertDescription>
        </Alert>
        <Button onClick={onComplete}>Skip Assessment</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <WelcomeMessage userSource={userSource} />

      <CategoryBadge 
        category={currentQuestion.category} 
        currentIndex={currentQuestionIndex} 
        totalQuestions={visibleQuestions.length} 
      />
      
      <ProgressBar progress={assessmentProgress} />

      <Card className="p-4 border border-muted">
        <OnboardingQuestion
          question={currentQuestion}
          onResponse={(value) => handleAnswer(currentQuestion.id, value)}
          isLoading={false}
          currentValue={answers[currentQuestion.id]}
        />
      </Card>

      <QuestionNavigation 
        currentQuestionIndex={currentQuestionIndex}
        isFirstQuestion={currentQuestionIndex === 0}
        isLastQuestion={currentQuestionIndex === visibleQuestions.length - 1}
        onPrevious={handlePrevious}
        onSkip={handleSkip}
        onFinish={finishAssessment}
      />
    </div>
  );
};
