
import React from 'react';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/services/workspace/utils';

interface OfficePricingProps {
  priceDaily?: number;
  priceMonthly: number;
  priceQuarterly: number;
  priceYearly: number;
  status: string;
  onLeaseClick: () => void;
}

const OfficePricing = ({ 
  priceDaily, 
  priceMonthly, 
  priceQuarterly, 
  priceYearly,
  status,
  onLeaseClick
}: OfficePricingProps) => {
  return (
    <div className="p-5 pt-0">
      <div className="mb-4">
        <h4 className="font-semibold text-sm border-b pb-1 mb-2 text-gray-700">Pricing Options</h4>
        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-sm">
          {priceDaily && (
            <>
              <span className="text-gray-600">Daily:</span>
              <span className="font-medium">₦{formatCurrency(priceDaily)}</span>
            </>
          )}
          <span className="text-gray-600">Monthly:</span>
          <span className="font-medium">₦{formatCurrency(priceMonthly)}</span>
          
          <span className="text-gray-600">Quarterly:</span>
          <span className="font-medium">₦{formatCurrency(priceQuarterly)}</span>
          
          <span className="text-gray-600">Yearly:</span>
          <span className="font-medium">₦{formatCurrency(priceYearly)}</span>
        </div>
      </div>
      
      <Button 
        variant="default" 
        className="w-full"
        onClick={onLeaseClick}
        disabled={status !== 'available'}
      >
        {status === 'available' ? 'Lease This Office' : 'Currently Unavailable'}
      </Button>
    </div>
  );
};

export default OfficePricing;
