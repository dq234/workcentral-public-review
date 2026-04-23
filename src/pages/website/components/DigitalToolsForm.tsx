
import React from 'react';
import { DigitalToolsData } from '../types/business-setup';
import { useCurrency } from '@/hooks/useCurrency';
import ToolsList from './digital-tools/ToolsList';
import ToolsBenefits from './digital-tools/ToolsBenefits';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";

interface DigitalToolsFormProps {
  tools: DigitalToolsData;
  onToolsChange: (tools: Partial<DigitalToolsData>) => void;
}

const DigitalToolsForm: React.FC<DigitalToolsFormProps> = ({ tools, onToolsChange }) => {
  const { formatPrice } = useCurrency();
  
  const handleToolToggle = (toolId: string, checked: boolean) => {
    onToolsChange({
      ...tools,
      [toolId]: checked
    });
  };
  
  return (
    <div className="space-y-6 animate-fade-in">
      <Alert className="mb-4 bg-blue-50 border-blue-200">
        <Info className="h-4 w-4 text-blue-500" />
        <AlertDescription className="text-blue-800">
          This step is optional. You can select digital tools to help you manage your business or skip if you prefer.
        </AlertDescription>
      </Alert>
      
      <p className="text-muted-foreground mb-4">
        Select digital tools to help you manage and grow your business.
      </p>
      
      <ToolsList 
        tools={tools}
        onToolToggle={handleToolToggle}
        formatPrice={formatPrice}
      />
      
      <ToolsBenefits />
    </div>
  );
};

export default DigitalToolsForm;
