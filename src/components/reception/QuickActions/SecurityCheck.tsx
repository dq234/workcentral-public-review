import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Shield, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SecurityCheckProps {
  open: boolean;
  onClose: () => void;
  visitorData: {
    first_name: string;
    last_name: string;
    company?: string;
  };
  onSecurityCheckComplete: (passed: boolean, notes: string) => void;
}

export const SecurityCheck: React.FC<SecurityCheckProps> = ({ 
  open, 
  onClose, 
  visitorData,
  onSecurityCheckComplete 
}) => {
  const { toast } = useToast();
  const [checks, setChecks] = useState({
    idVerified: false,
    bagInspected: false,
    metalDetector: false,
    authorizedVisit: false,
    noDangerousItems: false,
    photographTaken: false
  });
  const [notes, setNotes] = useState('');

  const allChecksPassed = Object.values(checks).every(v => v);

  const handleComplete = () => {
    if (!allChecksPassed) {
      toast({
        title: "Security Check Incomplete",
        description: "Please complete all security checks before proceeding",
        variant: "destructive"
      });
      return;
    }

    onSecurityCheckComplete(true, notes);
    toast({
      title: "Security Check Complete",
      description: "Visitor has passed all security checks",
    });
    onClose();
  };

  const handleFlagForReview = () => {
    onSecurityCheckComplete(false, notes);
    toast({
      title: "Flagged for Review",
      description: "Visitor has been flagged for additional security review",
      variant: "destructive"
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Screening
          </DialogTitle>
          <DialogDescription>
            Complete security checks for {visitorData.first_name} {visitorData.last_name}
            {visitorData.company && ` from ${visitorData.company}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Security Checklist */}
          <div className="space-y-3 border rounded-lg p-4">
            <h4 className="font-medium flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Security Checklist
            </h4>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="id-verified"
                  checked={checks.idVerified}
                  onCheckedChange={(checked) => 
                    setChecks(prev => ({ ...prev, idVerified: checked as boolean }))
                  }
                />
                <Label htmlFor="id-verified" className="text-sm font-normal cursor-pointer">
                  Photo ID verified and matches visitor
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="bag-inspected"
                  checked={checks.bagInspected}
                  onCheckedChange={(checked) => 
                    setChecks(prev => ({ ...prev, bagInspected: checked as boolean }))
                  }
                />
                <Label htmlFor="bag-inspected" className="text-sm font-normal cursor-pointer">
                  Bags and belongings inspected
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="metal-detector"
                  checked={checks.metalDetector}
                  onCheckedChange={(checked) => 
                    setChecks(prev => ({ ...prev, metalDetector: checked as boolean }))
                  }
                />
                <Label htmlFor="metal-detector" className="text-sm font-normal cursor-pointer">
                  Metal detector screening completed
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="authorized-visit"
                  checked={checks.authorizedVisit}
                  onCheckedChange={(checked) => 
                    setChecks(prev => ({ ...prev, authorizedVisit: checked as boolean }))
                  }
                />
                <Label htmlFor="authorized-visit" className="text-sm font-normal cursor-pointer">
                  Visit purpose verified and authorized
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="no-dangerous"
                  checked={checks.noDangerousItems}
                  onCheckedChange={(checked) => 
                    setChecks(prev => ({ ...prev, noDangerousItems: checked as boolean }))
                  }
                />
                <Label htmlFor="no-dangerous" className="text-sm font-normal cursor-pointer">
                  No prohibited or dangerous items detected
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="photo-taken"
                  checked={checks.photographTaken}
                  onCheckedChange={(checked) => 
                    setChecks(prev => ({ ...prev, photographTaken: checked as boolean }))
                  }
                />
                <Label htmlFor="photo-taken" className="text-sm font-normal cursor-pointer">
                  Visitor photograph captured
                </Label>
              </div>
            </div>
          </div>

          {/* Security Notes */}
          <div>
            <Label htmlFor="security-notes">Security Notes</Label>
            <Textarea
              id="security-notes"
              placeholder="Add any relevant security observations or notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
            />
          </div>

          {/* Status Indicator */}
          <div className={`p-3 rounded-lg flex items-center gap-2 ${
            allChecksPassed 
              ? 'bg-green-50 border border-green-200' 
              : 'bg-yellow-50 border border-yellow-200'
          }`}>
            {allChecksPassed ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-green-900">
                  All security checks passed
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <span className="text-sm font-medium text-yellow-900">
                  Complete all checks to proceed
                </span>
              </>
            )}
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleFlagForReview}
            className="border-red-200 text-red-700 hover:bg-red-50"
          >
            <AlertTriangle className="h-4 w-4 mr-2" />
            Flag for Review
          </Button>
          <Button 
            onClick={handleComplete} 
            disabled={!allChecksPassed}
          >
            <CheckCircle2 className="h-4 w-4 mr-2" />
            Complete Check
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
