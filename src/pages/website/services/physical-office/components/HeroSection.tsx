
import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, MapPin, Users, Clock } from 'lucide-react';

interface HeroSectionProps {
  onGetStarted: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onGetStarted }) => {
  return (
    <section className="relative bg-gradient-to-br from-blue-50 to-indigo-100 py-20 overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Premium <span className="text-primary">Office Spaces</span> for Modern Businesses
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            From private executive suites to collaborative coworking spaces, find the perfect workspace 
            solution that grows with your business in prime Lagos locations.
          </p>
          
          {/* Key Benefits */}
          <div className="flex flex-wrap justify-center gap-6 mb-10">
            <div className="flex items-center gap-2 text-gray-700">
              <MapPin className="h-5 w-5 text-primary" />
              <span className="font-medium">Prime Locations</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Users className="h-5 w-5 text-primary" />
              <span className="font-medium">Flexible Terms</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Clock className="h-5 w-5 text-primary" />
              <span className="font-medium">24/7 Access</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              onClick={onGetStarted}
              className="text-lg px-8 py-4"
            >
              Get Started Today <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="text-lg px-8 py-4"
              onClick={() => document.getElementById('office-types')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Explore Options
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
