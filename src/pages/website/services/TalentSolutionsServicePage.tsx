
import React, { useState } from 'react';
import { Helmet } from "react-helmet-async";
import { Users, Search, Award, Target, Briefcase, TrendingUp, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import CrossSellSection from '@/components/marketing/CrossSellSection';
import UpsellBanner from '@/components/marketing/UpsellBanner';
import UnifiedTalentSolutionsSurvey from "@/components/surveys/UnifiedTalentSolutionsSurvey";
import { NetworkAwareImage } from "@/components/performance/NetworkAwareImage";
import talentSolutionsHero from "@/assets/talent-solutions-hero.jpg";

const TalentSolutionsServicePage = () => {
  const [showSurvey, setShowSurvey] = useState(false);
  const services = [
    {
      title: "Recruitment Services",
      description: "End-to-end recruitment solutions for your business needs",
      features: ["Candidate sourcing", "Interview coordination", "Background checks", "Onboarding support"],
      icon: <Search className="h-6 w-6" />
    },
    {
      title: "Talent Development",
      description: "Comprehensive training and development programs",
      features: ["Skills assessment", "Training programs", "Leadership development", "Performance coaching"],
      icon: <Award className="h-6 w-6" />
    },
    {
      title: "HR Consulting",
      description: "Strategic HR consulting and organizational development",
      features: ["HR strategy", "Policy development", "Compliance consulting", "Organizational design"],
      icon: <Target className="h-6 w-6" />
    }
  ];

  const recruitmentProcess = [
    {
      step: "1",
      title: "Requirements Analysis",
      description: "We analyze your needs and create detailed job profiles"
    },
    {
      step: "2", 
      title: "Candidate Sourcing",
      description: "Leveraging our network to find qualified candidates"
    },
    {
      step: "3",
      title: "Screening & Assessment", 
      description: "Comprehensive evaluation of skills and cultural fit"
    },
    {
      step: "4",
      title: "Interview Coordination",
      description: "Managing the entire interview process efficiently"
    }
  ];

  return (
    <>
      <Helmet>
        <title>Talent Solutions & Recruitment Services | WorkCentral</title>
        <meta name="description" content="Professional recruitment services and talent solutions in Nigeria. Find the right talent for your business with our comprehensive HR services." />
        <meta name="keywords" content="recruitment services Nigeria, talent acquisition Lagos, HR consulting, employee training" />
        <link rel="canonical" href="https://workcentral.io/services/talent-solutions" />
        <meta property="og:title" content="Talent Solutions & Recruitment Services - WorkCentral" />
        <meta property="og:description" content="Professional recruitment services and talent solutions in Nigeria." />
        <meta property="og:url" content="https://workcentral.io/services/talent-solutions" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <UpsellBanner currentService="talent-solutions" />
      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-20 sm:pt-24 md:pt-32 pb-16 sm:pb-20 md:pb-24 text-white">
          {/* Background Image with Overlay */}
          <div className="absolute inset-0 z-0">
            <NetworkAwareImage
              src={talentSolutionsHero}
              alt="Professional talent solutions and recruitment team collaborating"
              className="w-full h-full object-cover opacity-20"
              priority={true}
              width={1920}
              height={1080}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background/80 to-background/95"></div>
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-6xl mx-auto text-center">
              {/* Main Headline */}
              <h1 
                className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 animate-fade-in text-foreground"
                style={{ animationDelay: '200ms' }}
              >
                Find, Develop & Retain Top Talent
              </h1>
              
              {/* Subtitle */}
              <div 
                className="animate-fade-in mb-6 sm:mb-8"
                style={{ animationDelay: '400ms' }}
              >
                <span className="text-lg sm:text-xl md:text-2xl font-semibold text-primary">
                  Scale Your Business Success
                </span>
              </div>

              {/* Description */}
              <p 
                className="text-base sm:text-lg md:text-xl mb-8 sm:mb-10 opacity-90 max-w-4xl mx-auto leading-relaxed animate-fade-in text-muted-foreground"
                style={{ animationDelay: '600ms' }}
              >
                Comprehensive talent acquisition and HR solutions designed for the Nigerian market. 
                From strategic recruitment to talent development, we help you build and maintain high-performing teams that drive business growth.
              </p>

              {/* Feature Badges */}
              <div 
                className="flex flex-wrap justify-center gap-3 sm:gap-4 mb-8 sm:mb-10 animate-fade-in"
                style={{ animationDelay: '800ms' }}
              >
                <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-3 sm:px-4 py-2 text-sm font-medium text-foreground hover-scale">
                  <Search className="h-4 w-4 text-primary" />
                  End-to-end hiring
                </div>
                <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-3 sm:px-4 py-2 text-sm font-medium text-foreground hover-scale">
                  <Award className="h-4 w-4 text-primary" />
                  Skills & training
                </div>
                <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-3 sm:px-4 py-2 text-sm font-medium text-foreground hover-scale">
                  <Target className="h-4 w-4 text-primary" />
                  Strategic guidance
                </div>
                <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-3 sm:px-4 py-2 text-sm font-medium text-foreground hover-scale">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  Growth optimization
                </div>
              </div>

              {/* CTA Buttons */}
              <div 
                className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in"
                style={{ animationDelay: '1000ms' }}
              >
                <Button 
                  size="lg" 
                  onClick={() => setShowSurvey(true)}
                  className="hover-scale text-lg px-8 py-6"
                >
                  Get Custom Talent Strategy
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="hover-scale text-lg px-8 py-6 bg-background/90 backdrop-blur-sm border-2"
                  asChild
                >
                  <Link to="/contact?service=recruitment">Schedule Consultation</Link>
                </Button>
              </div>

              {/* Trust Indicators */}
              <div 
                className="mt-12 sm:mt-16 flex flex-wrap justify-center items-center gap-6 sm:gap-8 text-sm animate-fade-in opacity-80"
                style={{ animationDelay: '1200ms' }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-muted-foreground">500+ successful placements</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-muted-foreground">95% retention rate</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-muted-foreground">Nigerian market leaders</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Services Overview */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Comprehensive Talent Solutions</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                From recruitment to talent development, we provide end-to-end HR solutions 
                to help your business build and maintain a high-performing team.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {services.map((service, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
                        {service.icon}
                      </div>
                      <CardTitle className="text-xl">{service.title}</CardTitle>
                    </div>
                    <CardDescription className="text-base">
                      {service.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 mb-6">
                      {service.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button className="w-full" asChild>
                      <Link to="/contact?service=talent-solutions">Learn More</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Recruitment Process */}
        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Our Recruitment Process</h2>
              <p className="text-lg text-gray-600">
                A proven methodology to find the perfect candidates for your organization
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {recruitmentProcess.map((process, index) => (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-purple-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                    {process.step}
                  </div>
                  <h3 className="font-semibold mb-2">{process.title}</h3>
                  <p className="text-gray-600 text-sm">{process.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Industry Expertise */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Industry Expertise</h2>
              <p className="text-lg text-gray-600">
                We specialize in recruiting talent across various industries
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {[
                "Technology",
                "Finance",
                "Healthcare", 
                "Engineering",
                "Marketing",
                "Operations",
                "Sales",
                "HR",
                "Legal",
                "Consulting",
                "Education",
                "Retail"
              ].map((industry, index) => (
                <div key={index} className="text-center p-4 bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Briefcase className="h-6 w-6 text-purple-600" />
                  </div>
                  <h3 className="font-medium text-sm">{industry}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-20 bg-purple-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Why Choose Our Talent Solutions?</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-semibold mb-2">Extensive Network</h3>
                <p className="text-gray-600">Access to a vast network of qualified professionals across Nigeria</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-semibold mb-2">Proven Track Record</h3>
                <p className="text-gray-600">95% success rate in placing candidates within agreed timelines</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-semibold mb-2">Tailored Solutions</h3>
                <p className="text-gray-600">Customized recruitment strategies for each client's unique needs</p>
              </div>
            </div>
          </div>
        </section>

        {/* Unified Survey Section */}
        {showSurvey && (
          <section className="py-20 px-4 bg-gray-50">
            <div className="container mx-auto">
              <UnifiedTalentSolutionsSurvey
                onComplete={() => setShowSurvey(false)}
                source="talent_solutions_service_page"
              />
            </div>
          </section>
        )}

        <CrossSellSection 
          currentService="talent-solutions"
          title="Complete Talent & Workspace Solution"
          subtitle="Provide your new hires with professional workspace and digital tools from day one"
        />

        {/* Recruitment Cross-sell Banner */}
        <section className="py-16 px-4 bg-gradient-to-r from-green-600 to-green-700 text-white">
          <div className="container mx-auto max-w-4xl text-center">
            <h3 className="text-2xl font-bold mb-4">Urgent Recruitment Needs?</h3>
            <p className="text-lg mb-6 text-green-100">
              For immediate hiring support with our specialized recruitment workflows and AI matching.
            </p>
            <Button size="lg" variant="secondary" asChild>
              <Link to="/recruitment">Use Recruitment Portal</Link>
            </Button>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-purple-600 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Build Your Dream Team?</h2>
            <p className="text-xl mb-8 opacity-90">
              Let us help you find the right talent to drive your business forward.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                variant="secondary"
                onClick={() => setShowSurvey(true)}
              >
                Get My Talent Strategy
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-purple-600" asChild>
                <Link to="/contact?service=recruitment">Schedule Consultation</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default TalentSolutionsServicePage;
