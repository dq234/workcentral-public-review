import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  CheckCircle2, Circle, Clock, AlertCircle, FileText, 
  Building2, CreditCard, Send, Search, Award, ChevronRight,
  History, Info, Download, ExternalLink
} from 'lucide-react';
import { useCACRegistration, CACRegistration, CACStepProgress } from '@/hooks/useCACRegistration';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface StepConfig {
  key: keyof CACStepProgress;
  label: string;
  description: string;
  icon: React.ReactNode;
}

const STEPS: StepConfig[] = [
  { 
    key: 'name_reservation', 
    label: 'Name Reservation', 
    description: 'Reserve your preferred business name with CAC',
    icon: <Building2 className="h-5 w-5" />
  },
  { 
    key: 'document_upload', 
    label: 'Document Upload', 
    description: 'Upload required incorporation documents',
    icon: <FileText className="h-5 w-5" />
  },
  { 
    key: 'payment_verification', 
    label: 'Payment Verification', 
    description: 'Verify registration fee payment',
    icon: <CreditCard className="h-5 w-5" />
  },
  { 
    key: 'cac_submission', 
    label: 'CAC Submission', 
    description: 'Submit application to Corporate Affairs Commission',
    icon: <Send className="h-5 w-5" />
  },
  { 
    key: 'cac_review', 
    label: 'CAC Review', 
    description: 'Application under review by CAC officials',
    icon: <Search className="h-5 w-5" />
  },
  { 
    key: 'certificate_issuance', 
    label: 'Certificate Issuance', 
    description: 'Receive your incorporation certificate',
    icon: <Award className="h-5 w-5" />
  }
];

const statusConfig = {
  initiated: { label: 'Initiated', color: 'bg-gray-500', textColor: 'text-gray-700' },
  documents_pending: { label: 'Documents Pending', color: 'bg-yellow-500', textColor: 'text-yellow-700' },
  documents_submitted: { label: 'Documents Submitted', color: 'bg-blue-500', textColor: 'text-blue-700' },
  under_review: { label: 'Under Review', color: 'bg-purple-500', textColor: 'text-purple-700' },
  additional_info_required: { label: 'Additional Info Required', color: 'bg-orange-500', textColor: 'text-orange-700' },
  approved: { label: 'Approved', color: 'bg-green-500', textColor: 'text-green-700' },
  certificate_ready: { label: 'Certificate Ready', color: 'bg-emerald-500', textColor: 'text-emerald-700' },
  completed: { label: 'Completed', color: 'bg-green-600', textColor: 'text-green-800' },
  rejected: { label: 'Rejected', color: 'bg-red-500', textColor: 'text-red-700' }
};

const StepIndicator: React.FC<{
  step: StepConfig;
  progress: CACStepProgress[keyof CACStepProgress];
  index: number;
  isLast: boolean;
}> = ({ step, progress, index, isLast }) => {
  const getStatusIcon = () => {
    switch (progress.status) {
      case 'completed':
        return <CheckCircle2 className="h-6 w-6 text-green-600" />;
      case 'in_progress':
        return <Clock className="h-6 w-6 text-blue-600 animate-pulse" />;
      case 'failed':
        return <AlertCircle className="h-6 w-6 text-red-600" />;
      default:
        return <Circle className="h-6 w-6 text-gray-300" />;
    }
  };

  const getBgColor = () => {
    switch (progress.status) {
      case 'completed':
        return 'bg-green-50 border-green-200';
      case 'in_progress':
        return 'bg-blue-50 border-blue-200';
      case 'failed':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="flex items-start">
      <div className="flex flex-col items-center mr-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: index * 0.1 }}
          className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center border-2",
            getBgColor()
          )}
        >
          {getStatusIcon()}
        </motion.div>
        {!isLast && (
          <div className={cn(
            "w-0.5 h-16 mt-2",
            progress.status === 'completed' ? 'bg-green-300' : 'bg-gray-200'
          )} />
        )}
      </div>
      
      <div className="flex-1 pb-8">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium text-foreground">{step.label}</h4>
            <p className="text-sm text-muted-foreground">{step.description}</p>
          </div>
          <div className="flex items-center space-x-2">
            {progress.status === 'completed' && progress.completed_at && (
              <span className="text-xs text-green-600">
                {format(new Date(progress.completed_at), 'MMM d, yyyy')}
              </span>
            )}
            <Badge 
              variant="outline" 
              className={cn(
                "text-xs capitalize",
                progress.status === 'completed' && "bg-green-100 text-green-700",
                progress.status === 'in_progress' && "bg-blue-100 text-blue-700",
                progress.status === 'failed' && "bg-red-100 text-red-700"
              )}
            >
              {progress.status.replace('_', ' ')}
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
};

interface CACRegistrationTrackerProps {
  registrationId?: string;
  showHistory?: boolean;
  compact?: boolean;
}

export const CACRegistrationTracker: React.FC<CACRegistrationTrackerProps> = ({
  registrationId,
  showHistory = true,
  compact = false
}) => {
  const { registration, history, isLoading, calculateProgress } = useCACRegistration(registrationId);
  const [showHistoryPanel, setShowHistoryPanel] = useState(false);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!registration) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No registration found</p>
        </CardContent>
      </Card>
    );
  }

  const progress = calculateProgress(registration);
  const config = statusConfig[registration.status];

  if (compact) {
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className={cn("w-3 h-3 rounded-full", config.color)} />
              <div>
                <h4 className="font-medium">{registration.business_name}</h4>
                <p className="text-xs text-muted-foreground capitalize">
                  {registration.business_type.replace('_', ' ')}
                </p>
              </div>
            </div>
            <Badge variant="outline" className={config.textColor}>
              {config.label}
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
          
          {registration.estimated_completion_date && (
            <p className="text-xs text-muted-foreground mt-3">
              Est. completion: {format(new Date(registration.estimated_completion_date), 'MMM d, yyyy')}
            </p>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Building2 className="h-5 w-5 text-primary" />
              <span>{registration.business_name}</span>
            </CardTitle>
            <CardDescription className="mt-1 capitalize">
              {registration.business_type.replace('_', ' ')} Registration
              {registration.registration_number && (
                <span className="ml-2 font-mono text-primary">
                  #{registration.registration_number}
                </span>
              )}
            </CardDescription>
          </div>
          <Badge className={cn("text-sm", config.textColor, config.color.replace('bg-', 'bg-opacity-20 bg-'))}>
            {config.label}
          </Badge>
        </div>
        
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span>Overall Progress</span>
            <span className="font-semibold">{progress}%</span>
          </div>
          <Progress value={progress} className="h-3" />
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        <div className="space-y-0">
          {STEPS.map((step, index) => (
            <StepIndicator
              key={step.key}
              step={step}
              progress={registration.step_progress[step.key]}
              index={index}
              isLast={index === STEPS.length - 1}
            />
          ))}
        </div>
        
        {registration.status === 'additional_info_required' && registration.staff_notes && (
          <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="flex items-start space-x-2">
              <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
              <div>
                <h5 className="font-medium text-orange-800">Action Required</h5>
                <p className="text-sm text-orange-700 mt-1">{registration.staff_notes}</p>
              </div>
            </div>
          </div>
        )}
        
        {registration.status === 'completed' && (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Award className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-800">Registration Complete!</span>
              </div>
              <Button size="sm" variant="outline" className="text-green-700">
                <Download className="h-4 w-4 mr-2" />
                Download Certificate
              </Button>
            </div>
          </div>
        )}
        
        <Separator className="my-6" />
        
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Started {format(new Date(registration.created_at), 'MMMM d, yyyy')}
            {registration.estimated_completion_date && (
              <span> • Est. completion {format(new Date(registration.estimated_completion_date), 'MMM d')}</span>
            )}
          </div>
          
          {showHistory && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setShowHistoryPanel(!showHistoryPanel)}
            >
              <History className="h-4 w-4 mr-2" />
              View History
              <ChevronRight className={cn(
                "h-4 w-4 ml-1 transition-transform",
                showHistoryPanel && "rotate-90"
              )} />
            </Button>
          )}
        </div>
        
        {showHistoryPanel && history.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-4"
          >
            <ScrollArea className="h-48 border rounded-lg p-4">
              <div className="space-y-3">
                {history.map((entry) => (
                  <div key={entry.id} className="flex items-start space-x-3 text-sm">
                    <div className="w-2 h-2 rounded-full bg-primary mt-1.5" />
                    <div>
                      <p className="font-medium">
                        Status changed to <span className="text-primary">{entry.new_status}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(entry.created_at), 'MMM d, yyyy h:mm a')}
                      </p>
                      {entry.notes && (
                        <p className="text-muted-foreground mt-1">{entry.notes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
};

export default CACRegistrationTracker;
