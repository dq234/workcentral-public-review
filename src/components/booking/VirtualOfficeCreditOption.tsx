import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, CreditCard } from 'lucide-react';
import { useVirtualOfficeCredits } from '@/hooks/useVirtualOfficeCredits';
import { useVirtualOffice } from '@/hooks/useVirtualOffice';
import { Skeleton } from '@/components/ui/skeleton';

interface VirtualOfficeCreditOptionProps {
  hoursNeeded: number;
  onSelectPaymentMethod: (method: 'credit' | 'payment') => void;
  selectedMethod?: 'credit' | 'payment';
}

export const VirtualOfficeCreditOption: React.FC<VirtualOfficeCreditOptionProps> = ({
  hoursNeeded,
  onSelectPaymentMethod,
  selectedMethod
}) => {
  const { virtualOffice, loading: voLoading } = useVirtualOffice();
  const { checkCredits, loading: creditsLoading } = useVirtualOfficeCredits();
  const [creditData, setCreditData] = useState<any>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAvailableCredits = async () => {
      if (!virtualOffice?.id) return;
      
      setChecking(true);
      const result = await checkCredits(virtualOffice.id, hoursNeeded);
      setCreditData(result);
      setChecking(false);
    };

    if (virtualOffice?.id && hoursNeeded > 0) {
      checkAvailableCredits();
    }
  }, [virtualOffice?.id, hoursNeeded, checkCredits]);

  if (voLoading || checking) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!virtualOffice) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-muted-foreground">
            <CreditCard className="h-8 w-8 mx-auto mb-2" />
            <p>Virtual Office service not found</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const canUseCredits = creditData?.canBookWithCredits || false;
  const availableCredits = creditData?.creditCheck?.available_credits || 0;

  return (
    <div className="space-y-4">
      {/* Credit Payment Option */}
      <Card 
        className={`cursor-pointer transition-all ${
          selectedMethod === 'credit' 
            ? 'ring-2 ring-primary border-primary' 
            : canUseCredits 
              ? 'hover:border-primary/50' 
              : 'opacity-60'
        }`}
        onClick={() => canUseCredits && onSelectPaymentMethod('credit')}
      >
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Use Virtual Office Credits
            </CardTitle>
            {selectedMethod === 'credit' && (
              <CheckCircle className="h-5 w-5 text-primary" />
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Available Credits:</span>
              <Badge variant={availableCredits >= hoursNeeded ? "secondary" : "destructive"}>
                {availableCredits} hours
              </Badge>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Required:</span>
              <Badge variant="outline">
                {hoursNeeded} hours
              </Badge>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Plan Type:</span>
              <Badge variant="outline" className="capitalize">
                {creditData?.planType || 'Unknown'}
              </Badge>
            </div>

            {canUseCredits ? (
              <div className="text-sm text-green-600 bg-green-50 p-2 rounded">
                ✓ You have sufficient credits for this booking
              </div>
            ) : (
              <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
                ✗ Insufficient credits. You need {hoursNeeded - availableCredits} more hours.
              </div>
            )}

            {!canUseCredits && (
              <Button 
                variant="outline" 
                size="sm" 
                disabled
                className="w-full"
              >
                Insufficient Credits
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Regular Payment Option */}
      <Card 
        className={`cursor-pointer transition-all ${
          selectedMethod === 'payment' 
            ? 'ring-2 ring-primary border-primary' 
            : 'hover:border-primary/50'
        }`}
        onClick={() => onSelectPaymentMethod('payment')}
      >
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Pay with Card
            </CardTitle>
            {selectedMethod === 'payment' && (
              <CheckCircle className="h-5 w-5 text-primary" />
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">
            Process payment using credit card or other payment methods
          </div>
        </CardContent>
      </Card>

      {creditsLoading && (
        <div className="text-center text-sm text-muted-foreground">
          Checking available credits...
        </div>
      )}
    </div>
  );
};