import React from 'react';
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const MobileDevelopmentPage: React.FC = () => {
  return (
    <WebsiteLayout>
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Mobile App Development
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Native and cross-platform mobile solutions
            </p>
            <p className="text-lg mb-12 max-w-3xl mx-auto">
              Transform your business with custom mobile applications. We develop native iOS, 
              Android, and cross-platform apps that deliver exceptional user experiences 
              and drive engagement.
            </p>
            
            <div className="grid md:grid-cols-3 gap-8 mb-12">
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">Native Development</h3>
                <p className="text-muted-foreground">iOS and Android native applications</p>
              </div>
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">Cross-Platform</h3>
                <p className="text-muted-foreground">React Native and Flutter solutions</p>
              </div>
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">App Store Ready</h3>
                <p className="text-muted-foreground">Complete deployment and support</p>
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/contact">Start Development</Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/book">App Consultation</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </WebsiteLayout>
  );
};

export default MobileDevelopmentPage;