
import React from 'react';

const HeroSection: React.FC = () => {
  return (
    <section className="bg-gradient-to-b from-primary/10 to-background pt-16 pb-20">
      <div className="container mx-auto px-4 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
          All-in-One Business Solution
        </h1>
        <p className="text-xl mb-8 max-w-3xl mx-auto text-muted-foreground">
          Setup your business, choose your workspace, and select digital tools - all in one place with exclusive bundle discounts.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4 items-center">
          <div className="bg-green-50 border border-green-200 p-4 rounded-md">
            <span className="text-green-700 font-medium">Bundle & Save: </span>
            <span className="text-green-600">
              Up to 15% discount when you combine our services!
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
