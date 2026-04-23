
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { EnhancedButton } from "@/components/ui/enhanced-button";
import { ArrowRight, Zap, BarChart3, Users, Settings, Star, TrendingUp, Shield } from 'lucide-react';
import { TypewriterEffect } from '@/components/ui/typewriter-effect';
import { FloatingElements } from '@/components/ui/floating-elements';
import { TrustIndicators } from '@/components/ui/trust-indicators';
import { AnimatedStats } from '@/components/ui/animated-stats';

const HeroSection: React.FC = () => {
  const typewriterTexts = [
    "Business Management Software",
    "HR & Payroll Automation",
    "CRM & Sales Tools",
    "Complete Digital Suite"
  ];

  return (
    <section className="relative min-h-screen flex items-center py-20 overflow-hidden">
      {/* Background with Gradient Overlay */}
      <div className="absolute inset-0 z-0">
        <div 
          className="w-full h-full bg-cover bg-center"
          style={{ 
            backgroundImage: 'url(https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2015&q=80)',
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
              <Zap className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">All-in-One Business Platform</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight animate-fade-in" style={{ animationDelay: "200ms" }}>
              Streamline Your Operations:
              <span className="block text-primary mt-2">
                <TypewriterEffect 
                  texts={typewriterTexts}
                  className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary"
                />
              </span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl animate-fade-in" style={{ animationDelay: "600ms" }}>
              Powerful digital solutions to <strong>automate operations</strong>, boost productivity, and scale your business. 
              From HR & payroll to CRM and analytics — everything you need in one platform.
            </p>

            {/* Service Highlights */}
            <div className="flex flex-wrap gap-3 mb-8 justify-center lg:justify-start animate-fade-in" style={{ animationDelay: "800ms" }}>
              <div className="flex items-center gap-2 glass-card px-4 py-2">
                <BarChart3 className="h-4 w-4 text-primary" />
                <span className="text-sm">Analytics Dashboard</span>
              </div>
              <div className="flex items-center gap-2 glass-card px-4 py-2">
                <Users className="h-4 w-4 text-secondary" />
                <span className="text-sm">HR & Payroll</span>
              </div>
              <div className="flex items-center gap-2 glass-card px-4 py-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span className="text-sm">Sales CRM</span>
              </div>
              <div className="flex items-center gap-2 glass-card px-4 py-2">
                <Settings className="h-4 w-4 text-secondary" />
                <span className="text-sm">Workflow Automation</span>
              </div>
              <div className="flex items-center gap-2 glass-card px-4 py-2">
                <Shield className="h-4 w-4 text-primary" />
                <span className="text-sm">Enterprise Security</span>
              </div>
            </div>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8 animate-fade-in" style={{ animationDelay: "1000ms" }}>
              <EnhancedButton 
                size="xl" 
                variant="cta" 
                asChild
              >
                <Link to="/services/digital-tools" className="group flex items-center">
                  Explore All Tools
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </EnhancedButton>
              
              <Button 
                size="lg" 
                variant="outline" 
                className="glass-card hover:bg-primary/10 hover:border-primary/30 transition-all duration-300"
                asChild
              >
                <Link to="/contact?type=demo">
                  Schedule a Demo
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
                      <Star key={i} className="h-4 w-4 text-yellow-500 fill-current" />
                    ))}
                  </div>
                  <span className="font-semibold">4.8/5</span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  "The business tools have transformed how we manage our operations. HR, payroll, and client management all in one place — game changer for our team."
                </p>
                <p className="text-xs font-medium">- Johnmark Uzoaga, Startup Founder</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
