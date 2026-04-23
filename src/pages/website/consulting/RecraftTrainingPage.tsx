import React from 'react';
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const RecraftTrainingPage: React.FC = () => {
  return (
    <WebsiteLayout>
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Learning & Corporate Training
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Recraft - Professional development and skills training
            </p>
            <p className="text-lg mb-12 max-w-3xl mx-auto">
              Empower your team with our comprehensive corporate training programs. 
              From leadership development to technical skills, we help organizations 
              build capabilities and drive performance.
            </p>
            
            <div className="grid md:grid-cols-3 gap-8 mb-12">
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">Leadership Training</h3>
                <p className="text-muted-foreground">Develop effective leaders and managers</p>
              </div>
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">Skills Development</h3>
                <p className="text-muted-foreground">Technical and soft skills enhancement</p>
              </div>
              <div className="p-6 bg-card rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">Custom Programs</h3>
                <p className="text-muted-foreground">Tailored training for your industry</p>
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/learn">Explore Programs</Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/contact">Custom Training</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </WebsiteLayout>
  );
};

export default RecraftTrainingPage;