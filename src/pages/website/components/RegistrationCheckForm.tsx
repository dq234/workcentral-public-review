
import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Building2, CheckCircle, AlertCircle } from 'lucide-react';
import { CompanyRegistrationStatus } from '../types/business-setup';
import { useCurrency } from '@/hooks/useCurrency';
import { 
  companyTypePricing, 
  getCompanyTypeOptions 
} from '../constants/setup/business-setup-pricing';

interface RegistrationCheckFormProps {
  registrationStatus: CompanyRegistrationStatus;
  onStatusChange: (status: CompanyRegistrationStatus) => void;
  onNext: () => void;
}

const RegistrationCheckForm: React.FC<RegistrationCheckFormProps> = ({
  registrationStatus,
  onStatusChange,
  onNext
}) => {
  const { formatPrice } = useCurrency();
  const companyTypeOptions = getCompanyTypeOptions();

  const handleRegistrationChange = (value: string) => {
    const isRegistered = value === 'yes';
    onStatusChange({
      isRegistered,
      companyType: isRegistered ? registrationStatus.companyType : undefined
    });
  };

  const handleCompanyTypeChange = (value: string) => {
    onStatusChange({
      ...registrationStatus,
      companyType: value
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Company Registration Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-base font-medium mb-3 block">
              Do you already have a registered company?
            </Label>
            <RadioGroup
              value={registrationStatus.isRegistered ? 'yes' : 'no'}
              onValueChange={handleRegistrationChange}
              className="flex gap-6"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes" id="registered-yes" />
                <Label htmlFor="registered-yes" className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Yes, I have a registered company
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id="registered-no" />
                <Label htmlFor="registered-no" className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  No, I need to register a company
                </Label>
              </div>
            </RadioGroup>
          </div>

          {!registrationStatus.isRegistered && (
            <div className="mt-6">
              <Label className="text-base font-medium mb-3 block">
                What type of company do you want to register?
              </Label>
              <RadioGroup
                value={registrationStatus.companyType || ''}
                onValueChange={handleCompanyTypeChange}
                className="space-y-3"
              >
                {companyTypeOptions.map((option) => (
                  <div key={option.id} className="flex items-center space-x-3">
                    <RadioGroupItem value={option.id} id={option.id} />
                    <Label 
                      htmlFor={option.id} 
                      className="flex-1 flex justify-between items-center cursor-pointer p-3 border rounded-lg hover:bg-muted/50"
                    >
                      <div className="space-y-1">
                        <div className="font-medium">{option.name}</div>
                        <div className="text-sm text-muted-foreground">
                          Registration fee: {formatPrice(option.pricing.total || option.pricing.basePrice)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {option.pricing.description}
                        </div>
                        <div className="text-xs text-blue-600">
                          {option.pricing.shareCapitalInfo}
                        </div>
                      </div>
                      <Badge variant="outline">
                        {formatPrice(option.pricing.total || option.pricing.basePrice)}
                      </Badge>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          )}

          {registrationStatus.isRegistered && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 text-green-800">
                <CheckCircle className="h-4 w-4" />
                <span className="font-medium">Great! You already have a registered company.</span>
              </div>
              <p className="text-sm text-green-700 mt-1">
                We'll help you with document management and other business setup services. 
                Registration fee: {formatPrice(companyTypePricing['business-name']?.total || companyTypePricing['business-name']?.basePrice)}
              </p>
            </div>
          )}

          <div className="pt-4">
            <Button 
              onClick={onNext}
              className="w-full"
              disabled={!registrationStatus.isRegistered && !registrationStatus.companyType}
            >
              Continue to Next Step
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RegistrationCheckForm;
