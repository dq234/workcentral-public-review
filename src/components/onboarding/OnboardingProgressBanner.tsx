import React from 'react';
import { motion } from 'framer-motion';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { ChevronRight, Sparkles, X } from 'lucide-react';
import { useCustomerOnboarding } from '@/hooks/useCustomerOnboarding';
import { useNavigate } from 'react-router-dom';

interface OnboardingProgressBannerProps {
  variant?: 'compact' | 'full';
  showDismiss?: boolean;
}

export const OnboardingProgressBanner: React.FC<OnboardingProgressBannerProps> = ({ 
  variant = 'compact',
  showDismiss = true 
}) => {
  const navigate = useNavigate();
  const {
    currentStep,
    completedSteps,
    totalSteps,
    completionPercentage,
    isDismissed,
    isComplete,
    isLoading,
    dismissOnboarding
  } = useCustomerOnboarding();

  if (isDismissed || isComplete || isLoading) {
    return null;
  }

  if (variant === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between px-4 py-2 bg-primary/5 border-b border-primary/10"
      >
        <div className="flex items-center space-x-3">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="text-sm">
            <span className="font-medium">Getting started:</span>{' '}
            <span className="text-muted-foreground">{currentStep?.title}</span>
          </span>
          <Progress value={completionPercentage} className="w-20 h-1.5" />
          <span className="text-xs text-muted-foreground">
            {completedSteps}/{totalSteps}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-7 text-xs"
            onClick={() => currentStep?.href && navigate(currentStep.href)}
          >
            Continue <ChevronRight className="ml-1 h-3 w-3" />
          </Button>
          {showDismiss && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-7 w-7 p-0"
              onClick={() => dismissOnboarding()}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border rounded-lg"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h4 className="font-medium">Complete your setup</h4>
            <p className="text-sm text-muted-foreground">
              {currentStep?.title} • {completedSteps} of {totalSteps} done
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="hidden sm:block">
            <div className="flex items-center space-x-2">
              <Progress value={completionPercentage} className="w-32 h-2" />
              <span className="text-sm font-medium text-primary">{completionPercentage}%</span>
            </div>
          </div>
          
          <Button 
            size="sm"
            onClick={() => currentStep?.href && navigate(currentStep.href)}
          >
            Continue Setup <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
          
          {showDismiss && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => dismissOnboarding()}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default OnboardingProgressBanner;
