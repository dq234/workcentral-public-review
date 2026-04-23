
import React from 'react';
import { ArrowRight, MapPin, Building2, Users, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

interface RelatedService {
  title: string;
  description: string;
  url: string;
  icon: React.ReactNode;
  location?: string;
  features: string[];
}

interface RelatedServicesSectionProps {
  currentService: string;
  services: RelatedService[];
  title?: string;
  description?: string;
}

export const RelatedServicesSection: React.FC<RelatedServicesSectionProps> = ({
  currentService,
  services,
  title = "Explore Related Services",
  description = "Discover other WorkCentral services that can help grow your business"
}) => {
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">{title}</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              {description}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Link
                key={index}
                to={service.url}
                className="group bg-white p-6 rounded-lg shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 hover:border-primary/20"
              >
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    {service.icon}
                  </div>
                  {service.location && (
                    <div className="ml-auto text-sm text-muted-foreground flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {service.location}
                    </div>
                  )}
                </div>

                <h3 className="text-xl font-semibold mb-3 group-hover:text-primary transition-colors">
                  {service.title}
                </h3>
                
                <p className="text-muted-foreground mb-4 line-clamp-3">
                  {service.description}
                </p>

                <ul className="space-y-2 mb-6">
                  {service.features.slice(0, 3).map((feature, idx) => (
                    <li key={idx} className="text-sm text-muted-foreground flex items-center">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></div>
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="flex items-center text-primary font-medium group-hover:gap-2 transition-all">
                  Learn More
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/services"
              className="inline-flex items-center bg-primary text-white px-8 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
            >
              View All Services
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

// Helper function to get related services by category
export const getRelatedServices = (currentService: string): RelatedService[] => {
  const allServices: Record<string, RelatedService[]> = {
    'virtual-office': [
      {
        title: 'Meeting Rooms Lagos',
        description: 'Professional meeting spaces for client presentations and team collaborations in Lagos business districts.',
        url: '/meeting-rooms-lagos',
        icon: <Users className="w-6 h-6" />,
        location: 'Lagos',
        features: ['Hourly booking', 'Video conferencing', 'Catering services']
      },
      {
        title: 'Business Setup Services',
        description: 'Complete company registration and setup services to get your business legally established.',
        url: '/business-setup',
        icon: <FileText className="w-6 h-6" />,
        features: ['CAC registration', 'Tax setup', 'Permits & licenses']
      },
      {
        title: 'Coworking Space Lagos',
        description: 'Flexible workspace solutions for entrepreneurs and remote teams in prime Lagos locations.',
        url: '/coworking-space-lagos',
        icon: <Building2 className="w-6 h-6" />,
        location: 'Lagos',
        features: ['24/7 access', 'High-speed internet', 'Networking events']
      }
    ],
    'business-setup': [
      {
        title: 'Virtual Office Lagos',
        description: 'Professional business address in Lagos with mail handling and meeting room access.',
        url: '/virtual-office-lagos',
        icon: <Building2 className="w-6 h-6" />,
        location: 'Lagos',
        features: ['Business address', 'Mail handling', 'Meeting rooms']
      },
      {
        title: 'CAC Registration Online',
        description: 'Fast and secure online company registration with Corporate Affairs Commission.',
        url: '/cac-registration-online',
        icon: <FileText className="w-6 h-6" />,
        features: ['24-hour processing', 'Digital certificates', 'Expert support']
      },
      {
        title: 'Virtual Office Abuja',
        description: 'Prestigious FCT business address perfect for government contractors and federal operations.',
        url: '/virtual-office-abuja',
        icon: <Building2 className="w-6 h-6" />,
        location: 'Abuja',
        features: ['FCT address', 'Government suitable', 'Professional services']
      }
    ],
    'meeting-rooms': [
      {
        title: 'Virtual Office Lagos',
        description: 'Get a professional business address with access to meeting facilities when needed.',
        url: '/virtual-office-lagos',
        icon: <Building2 className="w-6 h-6" />,
        location: 'Lagos',
        features: ['Business address', 'Mail services', 'Meeting room access']
      },
      {
        title: 'Coworking Space Lagos',
        description: 'Collaborative workspace with built-in meeting areas and networking opportunities.',
        url: '/coworking-space-lagos',
        icon: <Users className="w-6 h-6" />,
        location: 'Lagos',
        features: ['Open workspace', 'Meeting areas', 'Community events']
      },
      {
        title: 'Business Setup Services',
        description: 'Complete business registration services to establish your company legally.',
        url: '/business-setup',
        icon: <FileText className="w-6 h-6" />,
        features: ['Company registration', 'Legal compliance', 'Business licensing']
      }
    ]
  };

  // Get the service category from the current service
  const category = currentService.includes('virtual-office') ? 'virtual-office' :
                  currentService.includes('meeting-room') ? 'meeting-rooms' :
                  currentService.includes('business-setup') || currentService.includes('registration') ? 'business-setup' :
                  'virtual-office'; // default

  return allServices[category] || allServices['virtual-office'];
};

export default RelatedServicesSection;
