import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { Building2, Users, Calendar, UserCheck, Monitor, FileText, ArrowRight } from 'lucide-react';

interface CrossSellProps {
  currentService: 'virtual-office' | 'physical-office' | 'meeting-rooms' | 'talent-solutions' | 'digital-tools' | 'business-setup' | 'hr-services';
  title?: string;
  subtitle?: string;
}

const CrossSellSection: React.FC<CrossSellProps> = ({ 
  currentService, 
  title = "Complete Your Business Solution",
  subtitle = "Enhance your business with our complementary services designed to work seamlessly together"
}) => {
  const serviceRecommendations = {
    'virtual-office': [
      {
        title: "Meeting Rooms",
        description: "Book professional meeting spaces for client presentations, interviews, or team sessions - pay per use or add to your plan",
        icon: <Calendar className="h-6 w-6" />,
        link: "/services/meeting-rooms",
        cta: "View Meeting Rooms",
        highlight: "Pay per use"
      },
      {
        title: "Coworking Access",
        description: "Need a physical workspace occasionally? Drop into our coworking spaces when you need focused work time",
        icon: <Users className="h-6 w-6" />,
        link: "/services/coworking", 
        cta: "View Coworking Options",
        highlight: "Flexible access"
      },
      {
        title: "Private Office",
        description: "Ready to upgrade? Get a dedicated office with your virtual office benefits included",
        icon: <Building2 className="h-6 w-6" />,
        link: "/services/physical-office",
        cta: "Explore Offices",
        highlight: "Next step up"
      }
    ],
    'physical-office': [
      {
        title: "Virtual Office",
        description: "Maintain multiple business addresses across different locations",
        icon: <Building2 className="h-6 w-6" />,
        link: "/services/virtual-office",
        cta: "Add Virtual Address",
        highlight: "Expand your presence"
      },
      {
        title: "Meeting Rooms",
        description: "Access premium boardrooms and conference facilities beyond your office",
        icon: <Calendar className="h-6 w-6" />,
        link: "/services/meeting-rooms",
        cta: "Book Additional Space",
        highlight: "Host larger events"
      },
      {
        title: "Talent Solutions",
        description: "Find the right team members to fill your new office space",
        icon: <UserCheck className="h-6 w-6" />,
        link: "/services/talent-solutions",
        cta: "Start Recruiting",
        highlight: "Build your team"
      }
    ],
    'meeting-rooms': [
      {
        title: "Virtual Office",
        description: "Get a business address to complement your meeting room bookings",
        icon: <Building2 className="h-6 w-6" />,
        link: "/services/virtual-office",
        cta: "Get Business Address",
        highlight: "Professional presence"
      },
      {
        title: "Private Offices",
        description: "Upgrade to a dedicated workspace with unlimited meeting room access",
        icon: <Users className="h-6 w-6" />,
        link: "/services/physical-office",
        cta: "View Office Options",
        highlight: "Unlimited access"
      },
      {
        title: "Talent Solutions", 
        description: "Find the right participants and speakers for your meetings and training",
        icon: <UserCheck className="h-6 w-6" />,
        link: "/services/talent-solutions",
        cta: "Find Talent",
        highlight: "Expert facilitators"
      }
    ],
    'talent-solutions': [
      {
        title: "Private Offices",
        description: "Provide your new hires with professional workspace from day one",
        icon: <Users className="h-6 w-6" />,
        link: "/services/physical-office",
        cta: "Setup Offices",
        highlight: "Ready for new hires"
      },
      {
        title: "Meeting Rooms",
        description: "Conduct interviews and onboarding in professional meeting spaces",
        icon: <Calendar className="h-6 w-6" />,
        link: "/services/meeting-rooms",
        cta: "Book Interview Rooms",
        highlight: "Professional interviews"
      },
      {
        title: "Digital Tools",
        description: "Streamline HR processes with integrated recruitment and management tools",
        icon: <Monitor className="h-6 w-6" />,
        link: "/services/digital-tools",
        cta: "Explore HR Tools",
        highlight: "Efficient processes"
      }
    ],
    'digital-tools': [
      {
        title: "Virtual Office",
        description: "Manage your virtual business presence through our digital platform",
        icon: <Building2 className="h-6 w-6" />,
        link: "/services/virtual-office",
        cta: "Add Virtual Office",
        highlight: "Seamless integration"
      },
      {
        title: "Meeting Rooms",
        description: "Book and manage meeting spaces directly through your digital dashboard",
        icon: <Calendar className="h-6 w-6" />,
        link: "/services/meeting-rooms",
        cta: "Book Through Platform",
        highlight: "Integrated booking"
      },
      {
        title: "Talent Solutions",
        description: "Use our digital tools to manage recruitment and team performance",
        icon: <UserCheck className="h-6 w-6" />,
        link: "/services/talent-solutions",
        cta: "Recruit Digitally",
        highlight: "Streamlined hiring"
      }
    ],
    'business-setup': [
      {
        title: "Virtual Office",
        description: "Complete your business setup with a professional address and mail handling",
        icon: <Building2 className="h-6 w-6" />,
        link: "/services/virtual-office",
        cta: "Add Virtual Office",
        highlight: "Professional address"
      },
      {
        title: "Digital Tools",
        description: "Launch your business with integrated management and productivity tools",
        icon: <Monitor className="h-6 w-6" />,
        link: "/services/digital-tools",
        cta: "Setup Digital Tools",
        highlight: "Ready to operate"
      },
      {
        title: "Talent Solutions",
        description: "Build your founding team with our recruitment and HR services",
        icon: <UserCheck className="h-6 w-6" />,
        link: "/services/talent-solutions",
        cta: "Build Your Team",
        highlight: "Start with great people"
      }
    ],
    'hr-services': [
      {
        title: "Private Offices",
        description: "Provide your team with professional workspace to match your HR excellence",
        icon: <Users className="h-6 w-6" />,
        link: "/services/physical-office",
        cta: "Setup Team Workspace",
        highlight: "Professional environment"
      },
      {
        title: "Meeting Rooms",
        description: "Conduct performance reviews and team meetings in professional spaces",
        icon: <Calendar className="h-6 w-6" />,
        link: "/services/meeting-rooms",
        cta: "Book HR Meeting Rooms",
        highlight: "Private discussions"
      },
      {
        title: "Digital Tools",
        description: "Integrate HR management with comprehensive digital business tools",
        icon: <Monitor className="h-6 w-6" />,
        link: "/services/digital-tools",
        cta: "Explore Integration",
        highlight: "Seamless workflow"
      }
    ]
  };

  const recommendations = serviceRecommendations[currentService] || [];

  return (
    <section className="py-20 bg-gradient-to-br from-primary/5 to-secondary/5">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{title}</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">{subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {recommendations.map((service, index) => (
            <Card key={index} className="hover:shadow-lg transition-all duration-300 border-2 hover:border-primary/20 group">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    {service.icon}
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg">{service.title}</CardTitle>
                    <div className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full inline-block mt-1">
                      {service.highlight}
                    </div>
                  </div>
                </div>
                <CardDescription className="text-sm text-muted-foreground">
                  {service.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Button asChild className="w-full group-hover:bg-primary group-hover:text-white transition-colors">
                  <Link to={service.link} className="flex items-center justify-center gap-2">
                    {service.cta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <div className="inline-flex items-center gap-2 bg-white border rounded-lg px-6 py-3 shadow-sm">
            <span className="text-sm font-medium">Need help choosing?</span>
            <Button variant="outline" size="sm" asChild>
              <Link to="/contact?type=consultation">
                Schedule Free Consultation
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CrossSellSection;