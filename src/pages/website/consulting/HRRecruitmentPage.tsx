import React from 'react';
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import { Button } from '@/components/ui/button';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, Search, Star, Target, CheckCircle, Briefcase, UserCheck, Clock } from 'lucide-react';
import { TypewriterEffect } from '@/components/ui/typewriter-effect';
import { FloatingElements } from '@/components/ui/floating-elements';
import { TrustIndicators } from '@/components/ui/trust-indicators';
import { AnimatedStats } from '@/components/ui/animated-stats';

const HRRecruitmentPage: React.FC = () => {
  const typewriterTexts = [
    "Top Talent Acquisition",
    "Executive Search",
    "HR Consulting",
    "Team Building Solutions"
  ];

  return (
    <WebsiteLayout>
      <div className="min-h-screen">
        {/* Enhanced Hero Section */}
        <section className="relative min-h-screen flex items-center py-20 overflow-hidden">
          {/* Background with Gradient Overlay */}
          <div className="absolute inset-0 z-0">
            <div 
              className="w-full h-full bg-cover bg-center"
              style={{ 
                backgroundImage: 'url(https://images.unsplash.com/photo-1521737711867-e3b97375f902?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80)',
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
                  <Users className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Nigeria's Trusted Recruitment Partner</span>
                </div>

                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight animate-fade-in" style={{ animationDelay: "200ms" }}>
                  Build Your Dream Team:
                  <span className="block text-primary mt-2">
                    <TypewriterEffect 
                      texts={typewriterTexts}
                      className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary"
                    />
                  </span>
                </h1>
                
                <p className="text-xl text-muted-foreground mb-8 max-w-2xl animate-fade-in" style={{ animationDelay: "600ms" }}>
                  From talent sourcing to onboarding, we help you <strong>find, hire, and retain</strong> the best talent for your organization. 
                  Strategic HR solutions that drive business growth.
                </p>

                {/* Service Highlights */}
                <div className="flex flex-wrap gap-3 mb-8 justify-center lg:justify-start animate-fade-in" style={{ animationDelay: "800ms" }}>
                  <div className="flex items-center gap-2 glass-card px-4 py-2">
                    <Search className="h-4 w-4 text-primary" />
                    <span className="text-sm">Talent Sourcing</span>
                  </div>
                  <div className="flex items-center gap-2 glass-card px-4 py-2">
                    <Briefcase className="h-4 w-4 text-secondary" />
                    <span className="text-sm">Executive Search</span>
                  </div>
                  <div className="flex items-center gap-2 glass-card px-4 py-2">
                    <Target className="h-4 w-4 text-primary" />
                    <span className="text-sm">HR Strategy</span>
                  </div>
                  <div className="flex items-center gap-2 glass-card px-4 py-2">
                    <UserCheck className="h-4 w-4 text-secondary" />
                    <span className="text-sm">Onboarding Support</span>
                  </div>
                  <div className="flex items-center gap-2 glass-card px-4 py-2">
                    <Clock className="h-4 w-4 text-primary" />
                    <span className="text-sm">Fast Placements</span>
                  </div>
                </div>
                
                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8 animate-fade-in" style={{ animationDelay: "1000ms" }}>
                  <EnhancedButton 
                    size="xl" 
                    variant="cta" 
                    asChild
                  >
                    <Link to="/contact" className="group flex items-center">
                      Start Recruiting
                      <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </EnhancedButton>
                  
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="glass-card hover:bg-primary/10 hover:border-primary/30 transition-all duration-300"
                    asChild
                  >
                    <Link to="/book">
                      HR Consultation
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
                      <span className="font-semibold">4.9/5</span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      "WorkCentral helped us hire our entire tech team in just 6 weeks. Their understanding of our culture and needs was exceptional."
                    </p>
                    <p className="text-xs font-medium">- Tech Startup CEO, Lagos</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12 animate-fade-in">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Recruitment Services</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Comprehensive solutions for all your hiring and HR needs
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-8 bg-card rounded-xl border shadow-sm hover:shadow-lg transition-shadow animate-fade-in" style={{ animationDelay: "200ms" }}>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Search className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Talent Sourcing</h3>
                <p className="text-muted-foreground mb-4">Find the right candidates for your roles with our extensive talent network and AI-powered matching.</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Job posting & advertising</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Candidate screening</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Skills assessment</li>
                </ul>
              </div>
              
              <div className="p-8 bg-card rounded-xl border shadow-sm hover:shadow-lg transition-shadow animate-fade-in" style={{ animationDelay: "400ms" }}>
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                  <Target className="h-6 w-6 text-secondary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">HR Consulting</h3>
                <p className="text-muted-foreground mb-4">Strategic HR guidance to optimize your people operations and drive organizational excellence.</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> HR policy development</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Performance management</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Compensation planning</li>
                </ul>
              </div>
              
              <div className="p-8 bg-card rounded-xl border shadow-sm hover:shadow-lg transition-shadow animate-fade-in" style={{ animationDelay: "600ms" }}>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Employee Relations</h3>
                <p className="text-muted-foreground mb-4">Foster a positive workplace culture that attracts and retains top talent.</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Culture development</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Employee engagement</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Conflict resolution</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-primary/10 to-secondary/10">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 animate-fade-in">Ready to Build Your Dream Team?</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: "200ms" }}>
              Let's discuss how we can help you attract, hire, and retain the best talent for your organization.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in" style={{ animationDelay: "400ms" }}>
              <EnhancedButton size="xl" variant="cta" asChild>
                <Link to="/contact" className="group flex items-center">
                  Get Started Today
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </EnhancedButton>
              <Button size="lg" variant="outline" asChild>
                <Link to="/book">Schedule a Call</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </WebsiteLayout>
  );
};

export default HRRecruitmentPage;
