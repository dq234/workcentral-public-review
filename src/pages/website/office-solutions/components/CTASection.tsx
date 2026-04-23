
import React from 'react';
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";

const CTASection: React.FC = () => {
  const { user } = useAuth();
  
  return (
    <section className="bg-primary/5 py-16 mt-16">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold mb-6">Need a Personalized Workspace Solution?</h2>
        <p className="text-xl mb-8 max-w-2xl mx-auto text-muted-foreground">
          Our team can help you find the perfect workspace tailored to your business requirements.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" asChild>
            <Link to="/contact">
              Contact Our Team
            </Link>
          </Button>
          {!user && (
            <Button size="lg" variant="outline" asChild>
              <Link to="/auth">
                Create Account
              </Link>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
};

export default CTASection;
