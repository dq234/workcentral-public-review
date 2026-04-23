
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Check } from 'lucide-react';
import seamlessIntegrationDiagram from "@/assets/seamless-integration-diagram.jpg";

const IntegrationSection: React.FC = () => {
  return (
    <section className="bg-slate-50 py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">Seamless Integration</h2>
            <p className="text-lg mb-6 text-muted-foreground">
              All our digital tools work together in perfect harmony. Share data between tools, 
              create automated workflows, and eliminate the hassle of managing multiple systems.
            </p>
            <ul className="space-y-4">
              <li className="flex items-start">
                <Check className="h-5 w-5 text-primary mt-1 mr-3" />
                <span>Single sign-on for all tools</span>
              </li>
              <li className="flex items-start">
                <Check className="h-5 w-5 text-primary mt-1 mr-3" />
                <span>Unified dashboard for business insights</span>
              </li>
              <li className="flex items-start">
                <Check className="h-5 w-5 text-primary mt-1 mr-3" />
                <span>Auto-sync data between all tools</span>
              </li>
              <li className="flex items-start">
                <Check className="h-5 w-5 text-primary mt-1 mr-3" />
                <span>Industry-leading security standards</span>
              </li>
            </ul>
            <Button className="mt-8 bg-bizavest-blue hover:bg-bizavest-blue/90" asChild>
              <Link to="/auth?redirect=app/tools/cross-tool-integration">
                Learn About Integration
              </Link>
            </Button>
          </div>
          <div className="rounded-lg overflow-hidden shadow-xl">
            <img 
              src={seamlessIntegrationDiagram} 
              alt="Seamless digital tool integration diagram showing connected business systems" 
              className="w-full h-auto"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default IntegrationSection;
