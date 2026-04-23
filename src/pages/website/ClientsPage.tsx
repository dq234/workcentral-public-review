import React from 'react';
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const ClientsPage: React.FC = () => {
  return (
    <WebsiteLayout>
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                Our Clients
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                Trusted by leading businesses across industries
              </p>
              <p className="text-lg max-w-3xl mx-auto">
                From startups to enterprise organizations, we partner with businesses 
                of all sizes to deliver exceptional results and drive growth.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
              <div className="p-6 bg-card rounded-lg border text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">T</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">TechCorp Solutions</h3>
                <p className="text-muted-foreground">Technology Sector</p>
              </div>

              <div className="p-6 bg-card rounded-lg border text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">H</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">HealthFirst Medical</h3>
                <p className="text-muted-foreground">Healthcare</p>
              </div>

              <div className="p-6 bg-card rounded-lg border text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">F</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">FinanceEdge Group</h3>
                <p className="text-muted-foreground">Financial Services</p>
              </div>

              <div className="p-6 bg-card rounded-lg border text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">R</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">RetailMax Inc</h3>
                <p className="text-muted-foreground">Retail & E-commerce</p>
              </div>

              <div className="p-6 bg-card rounded-lg border text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">M</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">ManufacturePro</h3>
                <p className="text-muted-foreground">Manufacturing</p>
              </div>

              <div className="p-6 bg-card rounded-lg border text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">E</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">EduLearn Academy</h3>
                <p className="text-muted-foreground">Education</p>
              </div>
            </div>

            <div className="text-center">
              <h2 className="text-3xl font-bold mb-8">Success Stories</h2>
              <div className="grid md:grid-cols-2 gap-8 mb-12">
                <div className="p-8 bg-card rounded-lg border">
                  <p className="text-lg mb-4 italic">
                    "WorkCentral transformed our operations with their comprehensive business solutions. 
                    Our productivity increased by 40% within the first quarter."
                  </p>
                  <p className="font-semibold">- Sarah Johnson, CEO TechCorp</p>
                </div>
                <div className="p-8 bg-card rounded-lg border">
                  <p className="text-lg mb-4 italic">
                    "The custom development team delivered exactly what we needed. 
                    Professional, timely, and exceptional quality."
                  </p>
                  <p className="font-semibold">- Michael Chen, CTO FinanceEdge</p>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <Button size="lg" asChild>
                  <Link to="/case-studies">View Case Studies</Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link to="/contact">Become a Client</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </WebsiteLayout>
  );
};

export default ClientsPage;