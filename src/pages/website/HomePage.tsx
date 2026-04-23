
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-6">Welcome to WorkCentral</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Complete business solutions for modern enterprises
          </p>
          <div className="space-x-4">
            <Link to="/learn">
              <Button size="lg">Explore Recraft Learning</Button>
            </Link>
            <Link to="/auth">
              <Button variant="outline" size="lg">Get Started</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
