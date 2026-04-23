import React from 'react';
import { Building2, User, Globe } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { KYCFormData, ClientType, BusinessType } from '@/types/kyc';

interface ClientTypeStepProps {
  formData: KYCFormData;
  onUpdate: (updates: Partial<KYCFormData>) => void;
}

export const ClientTypeStep: React.FC<ClientTypeStepProps> = ({ formData, onUpdate }) => {
  return (
    <div className="space-y-8">
      {/* Client Nationality */}
      <div className="space-y-4">
        <Label className="text-base font-medium">Are you a Nigerian citizen or foreign national?</Label>
        <RadioGroup
          value={formData.clientType}
          onValueChange={(value: ClientType) => {
            onUpdate({ 
              clientType: value,
              idDocumentType: value === 'nigerian' ? 'nin' : 'international_passport'
            });
          }}
          className="grid gap-4 sm:grid-cols-2"
        >
          <label
            htmlFor="nigerian"
            className={`
              flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors
              ${formData.clientType === 'nigerian' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}
            `}
          >
            <RadioGroupItem value="nigerian" id="nigerian" className="mt-1" />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                <span className="font-medium">Nigerian Citizen</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                I am a Nigerian citizen or resident with NIN or Voter's Card
              </p>
            </div>
          </label>
          
          <label
            htmlFor="foreign"
            className={`
              flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors
              ${formData.clientType === 'foreign' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}
            `}
          >
            <RadioGroupItem value="foreign" id="foreign" className="mt-1" />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                <span className="font-medium">Foreign National</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                I am a foreign national with an international passport
              </p>
            </div>
          </label>
        </RadioGroup>
      </div>

      {/* Business Type */}
      <div className="space-y-4">
        <Label className="text-base font-medium">What type of business do you operate?</Label>
        <RadioGroup
          value={formData.businessType}
          onValueChange={(value: BusinessType) => onUpdate({ businessType: value })}
          className="grid gap-4"
        >
          <label
            htmlFor="registered"
            className={`
              flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors
              ${formData.businessType === 'registered' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}
            `}
          >
            <RadioGroupItem value="registered" id="registered" className="mt-1" />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                <span className="font-medium">Registered Company</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                My business is registered with CAC (Corporate Affairs Commission)
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                You'll need to provide CAC Certificate, MEMART, and Directors list
              </p>
            </div>
          </label>
          
          <label
            htmlFor="sole_proprietor"
            className={`
              flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors
              ${formData.businessType === 'sole_proprietor' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}
            `}
          >
            <RadioGroupItem value="sole_proprietor" id="sole_proprietor" className="mt-1" />
            <div className="flex-1">
              <span className="font-medium">Sole Proprietorship / Business Name</span>
              <p className="text-sm text-muted-foreground mt-1">
                I have a registered business name but not a limited company
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Only personal ID and proof of address required
              </p>
            </div>
          </label>
          
          <label
            htmlFor="individual"
            className={`
              flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors
              ${formData.businessType === 'individual' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}
            `}
          >
            <RadioGroupItem value="individual" id="individual" className="mt-1" />
            <div className="flex-1">
              <span className="font-medium">Individual / Freelancer</span>
              <p className="text-sm text-muted-foreground mt-1">
                I'm an individual professional or freelancer without business registration
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Only personal ID and proof of address required
              </p>
            </div>
          </label>
        </RadioGroup>
      </div>

      {/* Info box */}
      <div className="bg-muted/50 rounded-lg p-4 text-sm">
        <p className="font-medium mb-2">Why do we need this information?</p>
        <p className="text-muted-foreground">
          As a virtual office provider, we are required by law to verify the identity of all clients 
          using our address for business correspondence. This helps prevent fraud and ensures 
          compliance with regulatory requirements.
        </p>
      </div>
    </div>
  );
};
