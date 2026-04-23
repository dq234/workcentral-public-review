import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building, Users, DoorOpen, MapPin, Clock, ArrowRight, Calculator, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { virtualOfficePlans } from '@/pages/app/services/virtual-office/data/virtualOfficePlans';
import { HUBS } from '@/constants/hubs';

type ServiceType = 'virtual-office' | 'meeting-room' | 'private-office';
type Duration = 'hourly' | 'daily' | 'monthly';

interface ServiceOption {
  id: ServiceType;
  label: string;
  icon: React.ElementType;
  durations: { value: Duration; label: string }[];
}

const SERVICE_OPTIONS: ServiceOption[] = [
  {
    id: 'virtual-office',
    label: 'Virtual Office',
    icon: Building,
    durations: [{ value: 'monthly', label: 'Monthly' }],
  },
  {
    id: 'meeting-room',
    label: 'Meeting Room',
    icon: Users,
    durations: [
      { value: 'hourly', label: 'Per Hour' },
      { value: 'daily', label: 'Full Day' },
    ],
  },
  {
    id: 'private-office',
    label: 'Private Office',
    icon: DoorOpen,
    durations: [{ value: 'monthly', label: 'Monthly' }],
  },
];

const formatNaira = (amount: number) =>
  `₦${new Intl.NumberFormat('en-NG').format(amount)}`;

const PricingCalculator: React.FC = () => {
  const [selectedService, setSelectedService] = useState<ServiceType | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<Duration | null>(null);

  const { data: dbPrices } = useQuery({
    queryKey: ['pricing-calculator-prices'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workspace_resources')
        .select('service_category, hourly_rate, daily_rate, monthly_rate, location_id')
        .in('service_category', ['meeting-room', 'private-office', 'coworking']);

      if (error) throw error;

      const prices: Record<string, Record<string, { hourly?: number; daily?: number; monthly?: number }>> = {};
      for (const row of data || []) {
        const cat = row.service_category;
        const loc = row.location_id || 'default';
        if (!prices[cat]) prices[cat] = {};
        if (!prices[cat][loc]) prices[cat][loc] = {};

        if (row.hourly_rate != null) {
          const current = prices[cat][loc].hourly;
          prices[cat][loc].hourly = current ? Math.min(current, Number(row.hourly_rate)) : Number(row.hourly_rate);
        }
        if (row.daily_rate != null) {
          const current = prices[cat][loc].daily;
          prices[cat][loc].daily = current ? Math.min(current, Number(row.daily_rate)) : Number(row.daily_rate);
        }
        if (row.monthly_rate != null) {
          const current = prices[cat][loc].monthly;
          prices[cat][loc].monthly = current ? Math.min(current, Number(row.monthly_rate)) : Number(row.monthly_rate);
        }
      }
      return prices;
    },
    staleTime: 5 * 60 * 1000,
  });

  const voStarting = Math.min(...virtualOfficePlans.map((p) => p.monthlyPrice));

  const calculatedPrice = useMemo(() => {
    if (!selectedService || !selectedDuration) return null;

    if (selectedService === 'virtual-office') {
      return voStarting;
    }

    if (!dbPrices?.[selectedService]) return null;

    // Find the best price across locations or for a specific location
    const locationPrices = dbPrices[selectedService];
    let bestPrice: number | null = null;

    const locKeys = selectedLocation ? [selectedLocation] : Object.keys(locationPrices);
    for (const loc of locKeys) {
      const p = locationPrices[loc]?.[selectedDuration];
      if (p != null && (bestPrice === null || p < bestPrice)) {
        bestPrice = p;
      }
    }

    return bestPrice;
  }, [selectedService, selectedLocation, selectedDuration, dbPrices, voStarting]);

  const activeService = SERVICE_OPTIONS.find((s) => s.id === selectedService);

  // Auto-select duration if service only has one
  const handleServiceSelect = (serviceId: ServiceType) => {
    setSelectedService(serviceId);
    setSelectedDuration(null);
    const service = SERVICE_OPTIONS.find((s) => s.id === serviceId);
    if (service?.durations.length === 1) {
      setSelectedDuration(service.durations[0].value);
    }
  };

  const bookingUrl = selectedService
    ? `/book?service=${selectedService}${selectedLocation ? `&location=${selectedLocation}` : ''}`
    : '/book';

  return (
    <section className="py-14 md:py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-4">
            <Calculator className="h-4 w-4" />
            Instant Quote
          </div>
          <h2 className="text-2xl md:text-3xl font-bold mb-2">
            Get Your Price in Seconds
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Select your service, location, and duration — no account needed.
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto">
          {/* Step 1: Service Type */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <p className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
              <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs">1</span>
              What do you need?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SERVICE_OPTIONS.map((service) => {
                const Icon = service.icon;
                const isActive = selectedService === service.id;
                return (
                  <button
                    key={service.id}
                    onClick={() => handleServiceSelect(service.id)}
                    className={`relative flex items-center gap-3 p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                      isActive
                        ? 'border-primary bg-primary/5 shadow-md'
                        : 'border-border hover:border-primary/30 bg-card'
                    }`}
                  >
                    <div className={`rounded-lg p-2 ${isActive ? 'bg-primary/10' : 'bg-muted'}`}>
                      <Icon className={`h-5 w-5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                    </div>
                    <span className={`font-medium ${isActive ? 'text-primary' : 'text-foreground'}`}>
                      {service.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Step 2: Location */}
          <AnimatePresence>
            {selectedService && (
              <motion.div
                className="mb-6"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <p className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                  <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs">2</span>
                  Where?
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedLocation(null)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all ${
                      selectedLocation === null
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-card border border-border hover:border-primary/30 text-foreground'
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Any Location
                  </button>
                  {HUBS.map((hub) => (
                    <button
                      key={hub.id}
                      onClick={() => setSelectedLocation(hub.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all ${
                        selectedLocation === hub.id
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-card border border-border hover:border-primary/30 text-foreground'
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      {hub.name}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Step 3: Duration (if multiple options) */}
          <AnimatePresence>
            {activeService && activeService.durations.length > 1 && (
              <motion.div
                className="mb-6"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <p className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                  <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs">3</span>
                  How long?
                </p>
                <div className="flex gap-2">
                  {activeService.durations.map((d) => (
                    <button
                      key={d.value}
                      onClick={() => setSelectedDuration(d.value)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all ${
                        selectedDuration === d.value
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-card border border-border hover:border-primary/30 text-foreground'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5" />
                      {d.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Result */}
          <AnimatePresence>
            {selectedService && selectedDuration && (
              <motion.div
                className="mt-8 bg-card border border-border rounded-2xl p-6 md:p-8 text-center shadow-sm"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <span className="text-sm font-medium text-muted-foreground">Your estimated price</span>
                </div>

                {calculatedPrice ? (
                  <>
                    <div className="mb-1">
                      <span className="text-xs text-muted-foreground">From</span>
                    </div>
                    <div className="mb-4">
                      <span className="text-4xl md:text-5xl font-bold text-foreground">
                        {formatNaira(calculatedPrice)}
                      </span>
                      <span className="text-muted-foreground text-lg ml-1">
                        /{selectedDuration === 'hourly' ? 'hr' : selectedDuration === 'daily' ? 'day' : 'mo'}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-6">
                      No setup fees. No hidden charges. Cancel anytime.
                    </p>
                  </>
                ) : (
                  <div className="mb-6">
                    <p className="text-lg text-muted-foreground">
                      Contact us for custom pricing
                    </p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row justify-center gap-3">
                  <Button size="lg" asChild className="group">
                    <Link to={bookingUrl}>
                      Book Now
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link to="/services">View All Plans</Link>
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default PricingCalculator;
