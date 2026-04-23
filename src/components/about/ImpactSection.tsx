
import React from 'react';
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const ImpactSection = () => {
  const stats = [
    { value: "150+", label: "Businesses Supported" },
    { value: "500+", label: "Entrepreneurs Assisted" },
    { value: "2", label: "Cities with Physical Locations" },
    { value: "95%", label: "Client Satisfaction Rate" }
  ];

  return (
    <section className="py-16 bg-primary/5">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold mb-12 text-center">Our Impact</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, index) => (
            <div key={index}>
              <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
              <p className="text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <h3 className="text-2xl font-semibold mb-4">Looking to the Future</h3>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-8">
            As we move forward, we're committed to expanding our impact across Nigeria and beyond, 
            continuing to innovate and provide the solutions businesses need to thrive in an 
            ever-changing economic landscape.
          </p>
          <Button size="lg" asChild>
            <Link to="/services">
              Explore Our Services <ChevronRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default ImpactSection;
