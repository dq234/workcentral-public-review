import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useWorkspaceLocations } from '@/hooks/useWorkspaceLocations';
import { 
  useWorkspaceResources, 
  WorkspaceResource, 
  ServiceAddon,
  ServiceCategory,
  SERVICE_CATEGORY_LABELS,
  SERVICE_CATEGORY_ICONS
} from '@/hooks/useWorkspaceResources';
import { WorkspaceLocation } from '@/types/location';
import { supabase } from '@/integrations/supabase/client';
import { 
  MapPin, ArrowRight, Building2, Plus, Users, Minus, 
  Calendar, Clock, CheckCircle2, AlertCircle, Wrench,
  Wifi, Coffee, UtensilsCrossed, Car, Moon, Sun, Share2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { EnhancedResourceCard } from './EnhancedResourceCard';
import { LocationHeroCard } from './LocationHeroCard';
import { ShareResourceActions } from './ShareResourceActions';
import { AvailabilityCalendar } from './AvailabilityCalendar';
import { PrivateOfficeLeasePicker } from './PrivateOfficeLeasePicker';
import { supabase as supabaseClient } from '@/integrations/supabase/client';
import { mapDurationTypeToTenure, calculatePrivateOfficePriceSync } from '@/config/privateOfficePricingPolicy';

export interface SelectedDateTime {
  date: Date;
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
}

interface ResourceBookingWizardProps {
  onBookingSelect: (
    locationId: string, 
    resource: WorkspaceResource, 
    addons: SelectedAddon[], 
    attendees: number,
    durationInfo: DurationInfo,
    selectedDateTime?: SelectedDateTime
  ) => void;
  initialResourceId?: string;
  initialLocationId?: string;
  initialCategory?: ServiceCategory;
}

export interface SelectedAddon {
  addon: ServiceAddon;
  quantity: number;
}

export interface DurationInfo {
  type: 'hourly' | 'daily' | 'monthly' | 'quarterly' | 'half-yearly' | 'yearly';
  value: number;
}

type WizardStep = 'location' | 'category' | 'resource' | 'datetime' | 'lease' | 'addons';

const ADDON_ICONS: Record<string, React.ReactNode> = {
  'Internet Access': <Wifi className="h-5 w-5" />,
  'Enhanced Internet': <Wifi className="h-5 w-5" />,
  'Breakfast Package': <Coffee className="h-5 w-5" />,
  'Lunch Package': <UtensilsCrossed className="h-5 w-5" />,
  'Refreshments': <Coffee className="h-5 w-5" />,
  'Sunday Access': <Sun className="h-5 w-5" />,
  'Extended Hours': <Moon className="h-5 w-5" />,
  'Dedicated Parking': <Car className="h-5 w-5" />,
  'Training Materials': <Building2 className="h-5 w-5" />,
  'Projector & Screen': <Building2 className="h-5 w-5" />,
  'Locker Storage': <Building2 className="h-5 w-5" />,
  'Printing Credits': <Building2 className="h-5 w-5" />,
};

export const ResourceBookingWizard: React.FC<ResourceBookingWizardProps> = ({
  onBookingSelect,
  initialResourceId,
  initialLocationId,
  initialCategory
}) => {
  const { locations } = useWorkspaceLocations();
  const { 
    resources, 
    addons,
    loading,
    getServiceCategoriesForLocation, 
    getResourcesByLocationAndCategory,
    getAddonsForCategory,
    getAvailabilityStatus,
    isResourceBookable
  } = useWorkspaceResources();

  const [currentStep, setCurrentStep] = useState<WizardStep>('location');
  const [selectedLocation, setSelectedLocation] = useState<WorkspaceLocation | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | null>(null);
  const [selectedResource, setSelectedResource] = useState<WorkspaceResource | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<SelectedAddon[]>([]);
  const [attendees, setAttendees] = useState<number>(1);
  const [durationInfo, setDurationInfo] = useState<DurationInfo>({ type: 'hourly', value: 1 });
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedStartTime, setSelectedStartTime] = useState<string | null>(null);
  const [selectedEndTime, setSelectedEndTime] = useState<string | null>(null);
  const [availabilityData, setAvailabilityData] = useState<any>(null);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Initialize wizard with pre-selected values (skip to addons step if room is pre-selected)
  useEffect(() => {
    if (initialized || loading || resources.length === 0 || locations.length === 0) return;

    const initializeWithResource = async () => {
      if (!initialResourceId) {
        // Pre-select category if specified
        if (initialCategory) {
          setSelectedCategory(initialCategory);
        }
        
        // Pre-select location if specified (e.g. private-office lease flow from services page)
        if (initialLocationId) {
          const matchingLocation = locations.find(loc => {
            const locId = loc.id.replace('lagos-', '').replace('ph-', '').replace('abuja-', '');
            return loc.id === initialLocationId || 
                   locId === initialLocationId ||
                   loc.slug === initialLocationId ||
                   loc.id.includes(initialLocationId) ||
                   initialLocationId.includes(locId);
          });
          if (matchingLocation) {
            setSelectedLocation(matchingLocation);
            // Skip location step — go to category or resource step
            if (initialCategory) {
              setCurrentStep('resource');
            } else {
              setCurrentStep('category');
            }
          }
        }
        
        setInitialized(true);
        return;
      }

      // First try to find in workspace_resources
      let resource = resources.find(r => r.id === initialResourceId);
      
      // If not found, try to lookup from biz_rooms and find matching workspace_resource
      if (!resource) {
        try {
          const { data: bizRoom } = await supabase
            .from('biz_rooms')
            .select('name, service:biz_services(category), location:biz_locations(slug)')
            .eq('id', initialResourceId)
            .single();
          
          if (bizRoom && bizRoom.name) {
            // Find matching workspace_resource by similar name
            const normalizedName = bizRoom.name.toLowerCase().replace(/[^a-z0-9]/g, '');
            resource = resources.find(r => {
              const resourceName = r.name.toLowerCase().replace(/[^a-z0-9]/g, '');
              return resourceName.includes(normalizedName) || normalizedName.includes(resourceName);
            });
          }
        } catch (err) {
          console.error('Error looking up biz_room:', err);
        }
      }
      
      if (resource) {
        // Find the location that matches this resource
        const matchingLocation = locations.find(loc => {
          const locId = loc.id.replace('lagos-', '').replace('ph-', '').replace('abuja-', '');
          return resource!.location_id === locId || 
                 loc.id.includes(resource!.location_id) ||
                 resource!.location_id.includes(locId);
        });

        if (matchingLocation) {
          setSelectedLocation(matchingLocation);
          setSelectedCategory(resource.service_category);
          setSelectedResource(resource);
          setAttendees(resource.capacity_min);
          
          // Set default duration based on category
          if (resource.service_category === 'private-office') {
            setDurationInfo({ type: 'monthly', value: 1 });
            setCurrentStep('lease');
          } else {
            setDurationInfo({ type: 'hourly', value: 1 });
            setCurrentStep('addons');
          }
        }
      }

      setInitialized(true);
    };

    initializeWithResource();
  }, [initialResourceId, resources, locations, loading, initialized]);

  // Get available categories for selected location
  const availableCategories = selectedLocation 
    ? getServiceCategoriesForLocation(selectedLocation.id.replace('lagos-', '').replace('ph-', '').replace('abuja-', ''))
    : [];

  // Get available resources for selected location and category
  const availableResources = selectedLocation && selectedCategory
    ? getResourcesByLocationAndCategory(
        selectedLocation.id.replace('lagos-', '').replace('ph-', '').replace('abuja-', ''),
        selectedCategory
      )
    : [];

  // Get addons for selected category
  const categoryAddons = selectedCategory ? getAddonsForCategory(selectedCategory) : [];

  const handleLocationSelect = (location: WorkspaceLocation) => {
    setSelectedLocation(location);
    setSelectedCategory(null);
    setSelectedResource(null);
    setSelectedAddons([]);
    setCurrentStep('category');
  };

  const handleCategorySelect = (category: ServiceCategory) => {
    setSelectedCategory(category);
    setSelectedResource(null);
    setSelectedAddons([]);
    
    // Set default duration based on category
    if (category === 'private-office') {
      setDurationInfo({ type: 'monthly', value: 1 });
    } else if (category === 'coworking') {
      setDurationInfo({ type: 'hourly', value: 1 });
    } else {
      setDurationInfo({ type: 'hourly', value: 1 });
    }
    
    setCurrentStep('resource');
  };

  const handleResourceSelect = (resource: WorkspaceResource) => {
    if (!isResourceBookable(resource)) return;
    setSelectedResource(resource);
    setAttendees(resource.capacity_min);
    
    // Meeting/training rooms go to datetime step; private offices go to lease step; others skip to addons
    const isHourlyService = resource.service_category === 'meeting-room' || resource.service_category === 'training-room';
    const isPrivateOffice = resource.service_category === 'private-office';
    if (isHourlyService) {
      setCurrentStep('datetime');
    } else if (isPrivateOffice) {
      setCurrentStep('lease');
    } else {
      setCurrentStep('addons');
    }
  };

  const handleAddonToggle = (addon: ServiceAddon) => {
    setSelectedAddons(prev => {
      const existing = prev.find(a => a.addon.id === addon.id);
      if (existing) {
        return prev.filter(a => a.addon.id !== addon.id);
      }
      return [...prev, { addon, quantity: 1 }];
    });
  };

  const handleProceedToBooking = () => {
    if (selectedLocation && selectedResource) {
      const isHourlyService = selectedResource.service_category === 'meeting-room' || selectedResource.service_category === 'training-room';
      const dateTime: SelectedDateTime | undefined = isHourlyService && selectedDate && selectedStartTime && selectedEndTime
        ? { date: selectedDate, startTime: selectedStartTime, endTime: selectedEndTime }
        : undefined;
      
      onBookingSelect(
        selectedLocation.id, 
        selectedResource, 
        selectedAddons, 
        attendees,
        durationInfo,
        dateTime
      );
    }
  };

  const handleDateTimeSelect = (date: Date, startTime: string | null, endTime: string | null) => {
    setSelectedDate(date);
    setSelectedStartTime(startTime);
    setSelectedEndTime(endTime);
    
    // Duration is already set by the duration picker — do NOT reverse-compute it from slot selection.
    // The slot start/end already respects the chosen duration via the RPC.
  };

  const handleProceedFromDateTime = () => {
    if (selectedDate && selectedStartTime && selectedEndTime) {
      setCurrentStep('addons');
    }
  };

  const backToDateTime = () => {
    setCurrentStep('datetime');
    setSelectedAddons([]);
  };

  const handleAttendeesChange = (value: number) => {
    const maxCapacity = selectedResource?.capacity_max || 100;
    const minCapacity = selectedResource?.capacity_min || 1;
    const newValue = Math.max(minCapacity, Math.min(value, maxCapacity));
    setAttendees(newValue);
  };

  const resetToLocation = () => {
    setCurrentStep('location');
    setSelectedLocation(null);
    setSelectedCategory(null);
    setSelectedResource(null);
    setSelectedAddons([]);
  };

  const backToCategory = () => {
    setCurrentStep('category');
    setSelectedCategory(null);
    setSelectedResource(null);
    setSelectedAddons([]);
  };

  const backToResource = () => {
    setCurrentStep('resource');
    setSelectedResource(null);
    setSelectedAddons([]);
  };

  // Calculate total for display
  const calculateTotal = (): number => {
    if (!selectedResource) return 0;
    
    let basePrice = 0;
    // For private offices, use canonical pricing policy
    const isPrivateOffice = selectedResource.service_category === 'private-office';
    
    if (isPrivateOffice && ['monthly', 'quarterly', 'half-yearly', 'yearly', 'daily'].includes(durationInfo.type)) {
      if (durationInfo.type === 'daily' && selectedResource.daily_rate) {
        // Use actual DB daily_rate (location-specific) instead of deriving from monthly
        basePrice = selectedResource.daily_rate * durationInfo.value;
      } else {
        const tenure = mapDurationTypeToTenure(durationInfo.type);
        const result = calculatePrivateOfficePriceSync(selectedResource.monthly_rate || 0, tenure, durationInfo.value);
        basePrice = result.total;
      }
    } else {
      switch (durationInfo.type) {
        case 'hourly':
          basePrice = (selectedResource.hourly_rate || 0) * durationInfo.value;
          break;
        case 'daily':
          basePrice = (selectedResource.daily_rate || 0) * durationInfo.value;
          break;
        case 'monthly':
          basePrice = (selectedResource.monthly_rate || 0) * durationInfo.value;
          break;
        case 'quarterly':
          const quarterlyRate = (selectedResource.monthly_rate || 0) * 3;
          const quarterlyDiscount = quarterlyRate * (selectedResource.quarterly_discount_percent / 100);
          basePrice = (quarterlyRate - quarterlyDiscount) * durationInfo.value;
          break;
        case 'half-yearly':
          const halfYearlyRate = (selectedResource.monthly_rate || 0) * 6;
          const halfYearlyDiscount = halfYearlyRate * ((selectedResource.half_yearly_discount_percent || 7.5) / 100);
          basePrice = (halfYearlyRate - halfYearlyDiscount) * durationInfo.value;
          break;
        case 'yearly':
          const yearlyRate = (selectedResource.monthly_rate || 0) * 12;
          const yearlyDiscount = yearlyRate * (selectedResource.yearly_discount_percent / 100);
          basePrice = (yearlyRate - yearlyDiscount) * durationInfo.value;
          break;
      }
    }

    // Calculate addons
    const addonsTotal = selectedAddons.reduce((sum, { addon }) => {
      switch (addon.price_type) {
        case 'per_person':
          return sum + (addon.price * attendees);
        case 'per_hour':
          return sum + (addon.price * (durationInfo.type === 'hourly' ? durationInfo.value : 1));
        case 'per_month':
          return sum + (addon.price * (durationInfo.type === 'monthly' ? durationInfo.value : 1));
        default:
          return sum + addon.price;
      }
    }, 0);

    return basePrice + addonsTotal;
  };

  // Map location name to resource location_id format
  const getResourceLocationId = (location: WorkspaceLocation): string => {
    const name = location.name.toLowerCase();
    if (name.includes('alaka')) return 'alaka-estate';
    if (name.includes('ogunlana')) return 'ogunlana';
    if (name.includes('ilupeju')) return 'ilupeju';
    // Fallback: derive from slug or name
    const slug = location.slug || location.name.toLowerCase().replace(/\s+/g, '-');
    if (slug.includes('alaka')) return 'alaka-estate';
    if (slug.includes('ogunlana')) return 'ogunlana';
    if (slug.includes('ilupeju')) return 'ilupeju';
    return slug;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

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
          {locations.map((location, index) => {
            const resourceLocationId = getResourceLocationId(location);
            const locationCategories = getServiceCategoriesForLocation(resourceLocationId);
            const hasServices = locationCategories.length > 0;
            
            return (
              <motion.div
                key={location.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <LocationHeroCard
                  location={location}
                  categories={locationCategories}
                  hasServices={hasServices}
                  onSelect={() => handleLocationSelect(location)}
                  showGoogleLink={true}
                />
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // Step 2: Service Category Selection
  if (currentStep === 'category' && selectedLocation) {
    const resourceLocationId = getResourceLocationId(selectedLocation);
    const categories = getServiceCategoriesForLocation(resourceLocationId);

    return (
      <div className="container mx-auto px-4 py-8">
        <Button variant="outline" onClick={resetToLocation} className="mb-6">
          ← Back to Locations
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Badge variant="secondary" className="flex items-center gap-1 w-fit mb-2">
            <MapPin className="h-3 w-3" />
            {selectedLocation.name}
          </Badge>
          <h1 className="text-3xl font-bold mb-2">Select a Service Type</h1>
          <p className="text-muted-foreground">
            Choose the type of workspace you need
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto">
          {categories.map((category, index) => {
            const categoryResources = getResourcesByLocationAndCategory(resourceLocationId, category);
            const availableCount = categoryResources.filter(r => r.status === 'available').length;
            
            return (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card 
                  className="cursor-pointer hover:shadow-xl transition-all border-2 hover:border-primary/50 hover:scale-105"
                  onClick={() => handleCategorySelect(category)}
                >
                  <CardHeader className="text-center pb-2">
                    <div className="text-4xl mb-2">{SERVICE_CATEGORY_ICONS[category]}</div>
                    <CardTitle>{SERVICE_CATEGORY_LABELS[category]}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-sm text-muted-foreground mb-3">
                      {categoryResources.length} option{categoryResources.length !== 1 ? 's' : ''}
                    </p>
                    <Badge variant={availableCount > 0 ? 'default' : 'secondary'}>
                      {availableCount} available now
                    </Badge>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // Step 3: Resource Selection
  if (currentStep === 'resource' && selectedLocation && selectedCategory) {
    const resourceLocationId = getResourceLocationId(selectedLocation);
    const categoryResources = getResourcesByLocationAndCategory(resourceLocationId, selectedCategory);

    return (
      <div className="container mx-auto px-4 py-8">
        <Button variant="outline" onClick={backToCategory} className="mb-6">
          ← Back to Services
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge variant="secondary" className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {selectedLocation.name}
            </Badge>
            <Badge variant="secondary">
              {SERVICE_CATEGORY_ICONS[selectedCategory]} {SERVICE_CATEGORY_LABELS[selectedCategory]}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold mb-2">Select a Resource</h1>
          <p className="text-muted-foreground">
            Choose the specific room or space for your booking
          </p>
        </motion.div>

        {categoryResources.length === 0 ? (
          <Card className="max-w-md mx-auto">
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                No {SERVICE_CATEGORY_LABELS[selectedCategory].toLowerCase()} available at this location.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            {categoryResources.map((resource, index) => {
              const availability = getAvailabilityStatus(resource);
              const bookable = isResourceBookable(resource);
              
              return (
                <EnhancedResourceCard
                  key={resource.id}
                  resource={resource}
                  onSelect={handleResourceSelect}
                  index={index}
                  availability={availability}
                  bookable={bookable}
                  locationName={selectedLocation?.name || ''}
                />
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Step 4: Date & Time Selection (meeting/training rooms only)
  if (currentStep === 'datetime' && selectedLocation && selectedCategory && selectedResource) {
    const isHourlyService = selectedCategory === 'meeting-room' || selectedCategory === 'training-room';
    const canProceed = selectedDate && selectedStartTime && selectedEndTime;
    
    return (
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <Button variant="outline" onClick={backToResource} className="mb-4">
          ← Back to Resources
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <Badge variant="secondary" className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {selectedLocation.name}
            </Badge>
            <Badge variant="secondary">
              {SERVICE_CATEGORY_ICONS[selectedCategory]} {SERVICE_CATEGORY_LABELS[selectedCategory]}
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
              <Building2 className="h-3 w-3" />
              {selectedResource.name}
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">Select Date & Time</h1>
          <p className="text-sm text-muted-foreground">
            Choose your preferred date and time slot. Unavailable slots are shown in red.
          </p>
        </motion.div>

        <div className="max-w-2xl mx-auto space-y-4">
          {/* Duration selector */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                How long do you need?
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-2">
                {[
                  { label: '1 hour', minutes: 60 },
                  { label: '2 hours', minutes: 120 },
                  { label: '3 hours', minutes: 180 },
                  { label: '4 hours', minutes: 240 },
                  { label: '6 hours', minutes: 360 },
                  { label: 'Full day (10h)', minutes: 600 },
                ].map(opt => (
                  <Button
                    key={opt.minutes}
                    variant={durationInfo.value * 60 === opt.minutes && durationInfo.type === 'hourly' ? 'default' : 'outline'}
                    size="sm"
                    className="text-xs sm:text-sm"
                    onClick={() => {
                      setDurationInfo({ type: 'hourly', value: opt.minutes / 60 });
                      setSelectedStartTime(null);
                      setSelectedEndTime(null);
                    }}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Only continuous slots that fit your selected duration will be shown.
              </p>
            </CardContent>
          </Card>

          <AvailabilityCalendar
            resourceId={selectedResource.id}
            onDateTimeSelect={handleDateTimeSelect}
            isHourly={isHourlyService}
            selectedDate={selectedDate}
            selectedStartTime={selectedStartTime}
            selectedEndTime={selectedEndTime}
            durationMinutes={durationInfo.type === 'hourly' ? durationInfo.value * 60 : 60}
          />

          {selectedDate && selectedStartTime && selectedEndTime && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="border-2 border-primary/20 bg-primary/5">
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-2 flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Selected Time
                  </h3>
                  <div className="text-sm grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <span className="text-xs text-muted-foreground block">Date</span>
                      <span className="font-medium">{selectedDate.toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground block">Time</span>
                      <span className="font-medium">{selectedStartTime} – {selectedEndTime}</span>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground block">Duration</span>
                      <span className="font-medium">{durationInfo.value} hour{durationInfo.value !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          <Button 
            onClick={handleProceedFromDateTime}
            disabled={!canProceed}
            className="w-full"
            size="lg"
          >
            Continue to Add-ons
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>
    );
  }

  // Step 4b: Private Office Lease Configuration
  if (currentStep === 'lease' && selectedLocation && selectedCategory && selectedResource) {
    const isPrivateOffice = selectedCategory === 'private-office';
    if (!isPrivateOffice) {
      // Safety: redirect non-private-office to correct step
      setCurrentStep('addons');
      return null;
    }

    return (
      <div className="container mx-auto px-4 py-8">
        <Button variant="outline" onClick={backToResource} className="mb-6">
          ← Back to Resources
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge variant="secondary" className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {selectedLocation.name}
            </Badge>
            <Badge variant="secondary">
              {SERVICE_CATEGORY_ICONS[selectedCategory]} {SERVICE_CATEGORY_LABELS[selectedCategory]}
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
              <Building2 className="h-3 w-3" />
              {selectedResource.name}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold mb-2">Configure Your Lease</h1>
          <p className="text-muted-foreground">
            Select your lease duration and start date. No time selection needed — private offices are leased by tenure.
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto">
          <PrivateOfficeLeasePicker
            monthlyRate={selectedResource.monthly_rate || 0}
            dailyRate={selectedResource.daily_rate || undefined}
            suiteName={selectedResource.name}
            availableFrom={selectedResource.available_from}
            onLeaseConfigured={(tenure, leaseStart, leaseEnd, durInfo) => {
              setDurationInfo(durInfo);
              setSelectedDate(leaseStart);
              // Store end date in endTime as ISO for the summary (no time component)
              setSelectedStartTime(leaseStart.toISOString().split('T')[0]);
              setSelectedEndTime(leaseEnd.toISOString().split('T')[0]);
              setCurrentStep('addons');
            }}
          />
        </div>
      </div>
    );
  }

  // Step 5: Add-ons & Details
  if (currentStep === 'addons' && selectedLocation && selectedCategory && selectedResource) {
    const addonsForCategory = getAddonsForCategory(selectedCategory);
    const total = calculateTotal();
    const isHourlyService = selectedCategory === 'meeting-room' || selectedCategory === 'training-room';
    const isPrivateOffice = selectedCategory === 'private-office';
    const backFromAddons = isHourlyService ? backToDateTime : isPrivateOffice ? () => setCurrentStep('lease') : backToResource;

    return (
      <div className="container mx-auto px-4 py-8">
        <Button variant="outline" onClick={backFromAddons} className="mb-6">
          ← {isHourlyService ? 'Back to Date & Time' : isPrivateOffice ? 'Back to Lease Setup' : 'Back to Resources'}
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between flex-wrap gap-4 mb-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {selectedLocation.name}
              </Badge>
              <Badge variant="secondary">
                {SERVICE_CATEGORY_ICONS[selectedCategory]} {SERVICE_CATEGORY_LABELS[selectedCategory]}
              </Badge>
              <Badge variant="secondary" className="flex items-center gap-1">
                <Building2 className="h-3 w-3" />
                {selectedResource.name}
              </Badge>
            </div>
            
            {/* Share this resource */}
            <ShareResourceActions
              resource={{
                id: selectedResource.id,
                name: selectedResource.name,
                location_id: selectedResource.location_id
              }}
              location={{
                name: selectedLocation.name,
                slug: selectedLocation.slug
              }}
              variant="dropdown"
            />
          </div>
          <h1 className="text-3xl font-bold mb-2">Booking Details & Add-ons</h1>
          <p className="text-muted-foreground">
            Configure your booking and select optional services
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          {/* Number of Attendees (for meeting/training rooms) */}
          {(selectedCategory === 'meeting-room' || selectedCategory === 'training-room') && (
            <Card className="mb-6 border-2 border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-primary text-primary-foreground">
                      <Users className="h-6 w-6" />
                    </div>
                    <div>
                      <Label className="text-lg font-semibold">Number of Attendees</Label>
                      <p className="text-sm text-muted-foreground">
                        Capacity: {selectedResource.capacity_min}-{selectedResource.capacity_max} people
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleAttendeesChange(attendees - 1)}
                      disabled={attendees <= selectedResource.capacity_min}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <Input
                      type="number"
                      min={selectedResource.capacity_min}
                      max={selectedResource.capacity_max}
                      value={attendees}
                      onChange={(e) => handleAttendeesChange(parseInt(e.target.value) || 1)}
                      className="w-20 text-center text-lg font-semibold"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleAttendeesChange(attendees + 1)}
                      disabled={attendees >= selectedResource.capacity_max}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Duration Selection — hide for hourly services (already picked time) and private offices (already picked tenure) */}
          {!isHourlyService && !isPrivateOffice && <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Duration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedResource.hourly_rate && (
                  <Button
                    variant={durationInfo.type === 'hourly' ? 'default' : 'outline'}
                    onClick={() => setDurationInfo({ type: 'hourly', value: 1 })}
                  >
                    Hourly
                  </Button>
                )}
                {selectedResource.daily_rate && (
                  <Button
                    variant={durationInfo.type === 'daily' ? 'default' : 'outline'}
                    onClick={() => setDurationInfo({ type: 'daily', value: 1 })}
                  >
                    Daily
                  </Button>
                )}
                {selectedResource.monthly_rate && (
                  <>
                    <Button
                      variant={durationInfo.type === 'monthly' ? 'default' : 'outline'}
                      onClick={() => setDurationInfo({ type: 'monthly', value: 1 })}
                    >
                      Monthly
                    </Button>
                    <Button
                      variant={durationInfo.type === 'quarterly' ? 'default' : 'outline'}
                      onClick={() => setDurationInfo({ type: 'quarterly', value: 1 })}
                    >
                      Quarterly (5% off)
                    </Button>
                    <Button
                      variant={durationInfo.type === 'half-yearly' ? 'default' : 'outline'}
                      onClick={() => setDurationInfo({ type: 'half-yearly', value: 1 })}
                    >
                      6 Months (7.5% off)
                    </Button>
                    <Button
                      variant={durationInfo.type === 'yearly' ? 'default' : 'outline'}
                      onClick={() => setDurationInfo({ type: 'yearly', value: 1 })}
                    >
                      Yearly (10% off)
                    </Button>
                  </>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Label>Number of {durationInfo.type === 'hourly' ? 'hours' : durationInfo.type === 'daily' ? 'days' : 'months'}:</Label>
                <Input
                  type="number"
                  min={1}
                  max={durationInfo.type === 'yearly' ? 5 : 12}
                  value={durationInfo.value}
                  onChange={(e) => setDurationInfo({ ...durationInfo, value: parseInt(e.target.value) || 1 })}
                  className="w-20"
                />
              </div>
            </CardContent>
          </Card>}

          {/* Add-ons */}
          {addonsForCategory.length > 0 && (
            <>
              <h2 className="text-xl font-semibold mb-4">Optional Add-ons</h2>
              <div className="grid gap-4 mb-8">
                {addonsForCategory.map((addon, index) => {
                  const isSelected = selectedAddons.some(a => a.addon.id === addon.id);
                  
                  return (
                    <motion.div
                      key={addon.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card 
                        className={`cursor-pointer transition-all border-2 ${
                          isSelected 
                            ? 'border-primary bg-primary/5 shadow-lg' 
                            : 'hover:border-primary/30 hover:shadow-md'
                        }`}
                        onClick={() => handleAddonToggle(addon)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <Checkbox 
                                checked={isSelected}
                                onCheckedChange={() => handleAddonToggle(addon)}
                                className="pointer-events-none"
                              />
                              <div className={`p-2 rounded-lg ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                {ADDON_ICONS[addon.name] || <Plus className="h-5 w-5" />}
                              </div>
                              <div>
                                <h3 className="font-semibold">{addon.name}</h3>
                                <p className="text-sm text-muted-foreground">{addon.description}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-primary">
                                ₦{addon.price.toLocaleString()}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {addon.price_type === 'per_person' && 'per person'}
                                {addon.price_type === 'per_hour' && 'per hour'}
                                {addon.price_type === 'per_month' && 'per month'}
                                {addon.price_type === 'flat' && 'flat rate'}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </>
          )}

          {/* Summary */}
          <Card className="mb-6 bg-muted/30">
            <CardContent className="p-4">
              <h3 className="font-semibold mb-3">Booking Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Resource</span>
                  <span className="font-medium">{selectedResource.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-medium">
                    {durationInfo.value} {durationInfo.type === 'hourly' ? 'hour' : durationInfo.type === 'daily' ? 'day' : 'month'}
                    {durationInfo.value !== 1 ? 's' : ''}
                  </span>
                </div>
                {isHourlyService && selectedDate && selectedStartTime && selectedEndTime && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date</span>
                      <span className="font-medium">{selectedDate.toLocaleDateString('en-NG', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Time</span>
                      <span className="font-medium">{selectedStartTime} – {selectedEndTime}</span>
                    </div>
                  </>
                )}
                {isPrivateOffice && selectedStartTime && selectedEndTime && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Lease Start</span>
                      <span className="font-medium">{selectedStartTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Lease End</span>
                      <span className="font-medium">{selectedEndTime}</span>
                    </div>
                  </>
                )}
                {(selectedCategory === 'meeting-room' || selectedCategory === 'training-room') && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Attendees</span>
                    <span className="font-medium">{attendees}</span>
                  </div>
                )}
                {selectedAddons.length > 0 && (
                  <>
                    <div className="border-t pt-2 mt-2">
                      <span className="text-muted-foreground">Selected Add-ons</span>
                    </div>
                    {selectedAddons.map(({ addon }) => {
                      let addonTotal = addon.price;
                      if (addon.price_type === 'per_person') {
                        addonTotal = addon.price * attendees;
                      } else if (addon.price_type === 'per_hour') {
                        addonTotal = addon.price * (durationInfo.type === 'hourly' ? durationInfo.value : 1);
                      } else if (addon.price_type === 'per_month') {
                        addonTotal = addon.price * (durationInfo.type === 'monthly' ? durationInfo.value : 1);
                      }
                      return (
                        <div key={addon.id} className="flex justify-between pl-2">
                          <span>{addon.name}</span>
                          <span>₦{addonTotal.toLocaleString()}</span>
                        </div>
                      );
                    })}
                  </>
                )}
                <div className="border-t pt-2 flex justify-between font-semibold text-lg">
                  <span>Estimated Total</span>
                  <span className="text-primary">₦{total.toLocaleString()}</span>
                </div>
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
