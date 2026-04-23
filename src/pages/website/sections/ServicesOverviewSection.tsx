
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2, FileText, Globe, Users, BookOpen, Monitor, Calendar } from 'lucide-react';
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const ServicesOverviewSection: React.FC = () => {
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const services = [
    {
      title: 'Virtual Office',
      description: 'Premium business address and mail handling services',
      icon: <Building2 className="h-6 w-6 text-primary" />,
      publicLink: '/virtual-office',
      dashboardLink: '/app/dashboard?tab=virtual-office',
      marketingLink: '/services/virtual-office'
    },
    {
      title: 'Private & Shared Offices',
      description: 'Dedicated workspace solutions for teams of all sizes',
      icon: <Building2 className="h-6 w-6 text-primary" />,
      publicLink: '/office-solutions',
      dashboardLink: '/app/dashboard?tab=physical-office',
      marketingLink: '/services/physical-office'
    },
    {
      title: 'Meeting & Training Rooms',
      description: 'Fully-equipped spaces for meetings, training and events',
      icon: <Calendar className="h-6 w-6 text-primary" />,
      publicLink: '/book',
      dashboardLink: '/app/dashboard?tab=physical-office&section=rooms',
      marketingLink: '/services/meeting-rooms'
    },
    {
      title: 'Business Setup',
      description: 'LLC formation, documentation, and compliance services',
      icon: <FileText className="h-6 w-6 text-primary" />,
      publicLink: '/business-setup',
      dashboardLink: '/app/dashboard?tab=business-setups',
      marketingLink: '/services/business-setup'
    },
    {
      title: 'Digital Tools',
      description: 'Business management software and online solutions',
      icon: <Globe className="h-6 w-6 text-primary" />,
      publicLink: '/digital-tools',
      dashboardLink: '/app/dashboard?tab=digital-tools',
      marketingLink: '/services/digital-tools'
    },
    {
      title: 'Talent Solutions',
      description: 'Recruitment services and team building',
      icon: <Users className="h-6 w-6 text-primary" />,
      publicLink: '/services/recruitment',
      dashboardLink: '/app/services/recruitment',
      marketingLink: '/services/talent-solutions'
    },
    {
      title: 'Training',
      description: 'Professional development and consulting',
      icon: <BookOpen className="h-6 w-6 text-primary" />,
      publicLink: '/training-consulting',
      dashboardLink: '/app/dashboard?tab=training',
      marketingLink: '/services/training'
    }
  ];

  const handleServiceClick = (service: typeof services[0], e: React.MouseEvent) => {
    e.preventDefault();
    
    if (user) {
      // If user is logged in, take them directly to the dashboard section
      navigate(service.dashboardLink);
    } else {
      // If user is not logged in, take them to the marketing page first
      navigate(service.marketingLink);
    }
  };

  return (
    <section className="py-12 md:py-16 bg-primary/5">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-3xl font-bold mb-3 md:mb-4">Our Comprehensive Services</h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-3xl mx-auto">
            Everything your business needs to start, operate, and grow - all in one place.
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {services.map((service, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardContent className={`p-4 md:p-6 ${isMobile ? 'flex flex-row items-center' : ''}`}>
                <div className={`flex items-start gap-3 md:gap-4 ${isMobile ? 'w-full' : ''}`}>
                  <div className="h-10 w-10 md:h-12 md:w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    {service.icon}
                  </div>
                  <div className={isMobile ? 'flex-1' : ''}>
                    <h3 className="text-lg md:text-xl font-semibold mb-1 md:mb-2">{service.title}</h3>
                    <p className="text-sm md:text-base text-muted-foreground mb-2 md:mb-4">{service.description}</p>
                    <Button variant="link" className="p-0 h-auto" onClick={(e) => handleServiceClick(service, e)}>
                      <span className="flex items-center gap-1 text-sm md:text-base">
                        Learn more <ArrowRight className="h-3 w-3 md:h-4 md:w-4" />
                      </span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          
          <div className="md:col-span-3 mt-6 text-center">
            <Button size="lg" onClick={() => {
              if (user) {
                navigate('/app/dashboard');
              } else {
                navigate('/services');
              }
            }} className="px-6 py-2 text-sm md:text-base">
              View All Services
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesOverviewSection;
