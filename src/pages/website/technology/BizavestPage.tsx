import React from 'react';
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const BizavestPage: React.FC = () => {
  return (
    <WebsiteLayout>
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Bizavest
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Comprehensive Business Management Software
            </p>
            <p className="text-lg mb-12 max-w-3xl mx-auto">
              Streamline your business operations with our all-in-one management platform. 
              From inventory management to customer relations, Bizavest helps you manage 
              every aspect of your business efficiently.
            </p>
            
            <div className="grid md:grid-cols-3 gap-8 mb-12">
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">Inventory Management</h3>
                <p className="text-muted-foreground">Track and manage your inventory in real-time</p>
              </div>
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">CRM Integration</h3>
                <p className="text-muted-foreground">Manage customer relationships effectively</p>
              </div>
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">Financial Reports</h3>
                <p className="text-muted-foreground">Generate comprehensive financial insights</p>
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/contact">Get Started</Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/book">Schedule Demo</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </WebsiteLayout>
  );
};

export default BizavestPage;