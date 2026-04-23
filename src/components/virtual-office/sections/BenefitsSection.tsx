
import React from 'react';
import { CheckCircle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const benefits = [
  "Professional business address in prime Lagos locations",
  "Mail handling and forwarding services included",
  "Professional receptionist and call answering",
  "Access to meeting rooms when you need them",
  "Upgrade path to physical office space",
  "Networking and community events access",
  "No long-term lease commitments required",
  "Flexible plans that grow with your business"
];

const BenefitsSection = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          {/* Left - Content */}
          <div>
            <span className="inline-block text-primary font-semibold text-sm uppercase tracking-wider mb-3">
              Core Value Proposition
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              More Than an Address — A Growth Platform
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Workcentral's Virtual Office service delivers professional credibility, operational support, 
              and flexible solutions tailored to the needs of modern businesses — enabling you to operate 
              lean and scale rapidly without the overhead of traditional office space.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">{benefit}</span>
                </div>
              ))}
            </div>

            <Button size="lg" asChild>
              <Link to="/services/virtual-office/subscribe?plan=standard&billing=monthly" className="group">
                Get Started Today
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>

          {/* Right - Stats/Trust */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-primary/5 border border-primary/10 rounded-xl p-6 text-center">
              <div className="text-4xl font-bold text-primary mb-2">500+</div>
              <div className="text-sm text-muted-foreground">Businesses Trust Us</div>
            </div>
            <div className="bg-secondary/5 border border-secondary/10 rounded-xl p-6 text-center">
              <div className="text-4xl font-bold text-secondary mb-2">70%</div>
              <div className="text-sm text-muted-foreground">Cost Savings vs Lease</div>
            </div>
            <div className="bg-primary/5 border border-primary/10 rounded-xl p-6 text-center">
              <div className="text-4xl font-bold text-primary mb-2">24hr</div>
              <div className="text-sm text-muted-foreground">Setup Time</div>
            </div>
            <div className="bg-secondary/5 border border-secondary/10 rounded-xl p-6 text-center">
              <div className="text-4xl font-bold text-secondary mb-2">4.8★</div>
              <div className="text-sm text-muted-foreground">Google Rating</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
