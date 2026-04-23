import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Check, Users, Home, Ruler, Image as ImageIcon } from 'lucide-react';
import { OfficeSuite } from '@/hooks/useOfficeSuites';
import { OfficeSuiteImageGallery } from './OfficeSuiteImageGallery';

interface PricingOption {
  period: 'monthly' | 'quarterly' | 'yearly';
  price: number;
  label: string;
  popular?: boolean;
  discount?: string;
}

interface OfficeSuitePricingCardProps {
  suite: OfficeSuite;
  onSelect: (suiteId: string, billingPeriod: string, amount: number) => void;
  upgrading: boolean;
}

export const OfficeSuitePricingCard: React.FC<OfficeSuitePricingCardProps> = ({
  suite,
  onSelect,
  upgrading
}) => {
  const [showGallery, setShowGallery] = useState(false);
  
  const pricingOptions: PricingOption[] = [
    {
      period: 'monthly',
      price: suite.price_monthly,
      label: 'Monthly',
    },
    ...(suite.price_quarterly ? [{
      period: 'quarterly' as const,
      price: suite.price_quarterly,
      label: 'Quarterly',
      popular: true,
      discount: `Save ${Math.round(((suite.price_monthly * 3 - suite.price_quarterly) / (suite.price_monthly * 3)) * 100)}%`
    }] : []),
    ...(suite.price_yearly ? [{
      period: 'yearly' as const,
      price: suite.price_yearly,
      label: 'Yearly',
      discount: `Save ${Math.round(((suite.price_monthly * 12 - suite.price_yearly) / (suite.price_monthly * 12)) * 100)}%`
    }] : [])
  ];

  return (
    <>
      <Card className="relative hover:shadow-lg transition-all duration-200">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start mb-2">
            <CardTitle className="text-lg">{suite.suite_number}</CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowGallery(true)}
                className="p-1 h-auto"
              >
                <ImageIcon className="h-4 w-4" />
              </Button>
              <Badge variant="secondary" className="text-xs">
                {suite.status}
              </Badge>
            </div>
          </div>
        <p className="text-sm text-muted-foreground mb-3">{suite.description}</p>
        
        {/* Suite Details */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3 text-primary" />
            <span>{suite.capacity} people</span>
          </div>
          <div className="flex items-center gap-1">
            <Ruler className="h-3 w-3 text-primary" />
            <span>{suite.size_sqft} sqft</span>
          </div>
          <div className="flex items-center gap-1">
            <Home className="h-3 w-3 text-primary" />
            <span>{suite.location_name}</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Features */}
        <div className="space-y-1">
          <h6 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Features</h6>
          <div className="grid grid-cols-1 gap-1">
            {suite.features.slice(0, 3).map((feature, index) => (
              <div key={index} className="flex items-center gap-2 text-xs">
                <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
                <span>{feature}</span>
              </div>
            ))}
            {suite.features.length > 3 && (
              <p className="text-xs text-muted-foreground pl-5">
                +{suite.features.length - 3} more features
              </p>
            )}
          </div>
        </div>

        {/* Amenities */}
        <div className="space-y-1">
          <h6 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Amenities</h6>
          <div className="grid grid-cols-1 gap-1">
            {suite.amenities.slice(0, 3).map((amenity, index) => (
              <div key={index} className="flex items-center gap-2 text-xs">
                <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
                <span>{amenity}</span>
              </div>
            ))}
            {suite.amenities.length > 3 && (
              <p className="text-xs text-muted-foreground pl-5">
                +{suite.amenities.length - 3} more amenities
              </p>
            )}
          </div>
        </div>

        {/* Pricing Options */}
        <div className="space-y-2 pt-2 border-t">
          <h6 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Pricing Plans</h6>
          {pricingOptions.map((option) => (
            <div key={option.period} className="relative">
              {option.popular && (
                <div className="absolute -top-2 left-0 right-0 flex justify-center">
                  <Badge variant="default" className="text-xs px-2 py-0.5">
                    Most Popular
                  </Badge>
                </div>
              )}
              <Button 
                onClick={() => onSelect(suite.id, option.period, option.price)}
                variant={option.popular ? "default" : "outline"}
                className="w-full justify-between h-auto p-3 mt-1"
                disabled={upgrading}
              >
                <div className="flex flex-col items-start">
                  <span className="font-medium">{option.label}</span>
                  {option.discount && (
                    <span className="text-xs text-green-600">{option.discount}</span>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">₦{option.price.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">
                    /{option.period === 'monthly' ? 'month' : option.period === 'quarterly' ? 'quarter' : 'year'}
                  </div>
                </div>
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>

    {/* Image Gallery Dialog */}
    <Dialog open={showGallery} onOpenChange={setShowGallery}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5" />
            {suite.suite_number} - {suite.location_name}
          </DialogTitle>
        </DialogHeader>
        <div className="mt-4">
          <OfficeSuiteImageGallery
            officeSuiteId={suite.id}
            showTitle={false}
            maxImages={20}
          />
        </div>
      </DialogContent>
    </Dialog>
  </>
  );
};