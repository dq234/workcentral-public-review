
import React from 'react';

const HeroSection: React.FC = () => {
  return (
    <div className="bg-primary/10 py-20">
      <div className="container mx-auto px-4 text-center">
        <h1 className="text-4xl font-bold mb-6">Find Your Perfect Workspace</h1>
        <p className="text-xl max-w-2xl mx-auto text-muted-foreground">
          Choose from private offices, coworking spaces, meeting rooms, and training rooms to fit your business needs.
        </p>
      </div>
    </div>
  );
};

export default HeroSection;
