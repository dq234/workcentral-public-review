/**
 * CoworkingBookingExperience — Single coworking booking module for both routes.
 * 
 * mode="marketing": Hero + trust badges + features list + booking wizard (for /services/coworking)
 * mode="booking":   Booking wizard only (for /book?service=coworking)
 * 
 * Both modes share the same CoworkingBookingPanel, pricing hooks, and checkout pipeline.
 * SEO metadata is NOT included — page wrappers handle that.
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Sparkles,
  Check,
  Wifi,
  Zap,
  Wind,
  Users,
} from 'lucide-react';
import { CoworkingBookingPanel } from '@/components/booking/CoworkingBookingPanel';
import type { CoworkingAccessSelection } from '@/types/coworking';

interface CoworkingBookingExperienceProps {
  mode: 'marketing' | 'booking';
  /** Whether membership pass shows extra features */
  isMembership?: boolean;
}

const CoworkingBookingExperience: React.FC<CoworkingBookingExperienceProps> = ({
  mode,
  isMembership = false,
}) => {
  const navigate = useNavigate();

  const handleComplete = (data: {
    selection: CoworkingAccessSelection;
    priceBreakdown: { basePrice: number; packagesTotal: number; subtotal: number; total: number; currency: string; items: { label: string; amount: number }[] };
    locationName: string;
    passTypeName: string;
    paymentProvider: 'paystack' | 'flutterwave';
  }) => {
    sessionStorage.setItem('coworking_selection', JSON.stringify({
      ...data.selection,
      priceBreakdown: data.priceBreakdown,
      paymentProvider: data.paymentProvider,
      locationName: data.locationName,
      passTypeName: data.passTypeName,
    }));
    navigate('/services/coworking/checkout');
  };

  const handleBack = () => {
    if (mode === 'booking') {
      window.history.back();
    } else {
      navigate('/services');
    }
  };

  return (
    <div>
      {/* Marketing-only Hero */}
      {mode === 'marketing' && (
        <section className="relative pt-24 pb-12 bg-gradient-to-br from-primary/10 via-background to-secondary/10 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-float" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              <Badge className="mb-4 bg-primary/10 text-primary border-0">
                <Sparkles className="h-3 w-3 mr-1" />
                Flexible Access
              </Badge>
              <h1 className="heading-1 mb-4">
                Get <span className="text-gradient">Coworking Access</span>
              </h1>
              <p className="body-large mb-6">
                Choose your hub, pick your pass, and start working. Flexible access across our premium locations.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Shared Booking Wizard */}
      <CoworkingBookingPanel
        onComplete={handleComplete}
        onBack={handleBack}
      />

      {/* Marketing-only Features */}
      {mode === 'marketing' && (
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <Card className="border-0 bg-background shadow-lg max-w-2xl mx-auto">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4">What's Included</h3>
                <ul className="grid sm:grid-cols-2 gap-3 text-sm">
                  <FeatureItem icon={<Wifi className="h-4 w-4" />} label="High-speed WiFi" />
                  <FeatureItem icon={<Zap className="h-4 w-4" />} label="Power & charging stations" />
                  <FeatureItem icon={<Wind className="h-4 w-4" />} label="Air conditioning" />
                  <FeatureItem icon={<Users className="h-4 w-4" />} label="Community events access" />
                  {isMembership && (
                    <>
                      <FeatureItem icon={<Check className="h-4 w-4" />} label="Meeting room credits" />
                      <FeatureItem icon={<Check className="h-4 w-4" />} label="Member directory access" />
                    </>
                  )}
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>
      )}
    </div>
  );
};

const FeatureItem = ({ icon, label }: { icon: React.ReactNode; label: string }) => (
  <li className="flex items-center gap-2 text-muted-foreground">
    <span className="text-secondary">{icon}</span>
    {label}
  </li>
);

export default CoworkingBookingExperience;
