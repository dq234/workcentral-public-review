
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Info, FileText, Clock, Shield } from 'lucide-react';
import { businessStructurePricing, additionalCACServices, getCACFee, getMarginAmount } from '@/pages/website/constants/setup/business-setup-pricing';
import { useCurrency } from '@/hooks/useCurrency';

interface CACPricingBreakdownProps {
  serviceType: string;
  showDetailed?: boolean;
  className?: string;
}

export const CACPricingBreakdown: React.FC<CACPricingBreakdownProps> = ({
  serviceType,
  showDetailed = false,
  className = ''
}) => {
  const { formatPrice } = useCurrency();
  const pricing = businessStructurePricing[serviceType] || additionalCACServices[serviceType];

  if (!pricing) {
    return null;
  }

  const cacFee = getCACFee(serviceType);
  const marginAmount = getMarginAmount(serviceType);
  const serviceCharge = pricing.basePrice;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center">
            <FileText className="w-5 h-5 mr-2" />
            Pricing Breakdown
          </span>
          <Badge variant="secondary">CAC Approved</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {showDetailed && (
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-start">
              <Info className="w-5 h-5 text-blue-600 mr-2 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">About CAC Fees</p>
                <p>
                  Our pricing includes the official Corporate Affairs Commission (CAC) fees 
                  plus our professional service charge for document preparation, filing, 
                  and follow-up services.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <div className="flex justify-between items-center pb-2 border-b">
            <span className="text-muted-foreground">CAC Government Fee:</span>
            <span className="font-medium">{formatPrice(cacFee)}</span>
          </div>
          
          <div className="flex justify-between items-center pb-2 border-b">
            <span className="text-muted-foreground">Professional Service Fee:</span>
            <span className="font-medium">{formatPrice(marginAmount)}</span>
          </div>
          
          {pricing.documentManagement && (
            <div className="flex justify-between items-center pb-2 border-b">
              <span className="text-muted-foreground">Document Management:</span>
              <span className="font-medium">{formatPrice(pricing.documentManagement)}</span>
            </div>
          )}
          
          <div className="flex justify-between items-center text-lg font-semibold">
            <span>Total Service Fee:</span>
            <span className="text-primary">{formatPrice(serviceCharge)}</span>
          </div>
        </div>

        {showDetailed && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-green-600" />
              <div>
                <p className="text-sm font-medium">Processing Time</p>
                <p className="text-xs text-muted-foreground">
                  {getProcessingTime(serviceType)}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Legal Protection</p>
                <p className="text-xs text-muted-foreground">
                  {getLegalProtection(serviceType)}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="text-xs text-muted-foreground mt-4">
          * Prices are based on current CAC fees (effective August 2024) and include VAT where applicable.
          Expedited processing available for additional fee.
        </div>
      </CardContent>
    </Card>
  );
};

const getProcessingTime = (serviceType: string): string => {
  const processingTimes: Record<string, string> = {
    'business-name': '1-3 business days',
    'limited-company': '7-14 business days',
    'public-company': '14-21 business days',
    'incorporated-trustees': '7-14 business days',
    'limited-partnership': '5-10 business days',
    'limited-liability-partnership': '5-10 business days'
  };
  return processingTimes[serviceType] || '5-10 business days';
};

const getLegalProtection = (serviceType: string): string => {
  const protectionLevels: Record<string, string> = {
    'business-name': 'Personal liability',
    'limited-company': 'Limited liability protection',
    'public-company': 'Limited liability protection',
    'incorporated-trustees': 'Trustee protection',
    'limited-partnership': 'Limited partner protection',
    'limited-liability-partnership': 'Partner liability protection'
  };
  return protectionLevels[serviceType] || 'Standard protection';
};
