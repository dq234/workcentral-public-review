
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from '@/hooks/useAuth';
import { CheckCircle2, ChevronRight, Building2, FileText, Briefcase, BarChart3, Users, BookOpen } from 'lucide-react';
import CTASection from './sections/CTASection';

const ServicesSplashPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const services = [
    {
      title: 'Virtual Office Solutions',
      description: 'Establish your business presence with a prestigious address and comprehensive mail handling.',
      icon: <Building2 className="h-8 w-8 text-brand-yellow" />,
      features: [
        'Premium business address',
        'Mail handling & forwarding',
        'Dedicated phone line',
        'Professional call answering'
      ],
      publicPath: '/virtual-office',
      dashboardPath: '/app/services/virtual-office'
    },
    {
      title: 'Business Setup Services',
      description: 'Register your business and get all the necessary legal documentation to start operating.',
      icon: <FileText className="h-8 w-8 text-brand-yellow" />,
      features: [
        'Business name registration',
        'Company incorporation',
        'Tax registration',
        'Regulatory compliance'
      ],
      publicPath: '/business-setup',
      dashboardPath: '/app/dashboard?tab=business-setups'
    },
    {
      title: 'Physical Office Solutions',
      description: 'Flexible workspace options from private offices to coworking spaces and meeting rooms.',
      icon: <Briefcase className="h-8 w-8 text-brand-yellow" />,
      features: [
        'Private offices',
        'Shared workspaces',
        'Meeting room booking',
        'Flexible terms'
      ],
      publicPath: '/office-solutions',
      dashboardPath: '/app/dashboard?tab=physical-office'
    },
    {
      title: 'Digital Tools',
      description: 'Enhance your business with digital tools for productivity, management, and growth.',
      icon: <BarChart3 className="h-8 w-8 text-brand-yellow" />,
      features: [
        'Client management',
        'Document management',
        'Analytics dashboards',
        'Process automation'
      ],
      publicPath: '/digital-tools',
      dashboardPath: '/app/dashboard?tab=digital-tools'
    },
    {
      title: 'Recruitment Services',
      description: 'Find the right talent for your business with our comprehensive recruitment solutions.',
      icon: <Users className="h-8 w-8 text-brand-yellow" />,
      features: [
        'Talent sourcing',
        'Candidate screening',
        'Interview management',
        'Onboarding support'
      ],
      publicPath: '/services/recruitment',
      dashboardPath: '/app/services/recruitment'
    },
    {
      title: 'Training & Consulting',
      description: 'Develop your skills and knowledge with professional training and consulting services.',
      icon: <BookOpen className="h-8 w-8 text-brand-yellow" />,
      features: [
        'Business strategy',
        'Professional development',
        'Compliance training',
        'Industry workshops'
      ],
      publicPath: '/training-consulting',
      dashboardPath: '/app/dashboard?tab=training'
    }
  ];

  const handleServicesClick = () => {
    if (user) {
      navigate('/app/dashboard');
    } else {
      navigate('/auth?returnTo=/services');
    }
  };

  const handleServiceCardClick = (service) => {
    if (user) {
      navigate(service.dashboardPath);
    } else {
      navigate(service.publicPath);
    }
  };

  return (
    <div className="min-h-screen pt-16">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div 
          className="absolute inset-0 z-0"
          style={{
            background: "linear-gradient(90deg, hsla(39, 100%, 77%, 1) 0%, hsla(22, 90%, 57%, 1) 100%)",
            opacity: 0.1
          }}
        />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 animate-fade-in">
              Complete Business Services Platform
            </h1>
            <p className="text-xl text-muted-foreground mb-8 animate-fade-in">
              Everything you need to start, run, and grow your business - all in one place.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="animate-fade-in"
                onClick={handleServicesClick}
              >
                {user ? 'Manage Your Services' : 'Get Started'} 
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
              
              <Button 
                variant="outline" 
                size="lg" 
                className="animate-fade-in"
                onClick={() => navigate('/pricing')}
              >
                View Pricing
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Our Comprehensive Business Services</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Card key={index} className="flex flex-col h-full hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="mb-4">
                    {service.icon}
                  </div>
                  <CardTitle>{service.title}</CardTitle>
                  <CardDescription>{service.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <ul className="space-y-2">
                    {service.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button 
                    className="w-full justify-between"
                    onClick={() => handleServiceCardClick(service)}
                  >
                    {user ? 'Manage Service' : 'Learn more'} <ChevronRight className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Promo Section */}
      {user && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="bg-primary/10 rounded-lg p-8 max-w-4xl mx-auto">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold mb-4">Manage All Your Services</h2>
                  <p className="text-muted-foreground mb-6">
                    Access all your subscribed services, track your business registrations,
                    and manage your workspaces from our unified dashboard.
                  </p>
                  <Button onClick={() => navigate('/services')}>
                    Go to Services Dashboard
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
                <div className="flex-1">
                  <div className="bg-background rounded-lg p-4 shadow-lg">
                    <div className="space-y-4">
                      <div className="h-8 bg-muted/50 rounded-md w-3/4"></div>
                      <div className="h-24 bg-muted/30 rounded-md"></div>
                      <div className="flex gap-2">
                        <div className="h-10 bg-muted/50 rounded-md w-1/2"></div>
                        <div className="h-10 bg-muted/50 rounded-md w-1/2"></div>
                      </div>
                      <div className="h-16 bg-muted/30 rounded-md"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <CTASection />
    </div>
  );
};

export default ServicesSplashPage;
