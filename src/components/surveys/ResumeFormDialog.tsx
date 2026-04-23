import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Clock, Mail, Save } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ResumeFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onResume: () => void;
  onStartFresh: () => void;
  onSendEmail: (email: string) => void;
  lastSaved?: Date | null;
  completionPercentage: number;
  currentStep: number;
  totalSteps: number;
}

const ResumeFormDialog: React.FC<ResumeFormDialogProps> = ({
  isOpen,
  onClose,
  onResume,
  onStartFresh,
  onSendEmail,
  lastSaved,
  completionPercentage,
  currentStep,
  totalSteps
}) => {
  const [email, setEmail] = React.useState('');

  const handleSendEmail = () => {
    if (email.trim()) {
      onSendEmail(email);
      onClose();
    }
  };

  const formatTimeAgo = (date: Date) => {
    const hours = Math.floor((new Date().getTime() - date.getTime()) / (1000 * 60 * 60));
    if (hours < 24) return `${hours} hours ago`;
    return date.toLocaleDateString();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Save className="w-5 h-5 text-primary" />
            Resume Your Survey
          </DialogTitle>
          <DialogDescription>
            We found a saved survey in progress. Would you like to continue where you left off?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Progress Info */}
          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Progress</span>
              <Badge variant="secondary">{completionPercentage}% complete</Badge>
            </div>
            <div className="flex justify-between items-center text-sm text-muted-foreground">
              <span>Step {currentStep + 1} of {totalSteps}</span>
              {lastSaved && (
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>Saved {formatTimeAgo(lastSaved)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Email to Resume Later */}
          <div className="space-y-2">
            <Label htmlFor="resume-email">Email yourself a resume link (optional)</Label>
            <div className="flex gap-2">
              <Input
                id="resume-email"
                type="email"
                placeholder="your.email@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={handleSendEmail}
                disabled={!email.trim()}
              >
                <Mail className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Get a secure link to continue this survey on any device
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onStartFresh}>
            Start Fresh
          </Button>
          <Button onClick={onResume} className="bg-primary">
            Continue Survey
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ResumeFormDialog;