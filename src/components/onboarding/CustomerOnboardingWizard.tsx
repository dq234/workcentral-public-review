import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  User, Compass, Calendar, Laptop, X, ChevronRight, 
  CheckCircle2, Sparkles, ArrowRight, Rocket
} from 'lucide-react';
import { useCustomerOnboarding, OnboardingStep } from '@/hooks/useCustomerOnboarding';
import { useNavigate } from 'react-router-dom';

const iconMap: Record<string, React.ReactNode> = {
  user: <User className="h-5 w-5" />,
  compass: <Compass className="h-5 w-5" />,
  calendar: <Calendar className="h-5 w-5" />,
  laptop: <Laptop className="h-5 w-5" />
};

interface OnboardingStepCardProps {
  step: OnboardingStep;
  isActive: boolean;
  onAction: () => void;
}

const OnboardingStepCard: React.FC<OnboardingStepCardProps> = ({ step, isActive, onAction }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: step.order * 0.1 }}
      className={`flex items-start space-x-4 p-4 rounded-lg border transition-all ${
        step.completed 
          ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' 
          : isActive 
            ? 'bg-primary/5 border-primary shadow-sm' 
            : 'bg-muted/30 border-muted'
      }`}
    >
      <div className={`rounded-full p-2 ${
        step.completed 
          ? 'bg-green-100 text-green-600 dark:bg-green-800 dark:text-green-300' 
          : isActive 
            ? 'bg-primary/10 text-primary' 
            : 'bg-muted text-muted-foreground'
      }`}>
        {step.completed ? <CheckCircle2 className="h-5 w-5" /> : iconMap[step.icon]}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h4 className={`font-medium ${step.completed ? 'text-green-700 dark:text-green-300' : ''}`}>
            {step.title}
          </h4>
          {step.completed && (
            <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300 text-xs">
              Done
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
        
        {isActive && !step.completed && (
          <Button 
            size="sm" 
            className="mt-3"
            onClick={onAction}
          >
            Get Started <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        )}
      </div>
    </motion.div>
  );
};

export const CustomerOnboardingWizard: React.FC = () => {
  const navigate = useNavigate();
  const {
    steps,
    currentStep,
    completedSteps,
    totalSteps,
    completionPercentage,
    isComplete,
    isDismissed,
    isLoading,
    dismissOnboarding,
    markTourCompleted,
    isUpdating
  } = useCustomerOnboarding();

  const [showTour, setShowTour] = useState(false);

  // Don't show if dismissed or loading
  if (isDismissed || isLoading) {
    return null;
  }

  const handleStepAction = (step: OnboardingStep) => {
    if (step.id === 'tour') {
      setShowTour(true);
      markTourCompleted();
    } else if (step.href) {
      navigate(step.href);
    }
  };

  const handleDismiss = async () => {
    await dismissOnboarding();
  };

  // Show completion celebration
  if (isComplete) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
      >
        <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                  <Rocket className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-green-700">🎉 Onboarding Complete!</h3>
                  <p className="text-sm text-green-600">You're all set to make the most of WorkCentral.</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleDismiss}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-4 flex space-x-3">
              <Button size="sm" onClick={() => navigate('/app/tools')}>
                Explore Tools <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleDismiss}>
                Dismiss
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
      >
        <Card className="border-primary/20 shadow-lg overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-primary" />
          
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">Welcome to WorkCentral</CardTitle>
                  <CardDescription>Complete these steps to get started</CardDescription>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleDismiss}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-muted-foreground">
                  {completedSteps} of {totalSteps} steps completed
                </span>
                <span className="font-medium text-primary">{completionPercentage}%</span>
              </div>
              <Progress value={completionPercentage} className="h-2" />
            </div>
          </CardHeader>
          
          <CardContent className="space-y-3">
            {steps.map((step) => (
              <OnboardingStepCard
                key={step.id}
                step={step}
                isActive={currentStep?.id === step.id}
                onAction={() => handleStepAction(step)}
              />
            ))}
            
            <div className="pt-3 border-t flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Need help? <a href="/app/support" className="text-primary hover:underline">Contact support</a>
              </p>
              <Button 
                variant="link" 
                size="sm" 
                onClick={handleDismiss}
                disabled={isUpdating}
              >
                Skip for now
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
};

export default CustomerOnboardingWizard;
