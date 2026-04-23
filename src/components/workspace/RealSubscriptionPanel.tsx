import React, { useState } from 'react';
import { WorkspaceNavigation } from '@/components/navigation/WorkspaceNavigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Building2, Calendar, CreditCard, ArrowUpRight, Clock, Check, Wifi, Users, Briefcase, Wrench, FileText } from 'lucide-react';
import { useRealSubscription } from '@/hooks/useRealSubscription';
import { useOfficeSuites } from '@/hooks/useOfficeSuites';
import { OfficeSuitePricingCard } from './OfficeSuitePricingCard';
import { format } from 'date-fns';

// Location-based organization configuration
const locations = {
  lagos: {
    name: 'Lagos',
    description: 'Nigeria\'s commercial capital',
    hubs: {
      'alaka-estate-surulere': {
        name: 'Alaka Estate Hub',
        area: 'Surulere',
        suites: 'Suite 100-110',
        icon: Building2,
        color: 'text-blue-600'
      },
      'lagos-ogunlana': {
        name: 'Ogunlana Hub',
        area: 'Surulere',
        suites: 'Suite 200-204',
        icon: Building2,
        color: 'text-green-600'
      },
      'lagos-ilupeju': {
        name: 'Ilupeju Hub',
        area: 'Ilupeju',
        suites: 'Suite 300-304',
        icon: Building2,
        color: 'text-purple-600'
      }
    }
  },
  abuja: {
    name: 'Abuja',
    description: 'Federal Capital Territory',
    hubs: {
      'abuja-central': {
        name: 'Central Abuja Hub',
        area: 'Central Business District',
        suites: 'Expanding',
        icon: Building2,
        color: 'text-orange-600'
      }
    }
  },
  port_harcourt: {
    name: 'Port Harcourt',
    description: 'Rivers State capital',
    hubs: {
      'port-harcourt-gra': {
        name: 'GRA Hub',
        area: 'Government Reserved Area',
        suites: 'Expanding',
        icon: Building2,
        color: 'text-indigo-600'
      }
    }
  }
};

// Service category configuration (fallback for non-location services)
const serviceCategories = {
  digital_tools: {
    name: 'Digital Tools',
    icon: Wrench,
    description: 'Business software and digital solutions',
    color: 'text-blue-600'
  },
  virtual_office: {
    name: 'Virtual Office',
    icon: Building2,
    description: 'Professional business address and services',
    color: 'text-green-600'
  },
  business_services: {
    name: 'Business Services',
    icon: FileText,
    description: 'Professional consultation and setup services',
    color: 'text-indigo-600'
  }
};

const PlanCard: React.FC<{
  plan: any;
  onSelect: (planId: string) => void;
  upgrading: boolean;
  isRecommended?: boolean;
}> = ({ plan, onSelect, upgrading, isRecommended }) => {
  // Handle different plan types (billing plans vs office suites)
  const displayPrice = plan.price_monthly || plan.price || 0;
  const displayBilling = plan.billing_period || 'monthly';
  const displayFeatures = plan.features || plan.amenities || [];
  const displayName = plan.name || (plan.suite_number ? `${plan.location_name} - ${plan.suite_number}` : 'Unknown Plan');
  const displayDescription = plan.description || '';

  return (
    <Card className={`relative cursor-pointer hover:shadow-lg transition-all duration-200 ${
      isRecommended ? 'ring-2 ring-primary shadow-lg' : 'hover:shadow-md'
    }`}>
      {isRecommended && (
        <div className="absolute -top-2 left-4 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full font-medium">
          Recommended
        </div>
      )}
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-lg">{displayName}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{displayDescription}</p>
            {plan.capacity && (
              <p className="text-xs text-primary mt-1">Capacity: {plan.capacity} people</p>
            )}
          </div>
          <div className="text-right ml-4">
            <div className="text-2xl font-bold">₦{displayPrice.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">/{displayBilling}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 mb-4">
          {Array.isArray(displayFeatures) && displayFeatures.slice(0, 3).map((feature: string, index: number) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
              <span>{feature}</span>
            </div>
          ))}
          {Array.isArray(displayFeatures) && displayFeatures.length > 3 && (
            <p className="text-xs text-muted-foreground">
              +{displayFeatures.length - 3} more features
            </p>
          )}
        </div>
        <Button 
          className="w-full" 
          onClick={() => onSelect(plan.id)}
          disabled={upgrading}
          variant={isRecommended ? "default" : "outline"}
        >
          {upgrading ? 'Processing...' : 'Select Plan'}
        </Button>
      </CardContent>
    </Card>
  );
};

const CategoryTab: React.FC<{
  category: string;
  plans: any[];
  onSelectPlan: (planId: string) => void;
  upgrading: boolean;
}> = ({ category, plans, onSelectPlan, upgrading }) => {
  const categoryInfo = serviceCategories[category as keyof typeof serviceCategories];
  
  if (!categoryInfo || plans.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No plans available in this category</p>
      </div>
    );
  }

  // Determine recommended plan (middle tier or most popular)
  const recommendedIndex = Math.min(1, Math.floor(plans.length / 2));

  return (
    <div className="space-y-4">
      <div className="text-center pb-4">
        <categoryInfo.icon className={`h-8 w-8 mx-auto mb-2 ${categoryInfo.color}`} />
        <h3 className="text-lg font-semibold">{categoryInfo.name}</h3>
        <p className="text-sm text-muted-foreground">{categoryInfo.description}</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {plans.map((plan, index) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            onSelect={onSelectPlan}
            upgrading={upgrading}
            isRecommended={index === recommendedIndex}
          />
        ))}
      </div>
    </div>
  );
};

const LocationTab: React.FC<{
  location: string;
  hubs: Record<string, any>;
  plans: any[];
  onSelectPlan: (planId: string, billingPeriod?: string, amount?: number) => void;
  upgrading: boolean;
}> = ({ location, hubs, plans, onSelectPlan, upgrading }) => {
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [selectedHub, setSelectedHub] = useState<string | null>(null);
  const { getOfficeSuitesByHub } = useOfficeSuites();

  // Get actual office suites from database
  const officeSuites = getOfficeSuitesByHub(selectedHub || '');

  if (plans.length === 0 && officeSuites.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No office suites available in this location yet</p>
      </div>
    );
  }

  // Group hubs by area
  const hubsByArea = Object.keys(hubs).reduce((acc: Record<string, string[]>, hubId) => {
    const hub = hubs[hubId];
    const area = hub.area;
    if (!acc[area]) acc[area] = [];
    acc[area].push(hubId);
    return acc;
  }, {});

  // If no area selected, show area selection
  if (!selectedArea) {
    return (
      <div className="space-y-4">
        <div className="text-center mb-6">
          <h4 className="font-semibold text-lg mb-2">Select Area in {locations[location as keyof typeof locations]?.name}</h4>
          <p className="text-sm text-muted-foreground">Choose which area you'd like to explore</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(hubsByArea).map(([area, hubIds]) => {
            // Count total suites across all hubs in this area
            const totalSuites = hubIds.reduce((total, hubId) => {
              return total + getOfficeSuitesByHub(hubId).length;
            }, 0);
            
            return (
              <Card key={area} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedArea(area)}>
                <CardContent className="p-4 text-center">
                  <Building2 className="h-8 w-8 mx-auto mb-3 text-primary" />
                  <h5 className="font-semibold mb-1">{area}</h5>
                  <p className="text-sm text-muted-foreground">
                    {hubIds.length} hub{hubIds.length > 1 ? 's' : ''} • {totalSuites} suite{totalSuites !== 1 ? 's' : ''}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // If area selected but no hub selected, show hub selection
  if (selectedArea && !selectedHub) {
    const areaHubs = hubsByArea[selectedArea] || [];
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h4 className="font-semibold text-lg">Select Hub in {selectedArea}</h4>
            <p className="text-sm text-muted-foreground">Choose which hub you'd like to explore</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setSelectedArea(null)}>
            ← Back to Areas
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {areaHubs.map((hubId) => {
            const hubInfo = hubs[hubId];
            const hubSuites = getOfficeSuitesByHub(hubId);
            
            return (
              <Card key={hubId} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedHub(hubId)}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <hubInfo.icon className={`h-6 w-6 mt-1 ${hubInfo.color}`} />
                    <div className="flex-1">
                      <h5 className="font-semibold mb-1">{hubInfo.name}</h5>
                      <p className="text-sm text-muted-foreground mb-2">{hubInfo.suites}</p>
                      <p className="text-xs text-primary">{hubSuites.length} suite{hubSuites.length > 1 ? 's' : ''} available</p>
                      {hubSuites.length > 0 && (
                        <p className="text-xs text-muted-foreground mt-1">
                          From ₦{Math.min(...hubSuites.map(s => s.price_monthly)).toLocaleString()}/month
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // Show suites for selected hub
  const hubInfo = hubs[selectedHub!];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h4 className="font-semibold text-lg flex items-center gap-2">
            <hubInfo.icon className={`h-6 w-6 ${hubInfo.color}`} />
            {hubInfo.name}
          </h4>
          <p className="text-sm text-muted-foreground">{selectedArea} • {hubInfo.suites}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setSelectedHub(null)}>
          ← Back to Hubs
        </Button>
      </div>
      
      {officeSuites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {officeSuites.map((suite) => (
            <OfficeSuitePricingCard
              key={suite.id}
              suite={suite}
              onSelect={onSelectPlan}
              upgrading={upgrading}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No office suites available at {hubInfo.name} yet</p>
          <p className="text-sm">Check back soon for new listings!</p>
        </div>
      )}
    </div>
  );
};

const PlanSelectionModal: React.FC<{ 
  availablePlans: any[], 
  onSelectPlan: (planId: string) => void,
  upgrading: boolean 
}> = ({ availablePlans, onSelectPlan, upgrading }) => {
  // Separate office suites from other services
  const officeSuites = availablePlans.filter(plan => 
    plan.service_category === 'private_office' || 
    plan.suite_number || 
    plan.location_id
  );
  
  const otherServices = availablePlans.filter(plan => 
    plan.service_category !== 'private_office' && 
    !plan.suite_number && 
    !plan.location_id
  );

  // Group office suites by location
  const suitesByLocation = officeSuites.reduce((acc: Record<string, any[]>, plan) => {
    let locationKey = 'lagos'; // Default to Lagos
    
    // Determine location from plan data
    if (plan.location_id) {
      if (plan.location_id.includes('abuja')) locationKey = 'abuja';
      else if (plan.location_id.includes('port')) locationKey = 'port_harcourt';
    }
    
    if (!acc[locationKey]) acc[locationKey] = [];
    acc[locationKey].push(plan);
    return acc;
  }, {} as Record<string, any[]>);

  // Group other services by category
  const servicesByCategory = otherServices.reduce((acc: Record<string, any[]>, plan) => {
    const category = plan.service_category || 'other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(plan);
    return acc;
  }, {} as Record<string, any[]>);

  // Sort plans within each group by price
  Object.keys(suitesByLocation).forEach(location => {
    suitesByLocation[location].sort((a, b) => (a.price_monthly || a.price || 0) - (b.price_monthly || b.price || 0));
  });
  
  Object.keys(servicesByCategory).forEach(category => {
    servicesByCategory[category].sort((a, b) => a.price - b.price);
  });

  // Determine default tab
  const hasOfficeSupport = Object.keys(suitesByLocation).length > 0;
  const defaultTab = hasOfficeSupport ? Object.keys(suitesByLocation)[0] : Object.keys(servicesByCategory)[0] || 'digital_tools';

  return (
    <div className="w-full">
      <div className="mb-4 text-center">
        <p className="text-muted-foreground">
          Choose from our office locations or digital services
        </p>
      </div>
      
      <Tabs defaultValue={defaultTab} className="w-full">
        <TabsList className="grid grid-cols-2 lg:grid-cols-6 w-full mb-6">
          {/* Location tabs for office suites */}
          {Object.keys(suitesByLocation).map((locationKey) => {
            const location = locations[locationKey as keyof typeof locations];
            return (
              <TabsTrigger 
                key={locationKey} 
                value={locationKey}
                className="flex items-center gap-2 text-xs lg:text-sm"
              >
                <Building2 className="h-4 w-4" />
                <span className="hidden sm:inline">{location.name}</span>
              </TabsTrigger>
            );
          })}
          
          {/* Service category tabs */}
          {Object.keys(servicesByCategory).map((category) => {
            const categoryInfo = serviceCategories[category as keyof typeof serviceCategories];
            return (
              <TabsTrigger 
                key={category} 
                value={category}
                className="flex items-center gap-2 text-xs lg:text-sm"
              >
                {categoryInfo && <categoryInfo.icon className="h-4 w-4" />}
                <span className="hidden sm:inline">
                  {categoryInfo?.name || category}
                </span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {/* Location-based office suites */}
        {Object.entries(suitesByLocation).map(([locationKey, locationPlans]: [string, any[]]) => {
          const location = locations[locationKey as keyof typeof locations];
          return (
            <TabsContent key={locationKey} value={locationKey} className="mt-0">
              <div className="space-y-4">
                <div className="text-center pb-4">
                  <Building2 className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <h3 className="text-lg font-semibold">{location.name} Office Suites</h3>
                  <p className="text-sm text-muted-foreground">{location.description}</p>
                </div>
                
                <LocationTab
                  location={locationKey}
                  hubs={location.hubs}
                  plans={Array.isArray(locationPlans) ? locationPlans : []}
                  onSelectPlan={onSelectPlan}
                  upgrading={upgrading}
                />
              </div>
            </TabsContent>
          );
        })}

        {/* Service category tabs */}
        {Object.entries(servicesByCategory).map(([category, plans]: [string, any[]]) => (
          <TabsContent key={category} value={category} className="mt-0">
            <CategoryTab
              category={category}
              plans={plans}
              onSelectPlan={onSelectPlan}
              upgrading={upgrading}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export const RealSubscriptionPanel: React.FC = () => {
  const { 
    subscription, 
    availablePlans,
    loading, 
    upgrading,
    upgradeSubscription, 
    cancelSubscription, 
    renewSubscription,
    getDaysUntilRenewal,
    getCurrentPlan,
    getUpgradeOptions
  } = useRealSubscription();

  const [showPlanModal, setShowPlanModal] = useState(false);

  const handlePlanSelect = async (planId: string) => {
    await upgradeSubscription(planId);
    setShowPlanModal(false);
  };

  if (loading) {
    return (
      <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20 animate-pulse">
        <CardHeader>
          <div className="h-6 bg-muted rounded w-1/3"></div>
          <div className="h-4 bg-muted rounded w-1/2"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="h-4 bg-muted rounded w-full"></div>
            <div className="h-4 bg-muted rounded w-3/4"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!subscription) {
    return (
      <Card className="bg-gradient-to-br from-amber/5 to-amber/10 border-amber/20">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Building2 className="h-6 w-6 text-amber-600" />
            No Active Subscription
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            You don't have an active subscription. Subscribe to access workspace features.
          </p>
          <Dialog open={showPlanModal} onOpenChange={setShowPlanModal}>
            <DialogTrigger asChild>
              <Button className="w-full">
                Choose a Plan
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>Choose Your Subscription Plan</DialogTitle>
              </DialogHeader>
              <PlanSelectionModal 
                availablePlans={availablePlans}
                onSelectPlan={handlePlanSelect}
                upgrading={upgrading}
              />
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    );
  }

  const currentPlan = getCurrentPlan();
  const daysUntilRenewal = getDaysUntilRenewal();
  const upgradeOptions = getUpgradeOptions();

  return (
    <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-full">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">
                {currentPlan?.name || 'Unknown Plan'}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {currentPlan?.description}
              </p>
            </div>
          </div>
          <Badge variant={subscription.status === 'active' ? 'default' : 'destructive'} className="capitalize">
            {subscription.status}
            {subscription.cancel_at_period_end && ' (Ending)'}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Subscription Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h3 className="font-medium text-sm">Billing Information</h3>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Monthly Cost:</span>
                <span className="font-medium">
                  ${(currentPlan?.price || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Period Start:</span>
                <span>{format(new Date(subscription.current_period_start), 'MMM dd, yyyy')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Next Renewal:</span>
                <span>{format(new Date(subscription.current_period_end), 'MMM dd, yyyy')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Days Remaining:</span>
                <Badge variant="outline" className="text-xs">
                  <Clock className="h-3 w-3 mr-1" />
                  {daysUntilRenewal} days
                </Badge>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-medium text-sm">Plan Features</h3>
            <div className="flex flex-wrap gap-1">
              {Array.isArray(currentPlan?.features) && currentPlan.features.slice(0, 4).map((feature, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {feature}
                </Badge>
              ))}
              {Array.isArray(currentPlan?.features) && currentPlan.features.length > 4 && (
                <Badge variant="outline" className="text-xs">
                  +{currentPlan.features.length - 4} more
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 pt-4 border-t">
          {Array.isArray(upgradeOptions) && upgradeOptions.length > 0 && (
            <Dialog>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <ArrowUpRight className="h-4 w-4" />
                  Upgrade Plan
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl">
                <DialogHeader>
                  <DialogTitle>Upgrade Your Plan</DialogTitle>
                </DialogHeader>
                <PlanSelectionModal 
                  availablePlans={Array.isArray(upgradeOptions) ? upgradeOptions : []}
                  onSelectPlan={handlePlanSelect}
                  upgrading={upgrading}
                />
              </DialogContent>
            </Dialog>
          )}
          
          <Button 
            variant="outline" 
            className="flex items-center gap-2"
            onClick={() => renewSubscription()}
          >
            <Calendar className="h-4 w-4" />
            Renew Now
          </Button>
          
          <Button 
            variant="outline" 
            className="flex items-center gap-2"
          >
            <CreditCard className="h-4 w-4" />
            Billing Details
          </Button>

          {!subscription.cancel_at_period_end && (
            <Button 
              variant="destructive" 
              size="sm"
              onClick={() => cancelSubscription()}
            >
              Cancel Subscription
            </Button>
          )}
        </div>

        {/* Renewal Warning */}
        {daysUntilRenewal <= 7 && daysUntilRenewal > 0 && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
            <p className="text-sm text-amber-800">
              <strong>Renewal Reminder:</strong> Your subscription expires in {daysUntilRenewal} days. 
              Renew now to avoid service interruption.
            </p>
          </div>
        )}

        {subscription.cancel_at_period_end && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200">
            <p className="text-sm text-red-800">
              <strong>Subscription Ending:</strong> Your subscription will end on{' '}
              {format(new Date(subscription.current_period_end), 'MMM dd, yyyy')}.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};