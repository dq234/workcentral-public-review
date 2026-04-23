
import React from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { countryBusinessStructures } from '../constants/setup/business-structures';
import { industries } from '../constants/setup/industries';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useCurrency } from '@/hooks/useCurrency';
import { businessTypePricing } from '../constants/setup/business-setup-pricing';

interface BusinessTypeFormProps {
  formData: any;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onSubmit: () => void;
}

const BusinessTypeForm: React.FC<BusinessTypeFormProps> = ({ formData, onChange, onSubmit }) => {
  const { formatPrice } = useCurrency();
  
  // Use Nigerian business structures for this form
  const businessStructures = countryBusinessStructures["NG"];
  
  const handleStructureChange = (value: string) => {
    const e = {
      target: {
        name: 'structure',
        value
      }
    } as React.ChangeEvent<HTMLSelectElement>;
    onChange(e);
  };

  const handleIndustryChange = (value: string) => {
    const e = {
      target: {
        name: 'industry',
        value
      }
    } as React.ChangeEvent<HTMLSelectElement>;
    onChange(e);
  };

  const getBusinessTypeFee = (structureId: string) => {
    if (!structureId) return 0;
    const pricing = businessTypePricing[structureId];
    return pricing ? pricing.basePrice : 0;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Alert className="mb-4 bg-blue-50 border-blue-200">
        <AlertCircle className="h-4 w-4 text-blue-500" />
        <AlertDescription className="text-blue-800">
          This information helps us prepare the right business registration documents for you.
        </AlertDescription>
      </Alert>

      <div className="space-y-4">
        <div>
          <Label htmlFor="structure">Business Structure</Label>
          <Select
            value={formData?.structure || ""}
            onValueChange={handleStructureChange}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select business structure" />
            </SelectTrigger>
            <SelectContent>
              {businessStructures.map((structure) => (
                <SelectItem key={structure.id} value={structure.id}>
                  <div className="flex justify-between w-full">
                    <span>{structure.name}</span>
                    {getBusinessTypeFee(structure.id) > 0 && (
                      <span className="text-muted-foreground ml-4">
                        {formatPrice(getBusinessTypeFee(structure.id))}
                      </span>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {formData?.structure && (
            <p className="text-sm text-muted-foreground mt-1">
              Registration fee: {formatPrice(getBusinessTypeFee(formData.structure))}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="industry">Industry</Label>
          <Select
            value={formData?.industry || ""}
            onValueChange={handleIndustryChange}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select your industry" />
            </SelectTrigger>
            <SelectContent>
              {industries.map((industry) => (
                <SelectItem key={industry} value={industry}>
                  {industry}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="description">Business Description</Label>
          <Textarea
            id="description"
            name="description"
            placeholder="Briefly describe your business activities..."
            value={formData?.description || ""}
            onChange={onChange}
            rows={4}
          />
        </div>
      </div>
    </div>
  );
};

export default BusinessTypeForm;
