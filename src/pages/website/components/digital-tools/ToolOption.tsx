
import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';

interface ToolOptionProps {
  id: string;
  name: string;
  description: string;
  price: number;
  isChecked: boolean;
  onToggle: (toolId: string, checked: boolean) => void;
  formatPrice: (amount: number) => string;
}

const ToolOption: React.FC<ToolOptionProps> = ({
  id,
  name,
  description,
  price,
  isChecked,
  onToggle,
  formatPrice
}) => {
  return (
    <div className="p-5 border rounded-lg hover:border-brand-yellow transition-colors">
      <div className="flex items-start gap-3">
        <Checkbox 
          id={`tool-${id}`} 
          checked={isChecked} 
          onCheckedChange={(checked) => onToggle(id, checked as boolean)} 
          className="mt-1"
        />
        <div className="flex-1">
          <label 
            htmlFor={`tool-${id}`} 
            className="flex justify-between font-medium cursor-pointer"
          >
            <span>{name}</span>
            <span>{formatPrice(price)}/mo</span>
          </label>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </div>
      </div>
    </div>
  );
};

export default ToolOption;
