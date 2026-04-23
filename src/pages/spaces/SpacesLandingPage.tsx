import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Presentation, 
  GraduationCap, 
  Building2, 
  ArrowRight, 
  MapPin, 
  Star,
  Clock,
  Wifi,
  Coffee,
  Car,
  CheckCircle,
  TrendingUp,
  Globe
} from 'lucide-react';
import spacesHeroImage from '@/assets/spaces-hero.jpg';
import { useTypewriter } from '@/hooks/useTypewriter';


const SpacesLandingPage: React.FC = () => {
  const { displayText } = useTypewriter({
    texts: ['Premium Workspaces', 'Meeting Rooms & Training Halls', 'Private Offices in Lagos', 'Coworking Spaces That Inspire']
  });
  const categories = [
    {
      id: 'coworking',
      title: 'Coworking Spaces',
      description: 'Flexible shared workspaces with all amenities included',
      icon: Users,
      color: 'bg-blue-50 text-blue-600 border-blue-200',
      features: ['Hot desks from ₦1,500/hour', 'WiFi & Power included', '3 locations available'],
      from_price: '₦1,500',
      locations: 3,
      href: '/spaces/coworking'
    },
    {
      id: 'meeting',
      title: 'Meeting Rooms',
      description: 'Professional meeting spaces for productive discussions',
      icon: Presentation,
      color: 'bg-green-50 text-green-600 border-green-200',
      features: ['6-12 person capacity', 'Projector & A/V equipment', 'Dedicated support'],
      from_price: '₦15,000',
      locations: 3,
      href: '/spaces/meeting'
    },
    {
      id: 'training',
      title: 'Training Rooms',
      description: 'Large spaces perfect for workshops and conferences',
      icon: GraduationCap,
      color: 'bg-purple-50 text-purple-600 border-purple-200',
      features: ['5-100 person capacity', 'Training equipment', 'Catering available'],
      from_price: '₦30,000',
      locations: 2,
      href: '/spaces/training'
    },
    {
      id: 'private_office',
      title: 'Private Offices',
      description: 'Dedicated office suites for growing teams',
      icon: Building2,
      color: 'bg-orange-50 text-orange-600 border-orange-200',
      features: ['1-10 person suites', 'Long-term leases', 'Premium amenities'],
      from_price: '₦350,000',
      locations: 2,
      href: '/spaces/private_office'
    }
  ];

  const locations = [
    { name: 'Surulere Ogunlana', spaces: 12, popular: true },
    { name: 'Surulere Alaka', spaces: 8, popular: true },
    { name: 'Ilupeju', spaces: 6, popular: false }
  ];

  const amenities = [
    { icon: Wifi, label: 'High-speed WiFi' },
    { icon: Coffee, label: 'Coffee & Refreshments' },
    { icon: Car, label: 'Parking Available' },
    { icon: Clock, label: 'Flexible Hours' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Workspace Catalogue | WorkCentral Lagos</title>
        <meta name="description" content="Browse premium coworking, meeting rooms, training facilities and private offices across Lagos. Transparent pricing from ₦1,500/hr. Instant booking." />
        <link rel="canonical" href="https://workcentral.io/spaces" />
      </Helmet>

      {/* Hero Section with Premium Design */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Hero Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src={spacesHeroImage} 
            alt="Modern coworking space" 
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-background via-primary/5 to-secondary/5" />
        </div>

        {/* Animated Background Orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-float" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-full blur-3xl animate-pulse-soft" />
        </div>

        {/* Floating Trust Badges */}
        <div className="absolute top-20 right-10 hidden lg:block animate-float">
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />)}</div>
                <span className="text-sm font-medium">4.8/5 Rating</span>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="absolute bottom-20 left-10 hidden lg:block animate-float" style={{ animationDelay: '1.5s' }}>
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">3 Premium Locations</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl py-20">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
              Premium Workspaces
            </Badge>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight relative">
              <span className="invisible block" aria-hidden="true">
                Meeting Rooms & Training Halls
              </span>
              <span className="absolute inset-0 text-gradient bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
                {displayText}
                <span className="animate-pulse">|</span>
              </span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl">
              From flexible hot desks to private offices, discover professional workspaces 
              across Lagos with transparent pricing and instant booking.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-12 animate-fade-in" style={{ animationDelay: '100ms' }}>
              <Button size="lg" className="premium-button group" asChild>
                <Link to="#browse-spaces">
                  Browse Spaces <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-primary/20 hover:bg-primary/5" asChild>
                <Link to="/book">
                  Quick Quote
                </Link>
              </Button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in" style={{ animationDelay: '200ms' }}>
              {[
                { number: '26+', label: 'Workspaces', icon: <Building2 className="h-4 w-4" /> },
                { number: '3', label: 'Locations', icon: <MapPin className="h-4 w-4" /> },
                { number: '₦1,000', label: 'From/hour', icon: <TrendingUp className="h-4 w-4" /> },
                { number: '4.8★', label: 'Avg Rating', icon: <Star className="h-4 w-4" /> },
              ].map((stat, index) => (
                <Card key={index} className="premium-card border-0">
                  <CardContent className="p-4 text-center">
                    <div className="flex items-center justify-center mb-2 text-primary">{stat.icon}</div>
                    <div className="text-2xl font-bold text-primary">{stat.number}</div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Browse Spaces Section */}
      <section id="browse-spaces" className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Choose Your Workspace Type
            </h2>
            <p className="text-lg text-muted-foreground">
              Whether you need a quick meeting space or a long-term office, 
              we have the perfect solution for your business needs.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <Card key={category.id} className="group hover:shadow-lg transition-shadow border-2 hover:border-primary/20">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className={`p-3 rounded-lg ${category.color} mb-4`}>
                        <IconComponent className="h-6 w-6" />
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">From {category.from_price}</div>
                        <div className="text-sm text-muted-foreground">per hour</div>
                      </div>
                    </div>
                    <CardTitle className="text-xl">{category.title}</CardTitle>
                    <CardDescription className="text-base">
                      {category.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 mb-6">
                      {category.features.map((feature, index) => (
                        <li key={index} className="flex items-center text-sm">
                          <div className="w-1.5 h-1.5 bg-primary rounded-full mr-3" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4 mr-1" />
                        {category.locations} locations
                      </div>
                      <Button asChild className="group-hover:bg-primary group-hover:text-primary-foreground">
                        <Link to={category.href}>
                          View Spaces <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Locations Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Prime Locations Across Nigeria
            </h2>
            <p className="text-lg text-muted-foreground">
              Strategic locations in business districts with easy access to transport links
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {locations.map((location, index) => (
              <Card key={index} className="text-center hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-center mb-2">
                    <MapPin className="h-5 w-5 text-primary mr-2" />
                    <h3 className="font-semibold">{location.name}</h3>
                    {location.popular && (
                      <Badge variant="secondary" className="ml-2 text-xs">
                        Popular
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {location.spaces} workspaces available
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Amenities Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-lg text-muted-foreground">
              All our spaces come equipped with premium amenities and professional support
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {amenities.map((amenity, index) => {
              const IconComponent = amenity.icon;
              return (
                <div key={index} className="text-center">
                  <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <IconComponent className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{amenity.label}</h3>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Find Your Perfect Space?
            </h2>
            <p className="text-lg mb-8 opacity-90">
              Browse available workspaces or get a custom quote tailored to your needs
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/spaces/coworking">
                  Browse Spaces
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary" asChild>
                <Link to="/book">
                  Get Quote
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SpacesLandingPage;