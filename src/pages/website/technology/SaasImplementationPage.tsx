import React from 'react';
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const SaasImplementationPage: React.FC = () => {
  return (
    <WebsiteLayout>
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              SaaS, CRM & ERP Implementation
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Enterprise software solutions for modern businesses
            </p>
            <p className="text-lg mb-12 max-w-3xl mx-auto">
              Streamline your business processes with expert implementation of SaaS platforms, 
              CRM systems, and ERP solutions. We help you choose, configure, and optimize 
              the right software for your organization.
            </p>
            
            <div className="grid md:grid-cols-3 gap-8 mb-12">
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">SaaS Solutions</h3>
                <p className="text-muted-foreground">Cloud-based software implementation</p>
              </div>
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">CRM Systems</h3>
                <p className="text-muted-foreground">Customer relationship management setup</p>
              </div>
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">ERP Integration</h3>
                <p className="text-muted-foreground">Enterprise resource planning systems</p>
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/contact">Get Implementation</Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/book">System Assessment</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </WebsiteLayout>
  );
};

export default SaasImplementationPage;