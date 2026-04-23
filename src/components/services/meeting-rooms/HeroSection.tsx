
import React from 'react';
import { Button } from '@/components/ui/button';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { ArrowRight, Tv, Video, Wifi, Coffee, Users, Star, Clock, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { TypewriterEffect } from '@/components/ui/typewriter-effect';
import { FloatingElements } from '@/components/ui/floating-elements';
import { TrustIndicators } from '@/components/ui/trust-indicators';
import { AnimatedStats } from '@/components/ui/animated-stats';

const HeroSection = () => {
  const navigate = useNavigate();

  const typewriterTexts = [
    "Professional Meeting Rooms",
    "Modern Conference Spaces",
    "Executive Boardrooms",
    "Training Facilities"
  ];

  const handleBrowseRooms = () => {
    navigate('/spaces/meeting-rooms');
  };

  const handleRequestQuote = () => {
    window.open('https://wa.me/2349162157000?text=Hi%2C%20I%27d%20like%20to%20request%20a%20quote%20for%20meeting%20room%20booking.', '_blank');
  };

  return (
    <section className="relative min-h-screen flex items-center py-20 overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <div 
          className="w-full h-full bg-cover bg-center"
          style={{ 
            backgroundImage: 'url(https://images.unsplash.com/photo-1497366216548-37526070297c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2069&q=80)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background/95 via-background/85 to-background/90" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/20 via-transparent to-secondary/10" />
      </div>

      {/* Floating Elements */}
      <FloatingElements />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Content */}
          <div className="text-center lg:text-left animate-fade-in">
            {/* Premium Badge */}
            <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-md border border-primary/20 rounded-full px-4 py-2 mb-6 animate-scale-in">
              <Star className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Lagos' Premier Meeting Facilities</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight animate-fade-in" style={{ animationDelay: "200ms" }}>
              Book Your Perfect Space:
              <span className="block text-primary mt-2">
                <TypewriterEffect 
                  texts={typewriterTexts}
                  className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary"
                />
              </span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl animate-fade-in" style={{ animationDelay: "600ms" }}>
              Fully equipped meeting rooms and conference facilities designed to elevate your business presentations and team collaborations. 
              <strong> Book by the hour</strong> — starting from just ₦15,000/hour.
            </p>

            {/* Service Highlights */}
            <div className="flex flex-wrap gap-3 mb-8 justify-center lg:justify-start animate-fade-in" style={{ animationDelay: "800ms" }}>
              <div className="flex items-center gap-2 glass-card px-4 py-2">
                <Tv className="h-4 w-4 text-primary" />
                <span className="text-sm">Smart Displays</span>
              </div>
              <div className="flex items-center gap-2 glass-card px-4 py-2">
                <Video className="h-4 w-4 text-secondary" />
                <span className="text-sm">Video Conferencing</span>
              </div>
              <div className="flex items-center gap-2 glass-card px-4 py-2">
                <Wifi className="h-4 w-4 text-primary" />
                <span className="text-sm">High-Speed WiFi</span>
              </div>
              <div className="flex items-center gap-2 glass-card px-4 py-2">
                <Coffee className="h-4 w-4 text-secondary" />
                <span className="text-sm">Refreshments</span>
              </div>
              <div className="flex items-center gap-2 glass-card px-4 py-2">
                <Users className="h-4 w-4 text-primary" />
                <span className="text-sm">4-50 Capacity</span>
              </div>
            </div>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8 animate-fade-in" style={{ animationDelay: "1000ms" }}>
              <EnhancedButton 
                size="xl" 
                variant="cta" 
                onClick={handleBrowseRooms}
                className="group"
              >
                Browse Meeting Rooms
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </EnhancedButton>
              
              <Button 
                size="lg" 
                variant="outline" 
                className="glass-card hover:bg-primary/10 hover:border-primary/30 transition-all duration-300"
                onClick={handleRequestQuote}
              >
                Request Custom Quote
              </Button>
            </div>

            {/* Trust Indicators */}
            <TrustIndicators />
          </div>

          {/* Right Column - Stats */}
          <div className="animate-fade-in" style={{ animationDelay: "1200ms" }}>
            <AnimatedStats />
            
            {/* Additional Trust Elements */}
            <div className="mt-8 text-center">
              <div className="glass-card p-6">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-yellow-500 fill-current" />
                    ))}
                  </div>
                  <span className="font-semibold">4.9/5</span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  "The meeting room was perfect for our client presentation. Professional setup, reliable AV equipment, and excellent service from the team."
                </p>
                <p className="text-xs font-medium">- Okechukwu Peter, Business Consultant</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
