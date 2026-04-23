import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useWorkspaceLocations } from '@/hooks/useWorkspaceLocations';
import { WorkspaceLocation, WorkspaceService } from '@/types/location';
import { EnhancedServiceCard } from './EnhancedServiceCard';
import { MapPin, ArrowRight, Building2, Plus, Wifi, Coffee, UtensilsCrossed, Users, Minus } from 'lucide-react';
import { motion } from 'framer-motion';

interface LocationFirstBookingWizardProps {
  onBookingSelect: (locationId: string, serviceId: string, addons?: BookingAddon[], attendees?: number) => void;
}

export interface BookingAddon {
  id: string;
  name: string;
  description: string;
  pricePerPerson: number;
  icon: React.ReactNode;
  selected: boolean;
}

type WizardStep = 'location' | 'service' | 'addons';

const DEFAULT_ADDONS: Omit<BookingAddon, 'selected'>[] = [
  {
    id: 'internet',
    name: 'High-Speed Internet',
    description: 'Premium fiber internet access',
    pricePerPerson: 1000,
    icon: <Wifi className="h-5 w-5" />
  },
  {
    id: 'food',
    name: 'Lunch Package',
    description: 'Rice, Plantain, Beef and Chicken',
    pricePerPerson: 15000,
    icon: <UtensilsCrossed className="h-5 w-5" />
  },
  {
    id: 'breakfast',
    name: 'Breakfast & Tea',
    description: 'Continental breakfast with tea/coffee',
    pricePerPerson: 10000,
    icon: <Coffee className="h-5 w-5" />
  }
];

export const LocationFirstBookingWizard: React.FC<LocationFirstBookingWizardProps> = ({
  onBookingSelect
}) => {
  const { locations, services } = useWorkspaceLocations();
  const [currentStep, setCurrentStep] = useState<WizardStep>('location');
  const [selectedLocation, setSelectedLocation] = useState<WorkspaceLocation | null>(null);
  const [selectedService, setSelectedService] = useState<WorkspaceService | null>(null);
  const [addons, setAddons] = useState<BookingAddon[]>(
    DEFAULT_ADDONS.map(addon => ({ ...addon, selected: false }))
  );
  const [attendees, setAttendees] = useState<number>(1);

  const handleLocationSelect = (location: WorkspaceLocation) => {
    setSelectedLocation(location);
    setCurrentStep('service');
  };

  const handleServiceSelect = (service: WorkspaceService) => {
    setSelectedService(service);
    setCurrentStep('addons');
  };

  const handleAddonToggle = (addonId: string) => {
    setAddons(prev => 
      prev.map(addon => 
        addon.id === addonId ? { ...addon, selected: !addon.selected } : addon
      )
    );
  };

  const handleProceedToBooking = () => {
    if (selectedLocation && selectedService) {
      const selectedAddons = addons.filter(a => a.selected);
      onBookingSelect(selectedLocation.id, selectedService.id, selectedAddons, attendees);
    }
  };

  const handleAttendeesChange = (value: number) => {
    const maxCapacity = selectedService?.capacity || 100;
    const newValue = Math.max(1, Math.min(value, maxCapacity));
    setAttendees(newValue);
  };

  const resetToLocation = () => {
    setCurrentStep('location');
    setSelectedLocation(null);
    setSelectedService(null);
    setAddons(DEFAULT_ADDONS.map(addon => ({ ...addon, selected: false })));
  };

  const backToService = () => {
    setCurrentStep('service');
    setSelectedService(null);
  };

  // Step 1: Location Selection
  if (currentStep === 'location') {
    return (
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <h1 className="text-3xl font-bold mb-2">Choose Your Location</h1>
          <p className="text-muted-foreground">
            Select a location to see available services
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
          {locations.map((location, index) => (
            <motion.div
              key={location.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card 
                className="cursor-pointer hover:shadow-xl transition-all hover:scale-105 border-2 hover:border-primary/50"
                onClick={() => handleLocationSelect(location)}
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    {location.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{location.address}</p>
                  <div className="flex items-center gap-2 text-sm text-primary">
                    <span className="font-medium">{services.length} services available</span>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Step 2: Service Selection
  if (currentStep === 'service' && selectedLocation) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Button 
          variant="outline" 
          onClick={resetToLocation}
          className="mb-6"
        >
          ← Back to Locations
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="secondary" className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {selectedLocation.name}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold mb-2">Select a Service</h1>
          <p className="text-muted-foreground">
            Choose the type of workspace or service you need
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
          {services.map((service, index) => (
            <EnhancedServiceCard
              key={service.id}
              service={service}
              onSelect={handleServiceSelect}
              index={index}
            />
          ))}
        </div>
      </div>
    );
  }

  // Step 3: Add-ons Selection (Optional)
  if (currentStep === 'addons' && selectedLocation && selectedService) {
    const selectedAddons = addons.filter(a => a.selected);
    const maxCapacity = selectedService.capacity || 100;
    const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.pricePerPerson, 0) * attendees;
    
    return (
      <div className="container mx-auto px-4 py-8">
        <Button 
          variant="outline" 
          onClick={backToService}
          className="mb-6"
        >
          ← Back to Services
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <Badge variant="secondary" className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {selectedLocation.name}
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
              <Building2 className="h-3 w-3" />
              {selectedService.name}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold mb-2">Number of Attendees & Add-ons</h1>
          <p className="text-muted-foreground">
            Specify how many people and select optional services.
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          {/* Number of Attendees */}
          <Card className="mb-6 border-2 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-primary text-primary-foreground">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <Label htmlFor="attendees" className="text-lg font-semibold">Number of Attendees</Label>
                    <p className="text-sm text-muted-foreground">
                      {selectedService.name} can accommodate up to {maxCapacity} people
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleAttendeesChange(attendees - 1)}
                    disabled={attendees <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Input
                    id="attendees"
                    type="number"
                    min={1}
                    max={maxCapacity}
                    value={attendees}
                    onChange={(e) => handleAttendeesChange(parseInt(e.target.value) || 1)}
                    className="w-20 text-center text-lg font-semibold"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleAttendeesChange(attendees + 1)}
                    disabled={attendees >= maxCapacity}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <h2 className="text-xl font-semibold mb-4">Optional Add-ons</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Prices are per person. Total will be calculated for {attendees} attendee{attendees !== 1 ? 's' : ''}.
          </p>

          <div className="grid gap-4 mb-8">
            {addons.map((addon, index) => (
              <motion.div
                key={addon.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card 
                  className={`cursor-pointer transition-all border-2 ${
                    addon.selected 
                      ? 'border-primary bg-primary/5 shadow-lg' 
                      : 'hover:border-primary/30 hover:shadow-md'
                  }`}
                  onClick={() => handleAddonToggle(addon.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Checkbox 
                          checked={addon.selected}
                          onCheckedChange={() => handleAddonToggle(addon.id)}
                          className="pointer-events-none"
                        />
                        <div className={`p-2 rounded-lg ${addon.selected ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                          {addon.icon}
                        </div>
                        <div>
                          <h3 className="font-semibold">{addon.name}</h3>
                          <p className="text-sm text-muted-foreground">{addon.description}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-primary">
                          ₦{addon.pricePerPerson.toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">per person</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Summary */}
          <Card className="mb-6 bg-muted/30">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-sm mb-3">
                <span className="font-medium">Booking Summary</span>
                <Badge variant="outline">{attendees} attendee{attendees !== 1 ? 's' : ''}</Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service</span>
                  <span className="font-medium">{selectedService.name}</span>
                </div>
                {selectedAddons.length > 0 && (
                  <>
                    <div className="border-t pt-2 mt-2">
                      <span className="text-muted-foreground">Selected Add-ons ({selectedAddons.length})</span>
                    </div>
                    {selectedAddons.map(addon => (
                      <div key={addon.id} className="flex justify-between pl-2">
                        <span>{addon.name}</span>
                        <span>₦{(addon.pricePerPerson * attendees).toLocaleString()}</span>
                      </div>
                    ))}
                    <div className="border-t pt-2 flex justify-between font-semibold">
                      <span>Add-ons Total</span>
                      <span className="text-primary">₦{addonsTotal.toLocaleString()}</span>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button 
              variant="outline"
              onClick={handleProceedToBooking}
              className="flex-1"
            >
              Skip Add-ons
            </Button>
            <Button 
              onClick={handleProceedToBooking}
              className="flex-1"
            >
              <Plus className="h-4 w-4 mr-2" />
              Continue to Booking
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
