
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2, Monitor, FileText, Users } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const QuickStartSection: React.FC = () => {
  const { user } = useAuth();
  
  const steps = [
    {
      id: 1,
      title: "Register Your Business",
      description: "Complete your company registration with our streamlined process",
      icon: <FileText className="h-8 w-8 text-primary" />,
      link: user ? "/app/services/business-setup" : "/business-setup",
      linkText: "Start Registration"
    },
    {
      id: 2,
      title: "Set Up Virtual Office",
      description: "Get a professional business address and mail handling services",
      icon: <Building2 className="h-8 w-8 text-primary" />,
      link: user ? "/app/services/virtual-office" : "/virtual-office",
      linkText: "Explore Virtual Office"
    },
    {
      id: 3,
      title: "Add Digital Tools",
      description: "Power your business with our integrated digital solutions",
      icon: <Monitor className="h-8 w-8 text-primary" />,
      link: user ? "/app/tools" : "/digital-tools",
      linkText: "Browse Tools"
    },
    {
      id: 4,
      title: "Grow Your Team",
      description: "Access recruitment services and team management tools",
      icon: <Users className="h-8 w-8 text-primary" />,
      link: user ? "/app/services/recruitment" : "/services/recruitment",
      linkText: "Team Solutions"
    }
  ];

  return (
    <section className="py-16 bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Start Your Business Journey</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Follow these four simple steps to set up and grow your business with Workcentral's comprehensive solutions.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 relative">
          {/* Progress Line */}
          <div className="hidden md:block absolute top-16 left-[calc(25%_-_40px)] right-[calc(25%_-_40px)] h-0.5 bg-primary/30 z-0"></div>

          {steps.map((step) => (
            <div key={step.id} className="relative z-10">
              <div className="flex flex-col items-center text-center">
                <div className="bg-background rounded-full p-4 shadow-md border border-primary/20 mb-4">
                  {step.icon}
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-md border border-muted h-full">
                  <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded-full mb-2 inline-block">Step {step.id}</span>
                  <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground mb-4">{step.description}</p>
                  <Button variant="outline" size="sm" asChild className="w-full group">
                    <Link to={step.link}>
                      {step.linkText}
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button size="lg" asChild className="bg-bizavest-blue hover:bg-bizavest-blue/90">
            <Link to={user ? "/app/customer-dashboard" : "/auth?signup=true"}>
              {user ? "Go to Your Dashboard" : "Begin Your Journey Now"} 
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default QuickStartSection;
