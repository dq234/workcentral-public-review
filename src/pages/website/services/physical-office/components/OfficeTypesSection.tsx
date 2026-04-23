import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Badge } from '@/components/ui/badge';
import { Building2, Users2, ArrowRight, Check, MapPin, Calendar, TrendingDown } from 'lucide-react';

const locationData = [
  { id: 'alaka-estate-surulere', name: 'Alaka Estate', suites: 15, minRate: 350000, maxRate: 700000, availableNow: 3 },
  { id: 'lagos-ilupeju', name: 'Ilupeju', suites: 5, minRate: 350000, maxRate: 550000, availableNow: 1 },
  { id: 'lagos-ogunlana', name: 'Ogunlana', suites: 5, minRate: 250000, maxRate: 450000, availableNow: 0 },
];

const tenureOptions = [
  { label: 'Monthly', discount: null },
  { label: 'Quarterly', discount: '5% off' },
  { label: '6 Months', discount: '7.5% off' },
  { label: 'Annual', discount: '10% off' },
];

const formatNaira = (amount: number) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format(amount);

const OfficeTypesSection: React.FC = () => {
  const navigate = useNavigate();

  const totalSuites = locationData.reduce((s, l) => s + l.suites, 0);
  const totalAvailable = locationData.reduce((s, l) => s + l.availableNow, 0);
  const globalMin = Math.min(...locationData.map(l => l.minRate));

  return (
    <section id="office-types" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Private Offices — Live Availability
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            {totalSuites} fully furnished suites across 3 Lagos locations.
            Choose your suite, see pricing, and move in as soon as it's available.
          </p>
        </div>

        {/* Inventory Trust Signals */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          <div className="flex items-center gap-2 bg-background border border-border rounded-full px-5 py-2.5 shadow-sm">
            <Building2 className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">{totalSuites} private offices across 3 locations</span>
          </div>
          <div className="flex items-center gap-2 bg-background border border-border rounded-full px-5 py-2.5 shadow-sm">
            <Calendar className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium text-foreground">{totalAvailable} suites available now</span>
          </div>
          <div className="flex items-center gap-2 bg-background border border-border rounded-full px-5 py-2.5 shadow-sm">
            <TrendingDown className="h-4 w-4 text-secondary" />
            <span className="text-sm font-medium text-foreground">Save up to 10% on annual leases</span>
          </div>
        </div>

        {/* Location Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {locationData.map((location) => (
            <div key={location.id} className="bg-background rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow border border-border relative">
              {location.availableNow > 0 && (
                <Badge className="absolute top-4 right-4 bg-green-600 text-white">
                  {location.availableNow} Available Now
                </Badge>
              )}
              {location.availableNow === 0 && (
                <Badge variant="secondary" className="absolute top-4 right-4">
                  Waitlist Open
                </Badge>
              )}

              <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                <MapPin className="h-7 w-7 text-primary" />
              </div>

              <h3 className="text-2xl font-bold text-foreground mb-1">{location.name}</h3>
              <p className="text-muted-foreground mb-4">{location.suites} private suites</p>

              <div className="text-2xl font-bold text-primary mb-1">
                {formatNaira(location.minRate)} – {formatNaira(location.maxRate)}
              </div>
              <p className="text-sm text-muted-foreground mb-6">per month · price varies by suite size</p>

              <div className="space-y-2 mb-8">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                  Fully furnished & move-in ready
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                  24/7 secure access
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                  All utilities included
                </div>
              </div>

              <EnhancedButton
                variant="cta"
                className="w-full"
                onClick={() => navigate(`/book?service=private-office&location=${location.id}&source=services-private-offices`)}
              >
                View Available Suites <ArrowRight className="ml-2 h-4 w-4" />
              </EnhancedButton>
            </div>
          ))}
        </div>

        {/* Tenure Discount Strip */}
        <div className="bg-background border border-border rounded-2xl p-6 max-w-3xl mx-auto shadow-sm">
          <h4 className="text-center font-semibold text-foreground mb-4">Lease Term Discounts</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {tenureOptions.map((t) => (
              <div key={t.label} className="text-center p-3 rounded-xl bg-muted/50">
                <div className="font-semibold text-foreground">{t.label}</div>
                <div className="text-sm text-primary font-medium">
                  {t.discount ?? 'Standard rate'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Coworking Mention */}
        <div className="mt-12 text-center">
          <div className="inline-flex flex-col sm:flex-row items-center gap-4 bg-background border border-border rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <Users2 className="h-6 w-6 text-secondary" />
              <div className="text-left">
                <p className="font-semibold text-foreground">Need a flexible desk instead?</p>
                <p className="text-sm text-muted-foreground">Coworking from ₦5,000/day · Hot desks & dedicated options</p>
              </div>
            </div>
            <Button variant="outline" onClick={() => navigate('/services/coworking')}>
              Book Coworking <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OfficeTypesSection;
