
import React from 'react';
import ServicesOverviewSection from './sections/ServicesOverviewSection';
import { useAuth } from "@/hooks/useAuth";

const SolutionsPage: React.FC = () => {
  // Safe usage of auth hook with optional chaining
  const auth = typeof window !== 'undefined' ? useAuth() : null;
  const user = auth?.user;
  
  return (
    <div className="flex flex-col min-h-screen">
      <div className="container mx-auto px-4">
        <div className="py-10">
          <h1 className="text-3xl md:text-4xl font-bold text-center mb-2">Our Complete Services</h1>
          <p className="text-center text-lg text-muted-foreground mb-8 max-w-3xl mx-auto">
            Everything your business needs to thrive - from virtual offices to comprehensive business services.
          </p>
          
          <ServicesOverviewSection />
        </div>
      </div>
    </div>
  );
};

export default SolutionsPage;
