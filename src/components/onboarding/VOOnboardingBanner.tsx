import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ShieldCheck, FileText, UserCheck, CheckCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface VOOnboardingBannerProps {
  onboardingStatus: string;
  verificationStatus: string;
  subscriptionId: string;
  className?: string;
}

const STEPS = [
  { key: 'pending_kyc', label: 'KYC Verification', icon: ShieldCheck, description: 'Upload identity documents' },
  { key: 'pending_contract', label: 'Sign Contract', icon: FileText, description: 'Review and sign your SLA' },
  { key: 'pending_admin_review', label: 'Admin Review', icon: UserCheck, description: 'We\'re verifying your documents' },
  { key: 'active', label: 'Complete', icon: CheckCircle, description: 'Your office is ready' },
];

export const VOOnboardingBanner: React.FC<VOOnboardingBannerProps> = ({
  onboardingStatus,
  verificationStatus,
  subscriptionId,
  className,
}) => {
  const navigate = useNavigate();

  if (onboardingStatus === 'active' || onboardingStatus === 'not_started') return null;

  const currentIndex = STEPS.findIndex(s => s.key === onboardingStatus);
  const completedCount = Math.max(0, currentIndex);
  const progress = (completedCount / (STEPS.length - 1)) * 100;

  const currentStep = STEPS[currentIndex] || STEPS[0];

  const handleAction = () => {
    switch (onboardingStatus) {
      case 'pending_kyc':
        navigate(`/app/onboarding/kyc?subscription=${subscriptionId}`);
        break;
      case 'pending_contract':
        navigate(`/app/onboarding/contracts?subscription=${subscriptionId}`);
        break;
      default:
        navigate('/app/virtual-office');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={className}
    >
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <currentStep.icon className="h-5 w-5 text-primary" />
            Complete Your Virtual Office Setup
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Progress */}
          <div className="flex items-center gap-3">
            <Progress value={progress} className="flex-1 h-2" />
            <span className="text-sm font-medium text-primary">{Math.round(progress)}%</span>
          </div>

          {/* Steps */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {STEPS.map((step, idx) => {
              const isDone = idx < currentIndex;
              const isCurrent = idx === currentIndex;
              return (
                <div
                  key={step.key}
                  className={`p-2 rounded-lg text-center text-xs ${
                    isDone ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                    isCurrent ? 'bg-primary/10 text-primary border border-primary/30' :
                    'bg-muted text-muted-foreground'
                  }`}
                >
                  <step.icon className="h-4 w-4 mx-auto mb-1" />
                  <p className="font-medium">{step.label}</p>
                </div>
              );
            })}
          </div>

          {/* CTA */}
          {onboardingStatus !== 'pending_admin_review' && (
            <Button onClick={handleAction} className="w-full sm:w-auto">
              {currentStep.description}
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}

          {onboardingStatus === 'pending_admin_review' && (
            <div className="p-3 bg-muted rounded-lg text-sm text-muted-foreground">
              Your documents are under review. This typically takes 1–2 business days. 
              We'll notify you once your Virtual Office is fully activated.
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default VOOnboardingBanner;
