
import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, Phone, Mail, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { resolveCtaHref } from '@/lib/journeys/resolveServiceJourney';

const CTASection = () => {
  const navigate = useNavigate();

  const handleBookNow = () => {
    const { href } = resolveCtaHref({
      serviceKey: 'meeting-rooms',
      intent: 'book_now',
      resourceId: 'meeting-rooms',
      query: { source: 'services-meeting-rooms-cta' },
    });
    navigate(href);
  };

  const handleCheckAvailability = () => {
    window.open('https://wa.me/2349162157000?text=Hi%2C%20I%27d%20like%20to%20check%20meeting%20room%20availability.', '_blank');
  };

  return (
    <section className="py-20 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">
            Book Your Meeting Room Today
          </h2>
          <p className="text-xl opacity-90 mb-10 max-w-3xl mx-auto">
            Don't let venue constraints limit your success. Book a professional meeting space 
            and make every meeting count with our world-class facilities and support.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              size="lg" 
              variant="secondary"
              onClick={handleBookNow}
              className="text-lg px-8 py-4"
            >
              Book Now <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="text-lg px-8 py-4 border-primary-foreground/30 hover:bg-primary-foreground/10"
              onClick={handleCheckAvailability}
            >
              Check Availability
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            <div className="flex flex-col items-center">
              <Phone className="h-8 w-8 mb-4 opacity-80" />
              <h3 className="font-semibold mb-2">Quick Booking</h3>
              <p className="opacity-80">Call our booking line</p>
            </div>
            <div className="flex flex-col items-center">
              <Mail className="h-8 w-8 mb-4 opacity-80" />
              <h3 className="font-semibold mb-2">Email Support</h3>
              <p className="opacity-80">meetings@workcentral.ng</p>
            </div>
            <div className="flex flex-col items-center">
              <Clock className="h-8 w-8 mb-4 opacity-80" />
              <h3 className="font-semibold mb-2">Available 24/7</h3>
              <p className="opacity-80">Online booking system</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
