
import React from 'react';
import { Button } from '@/components/ui/button';
import PaymentService from '@/components/services/payments/PaymentService';
import { VirtualOfficePlan } from '../types';

interface PaymentTabProps {
  selectedPlan: VirtualOfficePlan | null;
  billingCycle: 'monthly' | 'quarterly' | 'yearly';
  onBack: () => void;
  onSuccess: (reference: string) => void;
}

const PaymentTab: React.FC<PaymentTabProps> = ({
  selectedPlan,
  billingCycle,
  onBack,
  onSuccess
}) => {
  // Get price based on billing cycle
  const getPlanPrice = (plan: VirtualOfficePlan) => {
    switch (billingCycle) {
      case 'quarterly':
        return plan.quarterlyPrice;
      case 'yearly':
        return plan.yearlyPrice;
      default:
        return plan.monthlyPrice;
    }
  };

  // Get the savings text for the selected billing cycle
  const getSavingsText = () => {
    switch (billingCycle) {
      case 'quarterly':
        return 'Save 10% with quarterly billing';
      case 'yearly':
        return 'Save 20% with annual billing';
      default:
        return '';
    }
  };

  if (!selectedPlan) return null;

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">Subscribe to {selectedPlan.name} Plan</h2>
      <div className="mb-6 p-4 border rounded-md">
        <div className="flex justify-between items-center mb-2">
          <span className="font-medium">Plan:</span>
          <span>{selectedPlan.name}</span>
        </div>
        <div className="flex justify-between items-center mb-2">
          <span className="font-medium">Billing Cycle:</span>
          <span className="capitalize">{billingCycle}</span>
        </div>
        <div className="flex justify-between items-center mb-2">
          <span className="font-medium">Price:</span>
          <span>₦{getPlanPrice(selectedPlan).toLocaleString()}</span>
        </div>
        {billingCycle !== 'monthly' && (
          <div className="mt-2 text-sm text-green-600 font-medium text-right">
            {getSavingsText()}
          </div>
        )}
      </div>
      <PaymentService
        serviceName={`Virtual Office - ${selectedPlan.name} Plan (${billingCycle})`}
        serviceDescription={selectedPlan.description}
        amount={getPlanPrice(selectedPlan)}
        currency="NGN"
        defaultBillingCycle={billingCycle}
        onSuccess={onSuccess}
      />
      <div className="mt-4 text-center">
        <Button variant="ghost" onClick={onBack}>
          Back to Plans
        </Button>
      </div>
    </div>
  );
};

export default PaymentTab;
