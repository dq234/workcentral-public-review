import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Briefcase, UserSearch, Armchair } from 'lucide-react';
import { ArrowRight, Building2, Users, Globe, CheckCircle, Star, TrendingUp } from 'lucide-react';
import { useAuth } from "@/hooks/useAuth";
import { useUserDashboardPath } from "@/hooks/useUserDashboardPath";
import { useTypewriter } from "@/hooks/useTypewriter";

const EnhancedHeroSection = () => {
  const { user } = useAuth();
  const dashboardPath = useUserDashboardPath();
  const rotatingTexts = ['Premium Workspace Solutions', 'Virtual Offices. Meeting Rooms. Coworking.', 'Your Professional Business Address', 'Book Spaces That Work For You'];
  const { displayText } = useTypewriter({ texts: rotatingTexts });
  const quickStats = [{
    number: '2,500+',
    label: 'Businesses Hosted',
    icon: <Building2 className="h-4 w-4" />
  }, {
    number: '98%',
    label: 'Client Satisfaction',
    icon: <TrendingUp className="h-4 w-4" />
  }, {
    number: '5+',
    label: 'Premium Locations',
    icon: <Globe className="h-4 w-4" />
  }];
  const serviceCards = [{
    title: 'Coworking Space',
    description: 'Flexible desks & day passes',
    icon: <Armchair className="h-6 w-6 text-primary" />,
    link: '/services/coworking',
    gradient: 'from-yellow-500/10 to-primary/10'
  }, {
    title: 'Virtual Office',
    description: 'Professional address & mail handling',
    icon: <Building2 className="h-6 w-6 text-primary" />,
    link: '/services/virtual-office',
    gradient: 'from-blue-500/10 to-primary/10'
  }, {
    title: 'Meeting Rooms',
    description: 'Book by the hour or day',
    icon: <Users className="h-6 w-6 text-primary" />,
    link: '/spaces',
    gradient: 'from-green-500/10 to-secondary/10'
  }, {
    title: 'Office Spaces',
    description: 'Private offices & coworking',
    icon: <Globe className="h-6 w-6 text-primary" />,
    link: '/services/physical-office',
    gradient: 'from-purple-500/10 to-primary/10'
  }, {
    title: 'Business Tools',
    description: 'CRM, HRM, Project Management & more',
    icon: <Briefcase className="h-6 w-6 text-primary" />,
    link: '/solutions/business-management-software',
    gradient: 'from-orange-500/10 to-primary/10'
  }, {
    title: 'Recruitment',
    description: 'Recraft talent solutions',
    icon: <UserSearch className="h-6 w-6 text-primary" />,
    link: '/recraft',
    gradient: 'from-teal-500/10 to-secondary/10'
  }];
  // Typewriter logic now in useTypewriter hook
  return <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/10 rounded-full blur-3xl animate-float" style={{
        animationDelay: '2s'
      }} />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-full blur-3xl animate-pulse-soft" />
      </div>

      {/* Floating Trust Indicators */}
      <div className="absolute top-20 right-10 hidden lg:block animate-float">
        <Card className="glass-card border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />)}
              </div>
              <span className="text-sm font-medium">4.9/5 Rating</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="absolute bottom-20 left-10 hidden lg:block animate-float" style={{
      animationDelay: '1s'
    }}>
        <Card className="glass-card border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium">ISO Certified</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-screen py-20">
          {/* Left Content */}
          <div className="space-y-8 animate-fade-in">
            {/* Dynamic Headlines */}
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
                <span className="text-gradient bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
                  {displayText}
                  <span className="animate-pulse">|</span>
                </span>
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-2xl">Premium workspace solutions for modern businesses. Virtual offices, meeting rooms, and flexible office spaces across Nigeria's top business districts.</p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4 animate-fade-in" style={{
            animationDelay: '200ms'
          }}>
              {quickStats.map((stat, index) => <Card key={index} className="premium-card border-0 hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-4 text-center">
                    <div className="flex items-center justify-center mb-2 text-primary">
                      {stat.icon}
                    </div>
                    <div className="text-2xl font-bold text-primary">{stat.number}</div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </CardContent>
                </Card>)}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 animate-fade-in" style={{
            animationDelay: '400ms'
          }}>
              {user ? <>
                  <Button size="lg" className="premium-button group" asChild>
                    <Link to={dashboardPath}>
                      Go to Your Dashboard 
                      <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="border-primary/20 hover:bg-primary/5" asChild>
                    <Link to="/services">
                      Explore Services
                    </Link>
                  </Button>
                </> : <>
                  <Button size="lg" className="premium-button group" asChild>
                    <Link to="/spaces">
                      Book A Space Now
                      <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="border-primary/20 hover:bg-primary/5" asChild>
                    <Link to="/services">
                      Explore Our Services
                    </Link>
                  </Button>
                </>}
            </div>
          </div>

          {/* Right Content - Interactive Service Cards */}
          <div className="relative animate-fade-in" style={{
          animationDelay: '600ms'
        }}>
            <div className="grid gap-6 max-w-md mx-auto lg:max-w-none">
              {serviceCards.map((service, index) => <Link key={index} to={service.link} className="block group">
                  <Card className={`premium-card border-0 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 bg-gradient-to-br ${service.gradient} backdrop-blur-sm`}>
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                          {service.icon}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                            {service.title}
                          </h3>
                          <p className="text-muted-foreground mb-4">
                            {service.description}
                          </p>
                          <div className="flex items-center text-primary font-medium group-hover:gap-2 transition-all">
                            Learn more 
                            <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>)}
            </div>

            {/* Floating Elements */}
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-xl animate-float hidden lg:block" />
            <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-gradient-to-br from-secondary/20 to-primary/20 rounded-full blur-xl animate-float hidden lg:block" style={{
            animationDelay: '3s'
          }} />
          </div>
        </div>
      </div>
    </section>;
};
export default EnhancedHeroSection;