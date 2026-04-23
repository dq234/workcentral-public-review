import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Clock, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { KYCVerificationStatus } from '@/types/kyc';

interface KYCStatusBannerProps {
  status: KYCVerificationStatus;
  subscriptionId?: string;
  rejectionReason?: string;
  className?: string;
}

export const KYCStatusBanner: React.FC<KYCStatusBannerProps> = ({
  status,
  subscriptionId,
  rejectionReason,
  className
}) => {
  if (status === 'verified') {
    return null; // Don't show banner if verified
  }

  const statusConfig = {
    pending: {
      icon: AlertCircle,
      variant: 'default' as const,
      title: 'Complete Your KYC Verification',
      description: 'Please upload the required documents to activate your virtual office services.',
      action: {
        label: 'Complete Verification',
        href: `/app/onboarding/kyc${subscriptionId ? `?subscription=${subscriptionId}` : ''}`
      },
      bgClass: 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20 dark:border-yellow-900'
    },
    in_progress: {
      icon: Clock,
      variant: 'default' as const,
      title: 'Verification In Progress',
      description: 'Your documents are being reviewed. This usually takes 1-2 business days.',
      action: null,
      bgClass: 'bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-900'
    },
    failed: {
      icon: XCircle,
      variant: 'destructive' as const,
      title: 'Verification Failed',
      description: rejectionReason || 'Some documents were rejected. Please review and resubmit.',
      action: {
        label: 'Review Documents',
        href: `/app/onboarding/kyc${subscriptionId ? `?subscription=${subscriptionId}` : ''}`
      },
      bgClass: 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900'
    },
    verified: {
      icon: CheckCircle,
      variant: 'default' as const,
      title: 'Verified',
      description: 'Your documents have been verified.',
      action: null,
      bgClass: 'bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-900'
    }
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Alert className={`${config.bgClass} ${className}`}>
      <Icon className="h-5 w-5" />
      <AlertTitle className="font-semibold">{config.title}</AlertTitle>
      <AlertDescription className="mt-1">
        <p className="text-sm">{config.description}</p>
        {config.action && (
          <Button asChild size="sm" className="mt-3">
            <Link to={config.action.href}>
              {config.action.label}
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
};
