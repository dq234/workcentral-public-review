
import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BusinessDetailsStepProps {
  businessName: string;
  onBusinessNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const BusinessDetailsStep: React.FC<BusinessDetailsStepProps> = ({ 
  businessName, 
  onBusinessNameChange 
}) => {
  return (
    <div className="space-y-4">
      <div className="grid gap-2">
        <Label htmlFor="businessName">Business Name</Label>
        <Input
          id="businessName"
          placeholder="Enter your business name"
          type="text"
          value={businessName}
          onChange={onBusinessNameChange}
        />
      </div>
    </div>
  );
};

export default BusinessDetailsStep;
