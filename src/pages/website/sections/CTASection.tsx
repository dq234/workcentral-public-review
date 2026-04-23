
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { ArrowRight } from 'lucide-react';
import { useAuth } from "@/hooks/useAuth";
import { useUserDashboardPath } from "@/hooks/useUserDashboardPath";

const CTASection: React.FC = () => {
  const { user } = useAuth();
  const dashboardPath = useUserDashboardPath();
  
  return (
    <section className="bg-primary/5 py-16">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold mb-6">Ready to Find Your Perfect Workspace?</h2>
        <p className="text-xl mb-8 max-w-2xl mx-auto text-muted-foreground">
          Join 2,500+ businesses that trust West Africa's award-winning workspace solutions provider.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" asChild>
            <Link to={user ? dashboardPath : "/spaces"}>
              {user ? "Go to Dashboard" : "Book a Space Now"}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/services">
              Explore All Services
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
