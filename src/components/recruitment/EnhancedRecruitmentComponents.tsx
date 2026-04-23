import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  Clock, 
  Users, 
  Target, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles,
  Shield,
  Headphones
} from 'lucide-react';

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
  stepTitles: string[];
}

export function ProgressIndicator({ currentStep, totalSteps, stepTitles }: ProgressIndicatorProps) {
  const progressPercentage = (currentStep / totalSteps) * 100;

  return (
    <Card className="mb-8 bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Assessment Progress</CardTitle>
            <CardDescription>Step {currentStep} of {totalSteps}</CardDescription>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">
              {Math.round(progressPercentage)}% Complete
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <Progress value={progressPercentage} className="mb-4" />
        <div className="flex justify-between text-xs text-muted-foreground">
          {stepTitles.map((title, index) => (
            <div 
              key={index} 
              className={`flex items-center gap-1 ${
                index + 1 <= currentStep ? 'text-primary font-medium' : ''
              }`}
            >
              {index + 1 <= currentStep ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : (
                <div className="h-3 w-3 rounded-full border border-current" />
              )}
              <span>{title}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

interface QuickStatsProps {
  timeEstimate?: string;
  questionsCompleted?: number;
  totalQuestions?: number;
}

export function QuickStats({ 
  timeEstimate = "5-10 minutes", 
  questionsCompleted = 0, 
  totalQuestions = 15 
}: QuickStatsProps) {
  const completionRate = totalQuestions > 0 ? (questionsCompleted / totalQuestions) * 100 : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <Card className="text-center">
        <CardContent className="pt-6">
          <Clock className="h-8 w-8 mx-auto mb-2 text-primary" />
          <div className="text-2xl font-bold">{timeEstimate}</div>
          <p className="text-sm text-muted-foreground">Estimated Time</p>
        </CardContent>
      </Card>
      
      <Card className="text-center">
        <CardContent className="pt-6">
          <Target className="h-8 w-8 mx-auto mb-2 text-primary" />
          <div className="text-2xl font-bold">{questionsCompleted}/{totalQuestions}</div>
          <p className="text-sm text-muted-foreground">Questions Completed</p>
        </CardContent>
      </Card>
      
      <Card className="text-center">
        <CardContent className="pt-6">
          <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
          <div className="text-2xl font-bold">{Math.round(completionRate)}%</div>
          <p className="text-sm text-muted-foreground">Assessment Complete</p>
        </CardContent>
      </Card>
    </div>
  );
}

export function TrustIndicators() {
  const indicators = [
    {
      icon: Shield,
      title: "100% Secure",
      description: "Your data is encrypted and protected"
    },
    {
      icon: Sparkles,
      title: "AI-Powered",
      description: "Advanced matching algorithms"
    },
    {
      icon: Headphones,
      title: "Expert Support",
      description: "Dedicated recruitment specialists"
    }
  ];

  return (
    <div className="border-t border-muted pt-8 mt-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {indicators.map((indicator, index) => (
          <div key={index} className="flex items-center gap-3 text-center md:text-left">
            <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
              <indicator.icon className="h-5 w-5" />
            </div>
            <div>
              <div className="font-medium text-sm">{indicator.title}</div>
              <div className="text-xs text-muted-foreground">{indicator.description}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface FloatingHelpProps {
  onContactSupport?: () => void;
}

export function FloatingHelp({ onContactSupport }: FloatingHelpProps) {
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Card className="bg-background/95 backdrop-blur border-primary/20 shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-primary/10">
              <Headphones className="h-4 w-4 text-primary" />
            </div>
            <div className="text-sm">
              <div className="font-medium">Need Help?</div>
              <div className="text-muted-foreground text-xs">Chat with our experts</div>
            </div>
            <Button 
              size="sm" 
              onClick={onContactSupport}
              className="ml-2"
            >
              <ArrowRight className="h-3 w-3" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default {
  ProgressIndicator,
  QuickStats,
  TrustIndicators,
  FloatingHelp
};