/**
 * Step 3: Coworking Packages/Add-ons Selection (Optional)
 * Refreshments, premium area, extended hours add-ons
 * With location-specific pricing
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Coffee, 
  Sparkles, 
  Clock, 
  Users,
  Check,
  Plus
} from 'lucide-react';
import { formatNaira } from '@/hooks/coworking/useCoworkingPricing';
import type { CoworkingPackage } from '@/types/coworking';

interface CoworkingPackagesStepProps {
  packages: CoworkingPackage[];
  selectedPackageIds: string[];
  locationId: string;
  passTypeCode: string;
  onPackageToggle: (packageId: string) => void;
}

const packageIcons: Record<string, React.ReactNode> = {
  refreshment: <Coffee className="h-5 w-5" />,
  premium_area: <Sparkles className="h-5 w-5" />,
  extended_hours: <Clock className="h-5 w-5" />,
  guest_pass: <Users className="h-5 w-5" />,
};


const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0 }
};

export const CoworkingPackagesStep: React.FC<CoworkingPackagesStepProps> = ({
  packages,
  selectedPackageIds,
  locationId,
  passTypeCode,
  onPackageToggle
}) => {
  // Filter packages applicable to current location and pass type
  const applicablePackages = packages.filter(pkg => {
    const locationMatch = pkg.applicable_location_ids.length === 0 || 
                          pkg.applicable_location_ids.includes(locationId);
    const passTypeMatch = pkg.applicable_pass_types.length === 0 || 
                          pkg.applicable_pass_types.includes(passTypeCode);
    return pkg.is_active && locationMatch && passTypeMatch;
  });

  // Use price_delta directly from DB (single source of truth)
  const getResolvedPrice = (pkg: CoworkingPackage): number => pkg.price_delta;

  const getPackageDescription = (pkg: CoworkingPackage): string => {
    return pkg.description || '';
  };

  if (applicablePackages.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">
          No add-ons available for this selection.
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          You can proceed to the next step.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold mb-1">
          Add-ons
          <span className="text-muted-foreground font-normal text-base ml-2">(Optional)</span>
        </h3>
        <p className="text-sm text-muted-foreground">
          Enhance your experience
        </p>
      </div>

      <motion.div 
        className="space-y-3 max-w-md mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {applicablePackages.map(pkg => {
          const isSelected = selectedPackageIds.includes(pkg.id);
          const icon = packageIcons[pkg.code] || <Plus className="h-5 w-5" />;
          const resolvedPrice = getResolvedPrice(pkg);
          const description = getPackageDescription(pkg);
          
          return (
            <motion.div key={pkg.id} variants={itemVariants}>
              <Card 
                className={`cursor-pointer transition-all ${
                  isSelected 
                    ? 'ring-2 ring-primary border-primary bg-primary/5' 
                    : 'hover:border-primary/50'
                }`}
                onClick={() => onPackageToggle(pkg.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className={`p-2.5 rounded-lg transition-colors ${
                      isSelected 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-primary/10 text-primary'
                    }`}>
                      {icon}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{pkg.name}</h4>
                        {resolvedPrice > 0 ? (
                          <Badge variant="secondary" className="text-xs text-primary">
                            +{formatNaira(resolvedPrice)}
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs text-green-600">
                            Free
                          </Badge>
                        )}
                      </div>
                      {description && (
                        <p className="text-sm text-muted-foreground">
                          {description}
                        </p>
                      )}
                    </div>
                    
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                      isSelected 
                        ? 'bg-primary border-primary' 
                        : 'border-muted-foreground/30'
                    }`}>
                      {isSelected && <Check className="h-4 w-4 text-primary-foreground" />}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      <p className="text-xs text-center text-muted-foreground mt-4">
        Skip this step if you don't need any add-ons
      </p>
    </div>
  );
};

export default CoworkingPackagesStep;
