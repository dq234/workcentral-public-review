
import React from 'react';

type BillingCycle = 'monthly' | 'quarterly' | 'yearly';

interface BillingCycleSelectorProps {
  billingCycle: BillingCycle;
  setBillingCycle: (cycle: BillingCycle) => void;
}

const BillingCycleSelector: React.FC<BillingCycleSelectorProps> = ({
  billingCycle,
  setBillingCycle
}) => {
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

  return (
    <div className="flex flex-col sm:flex-row justify-center items-center gap-4 p-4 bg-muted rounded-lg">
      <h3 className="text-lg font-medium">Billing Cycle:</h3>
      <div className="flex items-center space-x-6">
        <div className={`flex items-center space-x-2 ${billingCycle === 'monthly' ? 'text-primary' : 'text-muted-foreground'}`}>
          <button
            className="text-sm font-medium focus:outline-none"
            onClick={() => setBillingCycle('monthly')}
          >
            Monthly
          </button>
        </div>
        <div className={`flex items-center space-x-2 ${billingCycle === 'quarterly' ? 'text-primary' : 'text-muted-foreground'}`}>
          <button
            className="text-sm font-medium focus:outline-none"
            onClick={() => setBillingCycle('quarterly')}
          >
            Quarterly
          </button>
        </div>
        <div className={`flex items-center space-x-2 ${billingCycle === 'yearly' ? 'text-primary' : 'text-muted-foreground'}`}>
          <button
            className="text-sm font-medium focus:outline-none"
            onClick={() => setBillingCycle('yearly')}
          >
            Yearly
          </button>
        </div>
      </div>
      {billingCycle !== 'monthly' && (
        <span className="text-sm font-medium text-primary">{getSavingsText()}</span>
      )}
    </div>
  );
};

export default BillingCycleSelector;
