
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { ArrowRight } from 'lucide-react';

const BusinessSetupServicePage = () => {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-6">
          Comprehensive Business Setup Services
        </h1>
        <p className="text-xl text-muted-foreground mb-10">
          Transform your business idea into a thriving enterprise with our end-to-end business setup solutions.
        </p>
        
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <div className="bg-background border rounded-lg p-6 shadow-sm">
            <h2 className="text-2xl font-semibold mb-4">Company Registration</h2>
            <p className="text-muted-foreground mb-4">
              Streamline your business registration process with expert guidance and support.
            </p>
            <Button variant="outline" asChild>
              <Link to="/business-setup">
                Start Registration <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          
          <div className="bg-background border rounded-lg p-6 shadow-sm">
            <h2 className="text-2xl font-semibold mb-4">Virtual Office Solutions</h2>
            <p className="text-muted-foreground mb-4">
              Establish a professional business presence with our virtual office services.
            </p>
            <Button variant="outline" asChild>
              <Link to="/services/virtual-office">
                Explore Virtual Offices <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
        
        <Button size="lg" asChild>
          <Link to="/business-setup">
            Get Started Now <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default BusinessSetupServicePage;
