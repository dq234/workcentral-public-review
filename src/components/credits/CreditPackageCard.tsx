import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Gift, CheckCircle } from 'lucide-react';
import { CreditPackage } from '@/hooks/useMeetingRoomCredits';

interface CreditPackageCardProps {
  package_: CreditPackage;
  onPurchase: (packageId: string) => void;
  isPurchasing?: boolean;
  isPopular?: boolean;
}

export const CreditPackageCard: React.FC<CreditPackageCardProps> = ({
  package_,
  onPurchase,
  isPurchasing,
  isPopular,
}) => {
  const totalHours = package_.credit_hours + package_.bonus_hours;
  const pricePerHour = package_.price_ngn / totalHours;
  const savings = package_.bonus_hours > 0 
    ? ((package_.bonus_hours / totalHours) * 100).toFixed(0) 
    : null;

  return (
    <Card className={`relative flex flex-col ${isPopular ? 'border-primary ring-2 ring-primary/20' : ''}`}>
      {isPopular && (
        <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground">
          Most Popular
        </Badge>
      )}
      
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-xl">{package_.name}</CardTitle>
        <CardDescription>{package_.description}</CardDescription>
      </CardHeader>
      
      <CardContent className="flex-1 space-y-4">
        <div className="text-center">
          <span className="text-4xl font-bold text-foreground">
            ₦{package_.price_ngn.toLocaleString()}
          </span>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-primary" />
            <span>{package_.credit_hours} hours of meeting room time</span>
          </div>
          
          {package_.bonus_hours > 0 && (
            <div className="flex items-center gap-2 text-sm text-green-600">
              <Gift className="h-4 w-4" />
              <span>+{package_.bonus_hours} bonus hours FREE</span>
            </div>
          )}
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle className="h-4 w-4" />
            <span>Valid for {package_.validity_days} days</span>
          </div>
        </div>
        
        <div className="pt-2 border-t">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Total Hours:</span>
            <span className="font-semibold">{totalHours} hrs</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Per Hour:</span>
            <span className="font-semibold">₦{Math.round(pricePerHour).toLocaleString()}</span>
          </div>
          {savings && (
            <div className="flex justify-between text-sm text-green-600">
              <span>You Save:</span>
              <span className="font-semibold">{savings}%</span>
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter>
        <Button 
          className="w-full" 
          onClick={() => onPurchase(package_.id)}
          disabled={isPurchasing}
          variant={isPopular ? 'default' : 'outline'}
        >
          {isPurchasing ? 'Processing...' : 'Purchase Package'}
        </Button>
      </CardFooter>
    </Card>
  );
};
