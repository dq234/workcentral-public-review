import React, { useEffect, useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { AlertCircle } from 'lucide-react';

interface InactivityWarningDialogProps {
  open: boolean;
  onContinue: () => void;
  remainingSeconds?: number;
}

export const InactivityWarningDialog: React.FC<InactivityWarningDialogProps> = ({
  open,
  onContinue,
  remainingSeconds = 60
}) => {
  const [countdown, setCountdown] = useState(remainingSeconds);

  useEffect(() => {
    if (!open) {
      setCountdown(remainingSeconds);
      return;
    }

    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [open, remainingSeconds]);

  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 rounded-full bg-warning/10">
              <AlertCircle className="h-6 w-6 text-warning" />
            </div>
            <AlertDialogTitle className="text-xl">Still there?</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-base space-y-3">
            <p>
              Your session will end in <strong className="text-foreground">{countdown} seconds</strong> due to inactivity.
            </p>
            <p className="text-sm text-muted-foreground">
              Press "Continue" to keep working on your check-in.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction 
            onClick={onContinue}
            className="w-full text-lg py-6"
          >
            Continue Session
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
