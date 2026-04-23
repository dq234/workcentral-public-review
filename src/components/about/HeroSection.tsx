
import React from 'react';

const HeroSection = () => {
  return (
    <section className="bg-gradient-to-b from-primary/10 to-background pt-24 pb-16">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight text-center">
          About Workcentral
        </h1>
        <p className="text-xl mb-8 max-w-3xl mx-auto text-center text-muted-foreground">
          Empowering businesses with innovative workspace solutions since 2015
        </p>
      </div>
    </section>
  );
};

export default HeroSection;
