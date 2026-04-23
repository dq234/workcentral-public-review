import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { MapPin, ArrowRight, Building2 } from 'lucide-react';
import { getAvailableLocations } from '@/data/locations';
import { motion } from 'framer-motion';

interface LocationSelectorStepProps {
  onLocationSelect: (locationId: string) => void;
}

export const LocationSelectorStep: React.FC<LocationSelectorStepProps> = ({
  onLocationSelect
}) => {
  const availableLocations = getAvailableLocations();

  return (
    <div className="space-y-6">
      <div className="text-center space-y-3">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 mb-4"
        >
          <MapPin className="w-8 h-8 text-white" />
        </motion.div>
        
        <h2 className="heading-3 text-foreground">Select Your Location</h2>
        <p className="body-large text-muted-foreground max-w-lg mx-auto">
          Which WorkCentral hub did you visit?
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 max-w-2xl mx-auto">
        {availableLocations.map((location, index) => (
          <motion.div
            key={location.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card
              className="p-4 hover:shadow-lg transition-all cursor-pointer border-2 hover:border-primary group"
              onClick={() => onLocationSelect(location.id)}
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                  <Building2 className="w-6 h-6 text-primary" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground mb-1">
                    {location.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {location.city}
                  </p>
                  <div className="flex items-start gap-2 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <span className="line-clamp-2">{location.address}</span>
                  </div>
                </div>

                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0" />
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="text-center">
        <p className="text-xs text-muted-foreground">
          Don't see your location? Contact us for support.
        </p>
      </div>
    </div>
  );
};
