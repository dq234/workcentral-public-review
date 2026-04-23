import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  FileText, 
  Camera, 
  Users, 
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ConsentManagerProps {
  visitorId?: string;
  onConsentChange?: (consented: boolean) => void;
  mode?: 'kiosk' | 'staff';
}

export function ConsentManager({ visitorId, onConsentChange, mode = 'kiosk' }: ConsentManagerProps) {
  const [consents, setConsents] = useState({
    photoConsent: false,
    dataProcessing: false,
    visitRecord: false,
    emergencyContact: false
  });
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const consentItems = [
    {
      id: 'photoConsent',
      title: 'Photo Capture',
      description: 'I consent to having my photo taken for identification and security purposes',
      icon: Camera,
      required: true
    },
    {
      id: 'dataProcessing',
      title: 'Data Processing',
      description: 'I consent to my personal information being processed for this visit',
      icon: FileText,
      required: true
    },
    {
      id: 'visitRecord',
      title: 'Visit Records',
      description: 'I consent to my visit being recorded in the building management system',
      icon: Users,
      required: true
    },
    {
      id: 'emergencyContact',
      title: 'Emergency Information',
      description: 'I consent to my contact details being used in case of emergency',
      icon: AlertTriangle,
      required: false
    }
  ];

  const handleConsentChange = (id: string, checked: boolean) => {
    setConsents(prev => ({ ...prev, [id]: checked }));
  };

  const isAllRequiredConsented = () => {
    return consentItems
      .filter(item => item.required)
      .every(item => consents[item.id as keyof typeof consents]);
  };

  const handleSubmit = async () => {
    if (!visitorId) return;

    setSubmitting(true);
    try {
      const allConsented = isAllRequiredConsented();
      
      // For now, just store consent in localStorage and call callback
      localStorage.setItem(`visitor_consent_${visitorId}`, JSON.stringify({
        consented: allConsented,
        timestamp: new Date().toISOString(),
        details: consents
      }));

      onConsentChange?.(allConsented);

      toast({
        title: allConsented ? 'Consent Recorded' : 'Partial Consent',
        description: allConsented 
          ? 'Thank you for providing consent. You may proceed with your visit.'
          : 'Some required consents are missing. Please review and accept all required items.',
        variant: allConsented ? 'default' : 'destructive'
      });

    } catch (error) {
      console.error('Error recording consent:', error);
      toast({
        title: 'Error',
        description: 'Failed to record consent. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Privacy & Consent
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Please review and provide consent for the following items to complete your visit registration
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          {consentItems.map((item) => {
            const IconComponent = item.icon;
            const isChecked = consents[item.id as keyof typeof consents];
            
            return (
              <div key={item.id} className="flex items-start space-x-3 p-4 border rounded-lg">
                <Checkbox
                  id={item.id}
                  checked={isChecked}
                  onCheckedChange={(checked) => handleConsentChange(item.id, checked as boolean)}
                  className="mt-1"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <IconComponent className="h-4 w-4" />
                    <Label htmlFor={item.id} className="font-medium cursor-pointer">
                      {item.title}
                    </Label>
                    {item.required && (
                      <Badge variant="destructive" className="text-xs">
                        Required
                      </Badge>
                    )}
                    {isChecked && (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <Separator />

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4" />
            <span className="text-muted-foreground">
              Data retention: Visit records are kept for security purposes and automatically purged after 90 days
            </span>
          </div>

          <div className="text-xs text-muted-foreground">
            By providing consent, you acknowledge that you have read and understood our{' '}
            <a href="/privacy-policy" className="text-primary hover:underline" target="_blank">
              Privacy Policy
            </a>{' '}
            and{' '}
            <a href="/terms-of-service" className="text-primary hover:underline" target="_blank">
              Terms of Service
            </a>.
          </div>
        </div>

        {mode === 'kiosk' && (
          <div className="flex gap-2 pt-4">
            <Button
              onClick={handleSubmit}
              disabled={!isAllRequiredConsented() || submitting}
              className="flex-1"
            >
              {submitting ? 'Recording...' : 'Accept & Continue'}
            </Button>
          </div>
        )}

        {!isAllRequiredConsented() && (
          <div className="flex items-center gap-2 p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-900">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            <span className="text-sm text-orange-800 dark:text-orange-200">
              Please accept all required consent items to proceed
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}