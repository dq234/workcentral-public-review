import React from 'react';
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const WebDevelopmentPage: React.FC = () => {
  return (
    <WebsiteLayout>
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Custom Web Development
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Professional web solutions tailored to your business needs
            </p>
            <p className="text-lg mb-12 max-w-3xl mx-auto">
              From corporate websites to complex web applications, our expert developers 
              create scalable, secure, and user-friendly web solutions that drive business growth.
            </p>
            
            <div className="grid md:grid-cols-3 gap-8 mb-12">
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">Responsive Design</h3>
                <p className="text-muted-foreground">Mobile-first approach for all devices</p>
              </div>
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">Modern Technologies</h3>
                <p className="text-muted-foreground">React, Node.js, and cutting-edge frameworks</p>
              </div>
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">SEO Optimized</h3>
                <p className="text-muted-foreground">Built for search engine visibility</p>
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/contact">Start Project</Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/book">Consultation</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </WebsiteLayout>
  );
};

export default WebDevelopmentPage;