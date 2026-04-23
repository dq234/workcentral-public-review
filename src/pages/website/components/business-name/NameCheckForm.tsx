
import React from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Search } from "lucide-react";

interface NameCheckFormProps {
  businessName: string;
  isChecking: boolean;
  onCheckName: () => void;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isDisabled?: boolean;
}

const NameCheckForm: React.FC<NameCheckFormProps> = ({ 
  businessName, 
  isChecking, 
  onCheckName,
  onInputChange,
  isDisabled = false
}) => {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <Input 
        value={businessName}
        onChange={onInputChange}
        name="businessName"
        placeholder="Enter your business name"
        className="flex-1 premium-input"
        disabled={isChecking || isDisabled}
      />
      <Button 
        onClick={onCheckName} 
        disabled={isChecking || !businessName.trim() || isDisabled}
        className="premium-button"
      >
        {isChecking ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Checking...
          </>
        ) : (
          <>
            <Search className="mr-2 h-4 w-4" />
            Check Availability
          </>
        )}
      </Button>
    </div>
  );
};

export default NameCheckForm;
