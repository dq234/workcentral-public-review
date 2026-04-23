
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Check, Search, FileCheck, UserPlus, BarChart, Calendar, ArrowRight, ExternalLink, Building2, TrendingUp, Globe, Star, CheckCircle } from 'lucide-react';
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useTypewriter } from "@/hooks/useTypewriter";
import PremiumHeroWrapper from "@/components/marketing/PremiumHeroWrapper";

const RecruitmentServicesPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { displayText } = useTypewriter({
    texts: ['Expert Talent Sourcing', 'AI-Powered Candidate Matching', 'End-to-End Hiring Solutions']
  });

  const quickStats = [
    { number: '500+', label: 'Placements', icon: <Users className="h-4 w-4" /> },
    { number: '98%', label: 'Satisfaction', icon: <TrendingUp className="h-4 w-4" /> },
    { number: '25+', label: 'Industries Served', icon: <Globe className="h-4 w-4" /> },
  ];
  
  const handleServiceRequest = (service: string) => {
    if (!user) {
      toast.info("You need to sign in to request this service", {
        description: "Creating an account takes less than a minute",
        action: {
          label: "Sign In",
          onClick: () => navigate(`/auth?redirect=services/recruitment&service=${service}`)
        }
      });
      return;
    }
    navigate(`/app/services/recruitment?service=${service}`);
  };
  
  return (
    <div className="flex flex-col min-h-screen">
      {/* Premium Hero Section */}
      <PremiumHeroWrapper
        floatingBadges={[
          { text: '500+ Placements', icon: <CheckCircle className="h-5 w-5 text-green-500" />, position: 'top-right' },
          { text: '98% Satisfaction', icon: <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />)}</div>, position: 'bottom-left' },
        ]}
      >
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-screen py-20">
          <div className="space-y-8 animate-fade-in">
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
                <span className="text-gradient bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
                  {displayText}
                  <span className="animate-pulse">|</span>
                </span>
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-2xl">
                Find and hire the right talent to help your business grow and succeed in today's competitive market.
              </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4 animate-fade-in" style={{ animationDelay: '100ms' }}>
              {quickStats.map((stat, index) => (
                <Card key={index} className="premium-card border-0 hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-4 text-center">
                    <div className="flex items-center justify-center mb-2 text-primary">{stat.icon}</div>
                    <div className="text-2xl font-bold text-primary">{stat.number}</div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 animate-fade-in" style={{ animationDelay: '200ms' }}>
              <Button size="lg" className="premium-button group" asChild>
                <Link to="/recruitment-request">
                  Get Free Consultation
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-primary/20 hover:bg-primary/5" onClick={() => handleServiceRequest('general')}>
                Request Recruitment Services
              </Button>
              <Button size="lg" variant="outline" className="border-primary/20 hover:bg-primary/5" asChild>
                <a href="https://jobs.workcentral.ng/jobs/Careers" target="_blank" rel="noopener noreferrer">
                  Browse Job Portal <ExternalLink className="ml-2 h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>

          {/* Right side - Service cards */}
          <div className="relative animate-fade-in hidden lg:block" style={{ animationDelay: '300ms' }}>
            <div className="grid gap-4">
              {[
                { title: 'Talent Sourcing', description: 'Identify and attract the right candidates', icon: <Search className="h-6 w-6 text-primary" />, gradient: 'from-blue-500/10 to-primary/10' },
                { title: 'Screening & Selection', description: 'Comprehensive candidate assessment', icon: <FileCheck className="h-6 w-6 text-primary" />, gradient: 'from-green-500/10 to-secondary/10' },
                { title: 'Onboarding Support', description: 'Smooth transition for new hires', icon: <UserPlus className="h-6 w-6 text-primary" />, gradient: 'from-purple-500/10 to-primary/10' },
                { title: 'Recruitment Analytics', description: 'Data-driven hiring insights', icon: <BarChart className="h-6 w-6 text-primary" />, gradient: 'from-orange-500/10 to-primary/10' },
              ].map((service, index) => (
                <Card key={index} className={`premium-card border-0 hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 bg-gradient-to-br ${service.gradient} backdrop-blur-sm cursor-pointer`} onClick={() => handleServiceRequest(service.title.toLowerCase().replace(/\s+/g, '-'))}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-xl bg-primary/10">{service.icon}</div>
                      <div>
                        <h3 className="text-lg font-semibold">{service.title}</h3>
                        <p className="text-sm text-muted-foreground">{service.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </PremiumHeroWrapper>

      {/* Schedule Consultation Section */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto glass-card rounded-xl shadow-lg overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="p-8 flex flex-col justify-center">
                <h2 className="text-2xl font-bold mb-4">Schedule a Free Consultation</h2>
                <p className="text-muted-foreground mb-6">
                  Discuss your recruitment needs with our experts and discover how we can help you build your dream team.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    <span>30-minute consultation call</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-primary" />
                    <span>Custom recruitment strategy</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    <span>Talent market insights</span>
                  </div>
                </div>
                <Button className="mt-6 premium-button" size="lg" onClick={() => handleServiceRequest('consultation')}>
                  Book Consultation
                </Button>
              </div>
              <div className="bg-primary/10 p-8 flex items-center justify-center">
                <img 
                  src="/src/assets/recruitment-consultation.jpg" 
                  alt="Recruitment Consultation"
                  className="max-h-64 object-cover rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Why Choose Our Recruitment Services</h2>
          <p className="text-lg mb-12 max-w-3xl mx-auto text-muted-foreground">
            We combine industry expertise with innovative approaches to connect you with top talent.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="premium-card p-6 rounded-lg">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Industry Expertise</h3>
              <p className="text-muted-foreground">Specialists in Nigerian and West African talent markets with deep industry knowledge.</p>
            </div>
            
            <div className="premium-card p-6 rounded-lg">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Quality Candidates</h3>
              <p className="text-muted-foreground">Rigorous screening process ensures only the best candidates reach your desk.</p>
            </div>
            
            <div className="premium-card p-6 rounded-lg">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Data-Driven Approach</h3>
              <p className="text-muted-foreground">Analytics and insights that optimize your recruitment process and hiring decisions.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Job Portal CTA */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Start Hiring?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Post your job openings on our dedicated recruitment portal or contact our team for personalized recruitment assistance.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button size="lg" variant="secondary" asChild>
              <a href="https://jobs.workcentral.ng/jobs/Careers" target="_blank" rel="noopener noreferrer">
                Visit Job Portal <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
            <Button size="lg" variant="outline" className="bg-transparent" onClick={() => handleServiceRequest('enterprise')}>
              Contact Recruitment Team
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default RecruitmentServicesPage;
