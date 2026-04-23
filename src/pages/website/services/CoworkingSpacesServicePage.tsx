import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Header } from '@/components/website/Header';
import Footer from '@/components/layout/Footer';
import { 
  Users, 
  Wifi, 
  Coffee, 
  Clock, 
  MapPin, 
  CheckCircle, 
  ArrowRight,
  Building2,
  Zap,
  Calendar
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { resolveCtaHref } from '@/lib/journeys/resolveServiceJourney';

const CoworkingSpacesServicePage = () => {
  const navigate = useNavigate();

  const coworkingHref = resolveCtaHref({
    serviceKey: 'coworking',
    intent: 'book_now',
    query: { source: 'services-coworking' },
  }).href;

  const features = [
    { icon: Wifi, title: "High-Speed Internet", description: "Fiber-optic connectivity for seamless work" },
    { icon: Coffee, title: "Complimentary Refreshments", description: "Coffee, tea, and snacks available" },
    { icon: Clock, title: "24/7 Access", description: "Work whenever inspiration strikes" },
    { icon: Users, title: "Community Events", description: "Networking and professional development" },
    { icon: Building2, title: "Meeting Rooms", description: "Book private spaces when needed" },
    { icon: Zap, title: "Power Backup", description: "Uninterrupted power supply" },
  ];

  // SSOT: workspace_resources table, service_category='coworking'
  // Ilupeju: ₦1,500/hr, ₦11,250/day | Ogunlana: ₦1,500/hr, ₦7,500/day
  const plans = [
    {
      name: "Hourly",
      price: "₦1,500",
      period: "/hour",
      description: "Drop in and work for as long as you need",
      features: [
        "Flexible seating",
        "High-speed internet",
        "Access to common areas",
        "Power backup",
      ],
      popular: false,
    },
    {
      name: "Day Pass",
      price: "From ₦7,500",
      period: "/day",
      description: "Full day access at any location",
      features: [
        "Full day access (8am–6pm)",
        "High-speed internet",
        "Air conditioning",
        "Power backup",
        "Security",
      ],
      popular: true,
    },
  ];

  const locations = [
    { name: "Alaka Estate, Surulere", address: "WorkCentral Hub, Alaka Estate" },
    { name: "Ilupeju", address: "WorkCentral Hub, Ilupeju Industrial Estate" },
    { name: "Ogunlana Drive, Surulere", address: "WorkCentral Hub, Ogunlana Drive" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <Badge className="mb-4" variant="secondary">
              Flexible Workspace Solutions
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Shared & Coworking Spaces
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Join a vibrant community of professionals in our modern coworking spaces. 
              Flexible plans, premium amenities, and networking opportunities await.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" onClick={() => navigate(coworkingHref)}>
                Book a Tour
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/contact')}>
                Contact Us
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Premium Amenities</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Everything you need to be productive and comfortable
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-sm">
                <CardHeader className="pb-2">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Flexible Pricing</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Book hourly or daily — pricing varies by location
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((plan, index) => (
              <Card 
                key={index} 
                className={`relative ${plan.popular ? 'border-primary shadow-lg scale-105' : ''}`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                    Most Popular
                  </Badge>
                )}
                <CardHeader className="text-center pb-2">
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                  <CardDescription className="mt-2">{plan.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {plan.features.map((feature, fIndex) => (
                      <li key={fIndex} className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className="w-full mt-6" 
                    variant={plan.popular ? 'default' : 'outline'}
                    onClick={() => navigate(coworkingHref)}
                  >
                    Get Started
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Locations Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Our Locations</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Premium coworking spaces across Lagos
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {locations.map((location, index) => (
              <Card key={index} className="text-center">
                <CardContent className="pt-6">
                  <MapPin className="h-8 w-8 text-primary mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">{location.name}</h3>
                  <p className="text-sm text-muted-foreground">{location.address}</p>
                  <Button variant="link" className="mt-4" onClick={() => navigate('/locations')}>
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Join Our Community?</h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Book a free tour and experience our coworking space firsthand
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              variant="secondary"
              onClick={() => navigate(coworkingHref)}
            >
              <Calendar className="mr-2 h-4 w-4" />
              Schedule a Tour
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
              onClick={() => navigate('/contact')}
            >
              Contact Sales
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CoworkingSpacesServicePage;
