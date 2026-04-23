
import React from 'react';
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, Phone } from "lucide-react";

const CTASection = () => {
  return (
    <section className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground py-20">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          Ready to Elevate Your Business Presence?
        </h2>
        <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
          Join 500+ businesses that trust Workcentral for their professional address and support services. 
          Get started in as little as 24 hours.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" variant="secondary" asChild>
            <Link to="/services/virtual-office/subscribe?plan=standard&billing=monthly" className="group">
              Get Your Virtual Office
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
          <Button 
            size="lg" 
            variant="outline" 
            className="border-white/30 text-white hover:bg-white/10" 
            asChild
          >
            <Link to="/contact" className="flex items-center">
              <Phone className="mr-2 h-4 w-4" />
              Speak to Sales
            </Link>
          </Button>
        </div>
        
        <p className="mt-8 text-sm opacity-75">
          No long-term commitment required • Cancel anytime • Upgrade as you grow
        </p>
      </div>
    </section>
  );
};

export default CTASection;
