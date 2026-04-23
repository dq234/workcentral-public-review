
import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, Phone, Mail, MapPin } from 'lucide-react';

interface CTASectionProps {
  onViewPricing: () => void;
}

const CTASection: React.FC<CTASectionProps> = ({ onViewPricing }) => {
  return (
    <section className="py-20 bg-primary text-white">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Find Your Perfect Office Space?
          </h2>
          <p className="text-xl opacity-90 mb-10 max-w-3xl mx-auto">
            Join hundreds of successful businesses who have made WorkCentral their home. 
            Schedule a tour today and discover how the right workspace can transform your business.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              size="lg" 
              variant="secondary"
              onClick={onViewPricing}
              className="text-lg px-8 py-4"
            >
              View Pricing & Availability <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="text-lg px-8 py-4 border-white text-white hover:bg-white hover:text-primary"
              onClick={() => window.location.href = 'tel:+2342018880236'}
            >
              Schedule a Tour
            </Button>
          </div>

          {/* Contact Information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            <div className="flex flex-col items-center">
              <Phone className="h-8 w-8 mb-4 opacity-80" />
              <h3 className="font-semibold mb-2">Call Us</h3>
              <p className="opacity-80">+234 201 888 0236</p>
            </div>
            <div className="flex flex-col items-center">
              <Mail className="h-8 w-8 mb-4 opacity-80" />
              <h3 className="font-semibold mb-2">Email Us</h3>
              <p className="opacity-80">office@workcentral.ng</p>
            </div>
            <div className="flex flex-col items-center">
              <MapPin className="h-8 w-8 mb-4 opacity-80" />
              <h3 className="font-semibold mb-2">Visit Us</h3>
              <p className="opacity-80">Lagos, Abuja, Port Harcourt</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
