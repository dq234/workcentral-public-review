import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { EnhancedButton } from "@/components/ui/enhanced-button";
import { ArrowRight, Building2, MessageSquare, Calendar, CheckCircle, Star } from 'lucide-react';
import { resolveCtaHref } from '@/lib/journeys/resolveServiceJourney';

const OfficePricingSection = () => {
  const navigate = useNavigate();

  return (
    <section id="pricing" className="py-20 bg-gradient-to-br from-muted/50 to-primary/5">
      <div className="container mx-auto px-4">
        {/* Two-path layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">

          {/* Path A — Self-Serve (Primary) */}
          <div className="bg-background rounded-2xl border-2 border-primary p-8 shadow-xl relative">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <div className="bg-gradient-to-r from-primary to-secondary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2">
                <Star className="h-4 w-4" />
                Recommended
              </div>
            </div>

            <div className="text-center mb-6 mt-2">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Building2 className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">Browse & Book Online</h3>
              <p className="text-muted-foreground">
                See live suite availability, pricing by location, and lease terms — then book instantly.
              </p>
            </div>

            <ul className="space-y-3 mb-8">
              {[
                'View all suites with real-time availability',
                'Transparent per-suite pricing',
                'Choose your lease term (monthly to annual)',
                'Secure your suite with instant hold',
                'Move in as soon as it\'s available',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground text-sm">{item}</span>
                </li>
              ))}
            </ul>

            <EnhancedButton
              variant="cta"
              size="lg"
              className="w-full"
              onClick={() => {
                const { href } = resolveCtaHref({
                  serviceKey: 'private-office',
                  intent: 'view_suites',
                  locationId: 'all',
                  query: { source: 'services-private-offices' },
                });
                navigate(href);
              }}
            >
              View Available Private Offices
              <ArrowRight className="ml-2 h-4 w-4" />
            </EnhancedButton>

            <p className="text-xs text-muted-foreground text-center mt-3">
              Prices from ₦250,000/month — varies by location &amp; suite
            </p>
          </div>

          {/* Path B — Assisted Leasing (Secondary) */}
          <div className="bg-background rounded-2xl border border-border p-8 shadow-lg">
            <div className="text-center mb-6">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-secondary/10 flex items-center justify-center">
                <MessageSquare className="h-7 w-7 text-secondary" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">Prefer a Guided Experience?</h3>
              <p className="text-muted-foreground">
                Need help choosing, want a custom setup, or prefer to tour first? Our team will guide you.
              </p>
            </div>

            <ul className="space-y-3 mb-8">
              {[
                'Schedule an in-person tour',
                'Get personalized suite recommendations',
                'Custom fit-out & branding options',
                'Assisted lease & onboarding',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground text-sm">{item}</span>
                </li>
              ))}
            </ul>

            <Button
              variant="outline"
              size="lg"
              className="w-full border-2 hover:bg-secondary/10 transition-all duration-300"
              onClick={() => window.open('https://wa.me/2349162157000?text=Hi%2C%20I%20would%20like%20to%20schedule%20a%20tour%20of%20your%20private%20office%20spaces.', '_blank')}
            >
              Talk to a Workspace Advisor
              <MessageSquare className="ml-2 h-4 w-4" />
            </Button>

            <p className="text-xs text-muted-foreground text-center mt-3">
              Response within 2 hours · No commitment required
            </p>
          </div>
        </div>

        {/* Bottom Trust */}
        <div className="mt-12 text-center">
          <div className="inline-block bg-background border border-border rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Star className="h-5 w-5 text-yellow-500" />
              <span className="font-semibold text-foreground">Flexible Lease Terms</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Start monthly or save up to 10% with an annual commitment. 
              All leases include utilities, internet, and 24/7 access.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OfficePricingSection;
