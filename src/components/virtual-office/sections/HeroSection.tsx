
import React from 'react';
import { Button } from "@/components/ui/button";
import { EnhancedButton } from "@/components/ui/enhanced-button";
import { Link } from "react-router-dom";
import { ArrowRight, Building2, Mail, Phone, MapPin, Star, Users, TrendingUp } from 'lucide-react';
import { TypewriterEffect } from '@/components/ui/typewriter-effect';
import { FloatingElements } from '@/components/ui/floating-elements';
import { TrustIndicators } from '@/components/ui/trust-indicators';
import { AnimatedStats } from '@/components/ui/animated-stats';
import { NetworkAwareImage } from "@/components/performance/NetworkAwareImage";
import virtualOfficeImage from '@/assets/virtual-office-service.jpg';

const HeroSection = () => {
  const typewriterTexts = [
    "Professional Business Address",
    "Mail & Reception Services", 
    "Seamless Business Growth",
    "Nigeria's #1 Choice"
  ];

  return (
    <section className="relative min-h-screen flex items-center py-20 overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <NetworkAwareImage
          src={virtualOfficeImage}
          alt="Workcentral Virtual Office - Professional business presence in Nigeria"
          className="w-full h-full object-cover"
          priority={true}
          width={1920}
          height={1080}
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
              <span className="text-sm font-medium text-primary">Nigeria's #1 Virtual Office Service</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight animate-fade-in" style={{ animationDelay: "200ms" }}>
              Your Professional 
              <span className="block text-primary mt-2">
                <TypewriterEffect 
                  texts={typewriterTexts}
                  className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary"
                />
              </span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl animate-fade-in" style={{ animationDelay: "600ms" }}>
              Workcentral's Virtual Office is more than a business address — it's a <strong>growth platform</strong>. 
              Get professional credibility, operational support, and flexible solutions tailored for modern businesses, 
              while operating lean and scaling rapidly.
            </p>

            {/* Service Highlights */}
            <div className="flex flex-wrap gap-3 mb-8 justify-center lg:justify-start animate-fade-in" style={{ animationDelay: "800ms" }}>
              <div className="flex items-center gap-2 glass-card px-4 py-2">
                <Building2 className="h-4 w-4 text-primary" />
                <span className="text-sm">Prime Business Address</span>
              </div>
              <div className="flex items-center gap-2 glass-card px-4 py-2">
                <Mail className="h-4 w-4 text-secondary" />
                <span className="text-sm">Mail & Reception Support</span>
              </div>
              <div className="flex items-center gap-2 glass-card px-4 py-2">
                <Phone className="h-4 w-4 text-primary" />
                <span className="text-sm">Professional Call Answering</span>
              </div>
              <div className="flex items-center gap-2 glass-card px-4 py-2">
                <TrendingUp className="h-4 w-4 text-secondary" />
                <span className="text-sm">Scale As You Grow</span>
              </div>
            </div>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8 animate-fade-in" style={{ animationDelay: "1000ms" }}>
              <EnhancedButton 
                size="xl" 
                variant="cta" 
                asChild
              >
              <Link to="/services/virtual-office/subscribe?plan=standard&billing=monthly" className="group flex items-center">
                Get Your Virtual Office
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </EnhancedButton>
              
              <Button 
                size="lg" 
                variant="outline" 
                className="glass-card hover:bg-primary/10 hover:border-primary/30 transition-all duration-300"
                asChild
              >
                <Link to="/contact">
                  Speak to Sales
                </Link>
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
                      <Star key={i} className={`h-4 w-4 ${i < 5 ? 'text-yellow-500 fill-current' : 'text-gray-300'}`} />
                    ))}
                  </div>
                  <span className="font-semibold">4.8/5</span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  "Very professional and serene environment. The team is very welcoming and the space is well maintained. Great for meetings and focused work."
                </p>
                <p className="text-xs font-medium">- Google Review</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
