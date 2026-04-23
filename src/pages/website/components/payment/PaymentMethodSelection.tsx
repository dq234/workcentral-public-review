
import React from 'react';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CreditCard, Building } from 'lucide-react';

interface PaymentMethodSelectionProps {
  paymentMethod: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
}

const PaymentMethodSelection: React.FC<PaymentMethodSelectionProps> = ({ 
  paymentMethod, 
  onValueChange,
  disabled = false
}) => {
  return (
    <RadioGroup 
      value={paymentMethod} 
      onValueChange={onValueChange}
      className="grid grid-cols-1 md:grid-cols-2 gap-4"
    >
      <div>
        <RadioGroupItem 
          value="card" 
          id="card" 
          className="peer sr-only" 
          disabled={disabled}
        />
        <Label 
          htmlFor="card" 
          className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
        >
          <CreditCard className="mb-3 h-6 w-6" />
          <div className="space-y-1 text-center">
            <p className="text-sm font-medium leading-none">Card Payment</p>
            <p className="text-sm text-muted-foreground">
              Pay securely with your credit/debit card
            </p>
          </div>
        </Label>
      </div>
      
      <div>
        <RadioGroupItem 
          value="bank_transfer" 
          id="bank_transfer" 
          className="peer sr-only" 
          disabled={disabled}
        />
        <Label 
          htmlFor="bank_transfer" 
          className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
        >
          <Building className="mb-3 h-6 w-6" />
          <div className="space-y-1 text-center">
            <p className="text-sm font-medium leading-none">Bank Transfer</p>
            <p className="text-sm text-muted-foreground">
              Pay directly from your bank account
            </p>
          </div>
        </Label>
      </div>
    </RadioGroup>
  );
};

export default PaymentMethodSelection;
