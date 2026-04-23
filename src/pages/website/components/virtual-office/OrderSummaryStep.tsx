
import React, { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useCurrency } from "@/hooks/useCurrency";
import { virtualOfficePlans } from "../../constants/setup/virtual-office";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import VirtualOfficeTerms from "./VirtualOfficeTerms";

interface OrderSummaryStepProps {
  selectedPlan: string;
  billingCycle: string;
  businessName: string;
  isTermsChecked: boolean;
  onTermsCheck: (checked: boolean) => void;
}

const OrderSummaryStep: React.FC<OrderSummaryStepProps> = ({
  selectedPlan,
  billingCycle,
  businessName,
  isTermsChecked,
  onTermsCheck,
}) => {
  const { formatPrice, isLoading, currencySymbol } = useCurrency();
  const [termsDialogOpen, setTermsDialogOpen] = useState(false);

  // Get the selected plan details
  const planDetails = virtualOfficePlans.find(plan => plan.id === selectedPlan);
  
  // Calculate price based on billing cycle
  const getPlanPrice = () => {
    if (!planDetails) return isLoading ? `${currencySymbol}...` : formatPrice(0);
    
    const price = billingCycle === 'monthly' 
      ? planDetails.monthlyPrice 
      : planDetails.yearlyPrice;
      
    return isLoading ? `${currencySymbol}...` : formatPrice(price);
  };

  return (
    <div className="space-y-4">
      <div className="bg-gray-50 p-4 rounded-lg mb-4">
        <h3 className="font-medium text-lg mb-2">Order Summary</h3>
        <div className="flex justify-between py-2 border-b">
          <span>Plan:</span>
          <span className="font-medium">
            {planDetails ? planDetails.name : 'Unknown'} Plan
          </span>
        </div>
        <div className="flex justify-between py-2 border-b">
          <span>Billing Cycle:</span>
          <span className="font-medium">{billingCycle.charAt(0).toUpperCase() + billingCycle.slice(1)}</span>
        </div>
        <div className="flex justify-between py-2 border-b">
          <span>Price:</span>
          <span className="font-medium">{getPlanPrice()}<span className="text-sm text-muted-foreground">/{billingCycle === 'monthly' ? 'month' : 'year'}</span></span>
        </div>
        <div className="flex justify-between py-2">
          <span>Business Name:</span>
          <span className="font-medium">{businessName}</span>
        </div>
      </div>
      
      <div className="grid gap-2">
        <Label htmlFor="terms" className="flex items-center space-x-2">
          <Checkbox
            id="terms"
            checked={isTermsChecked}
            onCheckedChange={onTermsCheck}
          />
          <span>
            I agree to the{" "}
            <Dialog open={termsDialogOpen} onOpenChange={setTermsDialogOpen}>
              <DialogTrigger asChild>
                <button className="text-blue-500 hover:underline" type="button">
                  terms and conditions
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>WorkCentral, Inc. Virtual Office Terms and Conditions</DialogTitle>
                </DialogHeader>
                <VirtualOfficeTerms />
              </DialogContent>
            </Dialog>
          </span>
        </Label>
      </div>
    </div>
  );
};

export default OrderSummaryStep;
