/**
 * Step 2: Coworking Pass Type Selection
 * Hour/Day/Week/Month pass options with dynamic pricing
 */

import React from 'react';
import { motion } from 'framer-motion';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Clock, 
  Calendar, 
  CalendarDays, 
  Star,
  Zap,
  Check
} from 'lucide-react';
import { formatNaira } from '@/hooks/coworking/useCoworkingPricing';
import type { CoworkingPassType, CoworkingPricing } from '@/types/coworking';

interface CoworkingPassTypeStepProps {
  passTypes: CoworkingPassType[];
  locationPricing: CoworkingPricing[];
  selectedPassTypeCode: string;
  selectedTier: 'standard' | 'premium';
  onPassTypeSelect: (code: string) => void;
  onTierSelect: (tier: 'standard' | 'premium') => void;
  isLoading?: boolean;
}

const passTypeIcons: Record<string, React.ReactNode> = {
  hour: <Clock className="h-6 w-6" />,
  day: <Calendar className="h-6 w-6" />,
  week: <CalendarDays className="h-6 w-6" />,
  month: <Star className="h-6 w-6" />,
};

const passTypeLabels: Record<string, { subtitle: string; badge?: string }> = {
  hour: { subtitle: 'Perfect for quick tasks' },
  day: { subtitle: 'Full day access' },
  week: { subtitle: '7 days of access', badge: 'Save 15%' },
  month: { subtitle: 'Unlimited monthly access', badge: 'Best Value' },
};

export const CoworkingPassTypeStep: React.FC<CoworkingPassTypeStepProps> = ({
  passTypes,
  locationPricing,
  selectedPassTypeCode,
  selectedTier,
  onPassTypeSelect,
  onTierSelect,
  isLoading
}) => {
  // Get available tiers for selected pass type
  const availableTiers = React.useMemo(() => {
    if (!locationPricing) return [];
    return [...new Set(
      locationPricing
        .filter(p => (p as any).pass_type?.code === selectedPassTypeCode && p.is_available)
        .map(p => p.tier)
    )];
  }, [locationPricing, selectedPassTypeCode]);

  const getPriceForPassType = (code: string, tier: 'standard' | 'premium' = 'standard') => {
    const pricing = locationPricing?.find(
      p => (p as any).pass_type?.code === code && p.tier === tier && p.is_available
    );
    return pricing?.base_price;
  };

  const isPassTypeAvailable = (code: string) => {
    return locationPricing?.some(
      p => (p as any).pass_type?.code === code && p.is_available
    );
  };

  return (
    <div>
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold mb-1">Choose Your Pass</h3>
        <p className="text-sm text-muted-foreground">
          Select how long you need access
        </p>
      </div>

      <RadioGroup 
        value={selectedPassTypeCode} 
        onValueChange={onPassTypeSelect}
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
      >
        {passTypes?.map(passType => {
          const isAvailable = isPassTypeAvailable(passType.code);
          const price = getPriceForPassType(passType.code);
          const isSelected = selectedPassTypeCode === passType.code;
          const labels = passTypeLabels[passType.code] || { subtitle: '' };
          
          return (
            <div key={passType.id}>
              <RadioGroupItem
                value={passType.code}
                id={passType.code}
                className="peer sr-only"
                disabled={!isAvailable}
              />
              <Label
                htmlFor={passType.code}
                className={`flex flex-col items-center justify-center rounded-xl border-2 p-4 cursor-pointer transition-all h-full
                  ${!isAvailable ? 'opacity-50 cursor-not-allowed bg-muted/30' : ''}
                  ${isSelected ? 'border-primary bg-primary/5 shadow-sm' : 'hover:border-primary/50'}
                `}
              >
                <div className={`mb-2 p-2 rounded-full transition-colors ${
                  isSelected ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary'
                }`}>
                  {passTypeIcons[passType.code] || <Zap className="h-6 w-6" />}
                </div>
                
                <span className="font-semibold text-center">{passType.name}</span>
                
                {price && (
                  <span className={`text-sm font-medium mt-1 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`}>
                    {formatNaira(price)}
                  </span>
                )}
                
                <span className="text-xs text-muted-foreground text-center mt-1 hidden sm:block">
                  {labels.subtitle}
                </span>
                
                {labels.badge && (
                  <Badge 
                    variant={passType.code === 'month' ? 'default' : 'secondary'} 
                    className="mt-2 text-xs"
                  >
                    {labels.badge}
                  </Badge>
                )}
              </Label>
            </div>
          );
        })}
      </RadioGroup>

      {/* Tier Selection (if multiple tiers available) */}
      {availableTiers.length > 1 && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-6"
        >
          <h4 className="font-medium mb-3 text-center">Select Experience Level</h4>
          <RadioGroup 
            value={selectedTier} 
            onValueChange={(v) => onTierSelect(v as 'standard' | 'premium')}
            className="flex gap-3 justify-center"
          >
            {availableTiers.map(tier => {
              const tierPricing = locationPricing?.find(
                p => (p as any).pass_type?.code === selectedPassTypeCode && p.tier === tier
              );
              const isSelected = selectedTier === tier;
              
              return (
                <div key={tier} className="flex-1 max-w-xs">
                  <RadioGroupItem value={tier} id={`tier-${tier}`} className="peer sr-only" />
                  <Label
                    htmlFor={`tier-${tier}`}
                    className={`flex flex-col items-center rounded-xl border-2 p-4 cursor-pointer transition-all
                      ${isSelected ? 'border-primary bg-primary/5' : 'hover:border-primary/50'}
                    `}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold capitalize">{tier}</span>
                      {isSelected && (
                        <Check className="h-4 w-4 text-primary" />
                      )}
                    </div>
                    {tierPricing && (
                      <span className={`text-sm font-medium ${isSelected ? 'text-primary' : ''}`}>
                        {formatNaira(tierPricing.base_price)}
                      </span>
                    )}
                    {tier === 'premium' && (
                      <Badge variant="outline" className="mt-2 text-xs">
                        Premium Area + Perks
                      </Badge>
                    )}
                    {tierPricing?.includes_refreshments && (
                      <Badge variant="secondary" className="mt-1 text-xs">
                        ☕ Refreshments Included
                      </Badge>
                    )}
                  </Label>
                </div>
              );
            })}
          </RadioGroup>
        </motion.div>
      )}
    </div>
  );
};

export default CoworkingPassTypeStep;
