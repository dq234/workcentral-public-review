
import React from "react";
import { Button } from "@/components/ui/button";

interface PartnershipHeroProps {
  title: string;
  description: string;
  ctaText?: string;
  ctaButton?: React.ReactNode;
}

const PartnershipHero: React.FC<PartnershipHeroProps> = ({ 
  title, 
  description, 
  ctaText, 
  ctaButton 
}) => {
  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-primary/10 to-background">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            {title}
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8">
            {description}
          </p>
          {ctaButton || (ctaText && (
            <Button size="lg">
              {ctaText}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PartnershipHero;
