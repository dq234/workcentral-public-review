/**
 * Step 1: Coworking Location Selection
 * Mobile-first hub selector with city grouping
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  MapPin, 
  Coffee, 
  Check, 
  AlertCircle,
  Wifi,
  Clock
} from 'lucide-react';
import { formatNaira } from '@/hooks/coworking/useCoworkingPricing';
import type { CoworkingLocationWithPricing } from '@/types/coworking';

interface CoworkingLocationStepProps {
  locations: CoworkingLocationWithPricing[];
  locationsByCity: Record<string, CoworkingLocationWithPricing[]>;
  selectedLocationId: string;
  onLocationSelect: (locationId: string) => void;
  isLoading?: boolean;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 }
};

export const CoworkingLocationStep: React.FC<CoworkingLocationStepProps> = ({
  locations,
  locationsByCity,
  selectedLocationId,
  onLocationSelect,
  isLoading
}) => {
  const cities = Object.keys(locationsByCity);
  const defaultCity = cities[0] || 'Lagos';

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex gap-2 mb-4">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-20" />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold mb-1">Choose Your Hub</h3>
        <p className="text-sm text-muted-foreground">
          Select a coworking location near you
        </p>
      </div>

      <Tabs defaultValue={defaultCity} className="w-full">
        <TabsList className="w-full justify-start mb-4 overflow-x-auto flex-nowrap">
          {cities.map(city => (
            <TabsTrigger 
              key={city} 
              value={city} 
              className="flex items-center gap-1.5 whitespace-nowrap"
            >
              <MapPin className="h-3 w-3" />
              {city}
              <Badge variant="secondary" className="ml-1 text-xs px-1.5">
                {locationsByCity[city]?.length || 0}
              </Badge>
            </TabsTrigger>
          ))}
        </TabsList>
        
        {cities.map(city => (
          <TabsContent key={city} value={city}>
            <motion.div 
              className="grid sm:grid-cols-2 gap-3"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {locationsByCity[city]?.map(location => {
                const isSelected = selectedLocationId === location.id;
                const isAvailable = location.isAvailable;
                
                return (
                  <motion.div key={location.id} variants={itemVariants}>
                    <Card 
                      className={`cursor-pointer transition-all duration-200 ${
                        isSelected 
                          ? 'ring-2 ring-primary border-primary bg-primary/5' 
                          : isAvailable 
                            ? 'hover:border-primary/50 hover:shadow-sm' 
                            : 'opacity-60 cursor-not-allowed bg-muted/30'
                      }`}
                      onClick={() => isAvailable && onLocationSelect(location.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold truncate">{location.name}</h4>
                              {isSelected && (
                                <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                                  <Check className="h-3 w-3 text-primary-foreground" />
                                </div>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground truncate mb-3">
                              {location.address}
                            </p>
                          </div>
                        </div>
                        
                        {isAvailable ? (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="secondary" className="text-xs font-medium">
                              From {formatNaira(location.lowestPrice || 0)}
                            </Badge>
                            
                            {location.pricing.some(p => p.includes_refreshments) && (
                              <Badge variant="outline" className="text-xs">
                                <Coffee className="h-2.5 w-2.5 mr-0.5" />
                                Drinks
                              </Badge>
                            )}
                            
                            {location.amenities?.includes('wifi') && (
                              <Badge variant="outline" className="text-xs">
                                <Wifi className="h-2.5 w-2.5" />
                              </Badge>
                            )}
                          </div>
                        ) : location.status === 'coming-soon' ? (
                          <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/30">
                            Expanding
                          </Badge>
                        ) : (
                          <Badge variant="destructive" className="text-xs">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Currently Unavailable
                          </Badge>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default CoworkingLocationStep;
