
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  ArrowRight, 
  Building2, 
  FileText, 
  Globe, 
  Users, 
  BookOpen, 
  Monitor, 
  Calendar,
  Briefcase,
  Gift
} from 'lucide-react';
import { useIsMobile } from "@/hooks/use-mobile";

const AllServicesPage: React.FC = () => {
  const isMobile = useIsMobile();
  
  const services = [
    {
      title: 'Virtual Office',
      description: 'Premium business address and mail handling services for remote businesses',
      icon: <Building2 className="h-6 w-6 text-primary" />,
      link: '/services/virtual-office'
    },
    {
      title: 'Private Offices',
      description: 'Dedicated workspace solutions for teams of all sizes',
      icon: <Building2 className="h-6 w-6 text-primary" />,
      link: '/services/physical-office'
    },
    {
      title: 'Shared Office Space',
      description: 'Flexible coworking spaces for entrepreneurs and small teams',
      icon: <Users className="h-6 w-6 text-primary" />,
      link: '/services/physical-office'
    },
    {
      title: 'Meeting Rooms',
      description: 'Fully-equipped spaces for meetings and client presentations',
      icon: <Monitor className="h-6 w-6 text-primary" />,
      link: '/services/meeting-rooms'
    },
    {
      title: 'Training Rooms',
      description: 'Specialized spaces for workshops and training events',
      icon: <Calendar className="h-6 w-6 text-primary" />,
      link: '/services/meeting-training-rooms'
    },
    {
      title: 'Business Setup',
      description: 'LLC formation, documentation, and compliance services',
      icon: <FileText className="h-6 w-6 text-primary" />,
      link: '/services/business-setup'
    },
    {
      title: 'Digital Workspace Tools',
      description: 'Business management software and online solutions',
      icon: <Globe className="h-6 w-6 text-primary" />,
      link: '/services/digital-tools'
    },
    {
      title: 'Recruitment Services',
      description: 'Talent acquisition and team building solutions',
      icon: <Users className="h-6 w-6 text-primary" />,
      link: '/services/talent-solutions'
    },
    {
      title: 'Training & Consulting',
      description: 'Professional development courses and business consulting',
      icon: <BookOpen className="h-6 w-6 text-primary" />,
      link: '/services/training'
    },
    {
      title: 'Support Services',
      description: 'Administrative and business support to help your operations run smoothly',
      icon: <Briefcase className="h-6 w-6 text-primary" />,
      link: '/contact'
    },
    {
      title: 'Franchise Opportunities',
      description: 'Start your own WorkCentral location with our proven business model',
      icon: <Gift className="h-6 w-6 text-primary" />,
      link: '/partnerships/franchise'
    }
  ];

  return (
    <div className="py-12 md:py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Our Services</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Comprehensive workspace solutions and business services designed to help your business thrive.
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow h-full">
              <CardContent className={`p-6 h-full flex flex-col ${isMobile ? 'flex-row items-center' : ''}`}>
                <div className={`flex ${isMobile ? 'flex-row w-full' : 'flex-col'} h-full`}>
                  <div className={`${isMobile ? 'mr-4' : 'mb-4'} h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0`}>
                    {service.icon}
                  </div>
                  <div className="flex flex-col flex-grow">
                    <h3 className="text-xl font-semibold mb-2">{service.title}</h3>
                    <p className="text-muted-foreground mb-4 flex-grow">{service.description}</p>
                    <Button variant="link" className="p-0 h-auto mt-auto self-start" asChild>
                      <Link to={service.link} className="flex items-center gap-1">
                        Learn more <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <p className="text-lg mb-6">Need help finding the right solution for your business?</p>
          <Button size="lg" asChild>
            <Link to="/contact">
              Contact Our Team
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AllServicesPage;
