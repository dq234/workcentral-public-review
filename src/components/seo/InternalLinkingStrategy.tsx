
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2, FileText, MapPin, Users } from 'lucide-react';

interface RelatedService {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
  category: 'location' | 'service' | 'process';
}

interface InternalLinkingStrategyProps {
  currentPage: string;
  relatedServices?: RelatedService[];
}

export const InternalLinkingStrategy: React.FC<InternalLinkingStrategyProps> = ({ 
  currentPage, 
  relatedServices = [] 
}) => {
  
  // Strategic internal links based on current page
  const getStrategicLinks = (): RelatedService[] => {
    const baseLinks: Record<string, RelatedService[]> = {
      'virtual-office-lagos': [
        {
          title: 'Virtual Office Abuja',
          description: 'Professional business address in Nigeria\'s capital',
          href: '/virtual-office-abuja',
          icon: <Building2 className="h-5 w-5" />,
          category: 'location'
        },
        {
          title: 'Meeting Rooms Lagos',
          description: 'Professional meeting spaces in Lagos',
          href: '/meeting-rooms-lagos',
          icon: <Users className="h-5 w-5" />,
          category: 'service'
        },
        {
          title: 'Company Registration Nigeria',
          description: 'Complete business registration services',
          href: '/company-registration-nigeria',
          icon: <FileText className="h-5 w-5" />,
          category: 'process'
        }
      ],
      'company-registration-nigeria': [
        {
          title: 'Virtual Office Lagos',
          description: 'Get a business address for your new company',
          href: '/virtual-office-lagos',
          icon: <MapPin className="h-5 w-5" />,
          category: 'service'
        },
        {
          title: 'Business Name Registration',
          description: 'Register your business name first',
          href: '/business-name-registration',
          icon: <FileText className="h-5 w-5" />,
          category: 'process'
        },
        {
          title: 'Startup Registration Nigeria',
          description: 'Specialized registration for startups',
          href: '/startup-registration-nigeria',
          icon: <Building2 className="h-5 w-5" />,
          category: 'service'
        }
      ],
      'business-setup': [
        {
          title: 'CAC Registration Online',
          description: 'Official company registration process',
          href: '/cac-registration-online',
          icon: <FileText className="h-5 w-5" />,
          category: 'process'
        },
        {
          title: 'Virtual Office Lagos',
          description: 'Professional business address',
          href: '/virtual-office-lagos',
          icon: <MapPin className="h-5 w-5" />,
          category: 'service'
        },
        {
          title: 'Business Setup Abuja',
          description: 'Setup your business in FCT',
          href: '/business-setup-abuja',
          icon: <Building2 className="h-5 w-5" />,
          category: 'location'
        }
      ]
    };

    return baseLinks[currentPage] || relatedServices;
  };

  const links = getStrategicLinks();
  
  if (links.length === 0) return null;

  return (
    <section className="py-12 bg-primary/5">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-2">Related Services</h2>
          <p className="text-muted-foreground">
            Explore our comprehensive business solutions
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {links.map((service, index) => (
            <Card key={index} className="h-full hover:shadow-lg transition-shadow group">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    {service.icon}
                  </div>
                  <CardTitle className="text-lg">{service.title}</CardTitle>
                </div>
                <CardDescription>{service.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Link to={service.href} className="flex items-center justify-center gap-2">
                    Learn More
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default InternalLinkingStrategy;
