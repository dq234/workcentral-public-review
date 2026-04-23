
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { ChevronRight } from 'lucide-react';
import BusinessJourneyMap from '../BusinessJourneyMap';

const BusinessJourneySection: React.FC = () => {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Your Workspace Journey</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            From virtual presence to physical spaces, we support your growth at every stage. Find the right workspace solution for where you are today.
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <BusinessJourneyMap horizontal={true} size="md" />
        </div>
        
        <div className="mt-8 text-center">
          <Button variant="outline" className="group" asChild>
            <Link to="/spaces" className="flex items-center">
              Explore All Spaces
              <ChevronRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default BusinessJourneySection;
