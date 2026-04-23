import React from 'react';
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Calendar, Phone, MapPin, Star, Building2 } from 'lucide-react';

const CTASection = () => {
  const navigate = useNavigate();
  
  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900" />
      <div className="absolute inset-0 bg-pattern opacity-10" />
      
      {/* Floating Elements */}
      <div className="absolute top-10 left-10 animate-float">
        <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center">
          <Building2 className="h-8 w-8 text-white" />
        </div>
      </div>
      <div className="absolute bottom-20 right-16 animate-float" style={{ animationDelay: '1s' }}>
        <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center">
          <Star className="h-6 w-6 text-white" />
        </div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md border border-white/30 rounded-full px-4 py-2 mb-8 animate-scale-in">
            <Star className="h-4 w-4 text-yellow-400" />
            <span className="text-sm font-medium text-white">Find Your Perfect Office Space</span>
          </div>

          {/* Main Heading */}
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 animate-fade-in">
            Ready to Move In? 
            <span className="block text-white/90">Book a Tour Today</span>
          </h2>
          
          <p className="text-xl text-white/90 mb-12 max-w-3xl mx-auto animate-fade-in" style={{ animationDelay: "200ms" }}>
            Visit our locations and find the perfect workspace for your team. 
            Schedule a tour and see why 500+ businesses call WorkCentral home.
          </p>

          {/* CTA Options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 animate-fade-in" style={{ animationDelay: "400ms" }}>
            {/* Primary CTA */}
            <div className="md:col-span-1">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 h-full">
                <Calendar className="h-8 w-8 text-white mb-4 mx-auto" />
                <h3 className="text-lg font-semibold text-white mb-2">Schedule a Tour</h3>
                <p className="text-sm text-white/80 mb-4">Visit our locations and find your space</p>
                <Button 
                  variant="secondary" 
                  size="lg"
                  className="w-full bg-white text-gray-900 hover:bg-gray-100"
                  onClick={() => window.open('https://wa.me/2349162157000?text=Hi%2C%20I%20would%20like%20to%20schedule%20a%20tour%20of%20your%20office%20spaces.', '_blank')}
                >
                  Book Tour <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Quick Contact */}
            <div className="md:col-span-1">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 h-full">
                <Phone className="h-8 w-8 text-white mb-4 mx-auto" />
                <h3 className="text-lg font-semibold text-white mb-2">Speak to Sales</h3>
                <p className="text-sm text-white/80 mb-4">Get personalized recommendations</p>
                <Button 
                  variant="outline" 
                  size="lg"
                  className="w-full bg-transparent border-white text-white hover:bg-white hover:text-gray-900"
                  onClick={() => navigate('/contact')}
                >
                  Call Now <Phone className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* View Locations */}
            <div className="md:col-span-1">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 h-full">
                <MapPin className="h-8 w-8 text-white mb-4 mx-auto" />
                <h3 className="text-lg font-semibold text-white mb-2">Our Locations</h3>
                <p className="text-sm text-white/80 mb-4">Browse all available office spaces</p>
                <Button 
                  variant="outline" 
                  size="lg"
                  className="w-full bg-transparent border-white text-white hover:bg-white hover:text-gray-900"
                  onClick={() => navigate('/spaces')}
                >
                  View Locations <MapPin className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Trust Elements */}
          <div className="flex flex-wrap items-center justify-center gap-8 text-white/80 animate-fade-in" style={{ animationDelay: "600ms" }}>
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-300" />
              <span className="text-sm">4.9/5 Rating</span>
            </div>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              <span className="text-sm">500+ Happy Tenants</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              <span className="text-sm">3 Prime Locations</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;