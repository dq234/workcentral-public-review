
import React from 'react';
import { Helmet } from "react-helmet-async";
import { Smartphone, Cloud, BarChart3, Shield, Wifi, Zap, ArrowRight, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { NetworkAwareImage } from "@/components/performance/NetworkAwareImage";
import digitalToolsHero from "@/assets/digital-tools-integration-hero.jpg";

const DigitalToolsServicePage = () => {
  const digitalSolutions = [
    {
      title: "Cloud Management",
      description: "Secure cloud infrastructure and data management solutions",
      features: ["24/7 Monitoring", "Auto Backup", "Security Protocols", "Scalable Storage"],
      price: "From ₦25,000/month",
      icon: <Cloud className="h-6 w-6" />
    },
    {
      title: "Business Analytics",
      description: "Data-driven insights to optimize your business performance",
      features: ["Real-time Dashboards", "Custom Reports", "Performance Metrics", "Predictive Analysis"],
      price: "From ₦35,000/month",
      icon: <BarChart3 className="h-6 w-6" />
    },
    {
      title: "Mobile Apps",
      description: "Custom mobile applications for your business needs",
      features: ["iOS & Android", "Push Notifications", "Offline Capability", "API Integration"],
      price: "From ₦150,000/project",
      icon: <Smartphone className="h-6 w-6" />
    }
  ];

  const features = [
    { name: "Cloud Computing", icon: <Cloud className="h-5 w-5" /> },
    { name: "Security Solutions", icon: <Shield className="h-5 w-5" /> },
    { name: "High-Speed Connectivity", icon: <Wifi className="h-5 w-5" /> },
    { name: "Performance Optimization", icon: <Zap className="h-5 w-5" /> }
  ];

  return (
    <>
      <Helmet>
        <title>Digital Tools & Business Technology Solutions | WorkCentral</title>
        <meta name="description" content="Transform your business with cutting-edge digital tools and technology solutions. Cloud computing, mobile apps, analytics, and security solutions in Nigeria." />
        <meta name="keywords" content="digital tools Nigeria, business technology Lagos, cloud computing, mobile apps, business analytics" />
        <link rel="canonical" href="https://workcentral.io/services/digital-tools" />
        <meta property="og:title" content="Digital Tools & Business Technology Solutions - WorkCentral" />
        <meta property="og:description" content="Transform your business with cutting-edge digital tools and technology solutions." />
        <meta property="og:url" content="https://workcentral.io/services/digital-tools" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <div className="min-h-screen">
        {/* Enhanced Hero Section */}
        <section className="relative bg-gradient-to-b from-primary/10 to-background pt-20 sm:pt-24 md:pt-32 pb-16 sm:pb-20 md:pb-24 overflow-hidden">
          {/* Hero Background Image */}
          <div className="absolute inset-0 z-0">
            <NetworkAwareImage
              src={digitalToolsHero}
              alt="Modern digital workspace with business technology solutions"
              className="w-full h-full object-cover opacity-20"
              priority={true}
              width={1920}
              height={1080}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-background/80 to-background/95" />
          </div>
          
          <div className="container mx-auto px-4 sm:px-6 relative z-10">
            <div className="text-center max-w-5xl mx-auto animate-fade-in">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 leading-tight animate-fade-in" style={{ animationDelay: "200ms" }}>
                Digital Tools & Technology Solutions
                <span className="block text-primary mt-2 animate-fade-in" style={{ animationDelay: "400ms" }}>Transform. Innovate. Scale.</span>
              </h1>
              
              <p className="text-lg sm:text-xl md:text-2xl mb-6 max-w-4xl mx-auto text-muted-foreground px-4 animate-fade-in" style={{ animationDelay: "600ms" }}>
                Empower your business with cutting-edge digital tools, cloud solutions, and technology platforms designed to drive growth and efficiency.
              </p>

              <div className="flex flex-wrap justify-center gap-4 mb-8 text-sm sm:text-base animate-fade-in" style={{ animationDelay: "800ms" }}>
                <div className="flex items-center gap-2 bg-white/80 rounded-full px-4 py-2">
                  <Cloud className="h-4 w-4 text-primary" />
                  <span>Cloud Solutions</span>
                </div>
                <div className="flex items-center gap-2 bg-white/80 rounded-full px-4 py-2">
                  <Smartphone className="h-4 w-4 text-primary" />
                  <span>Mobile Apps</span>
                </div>
                <div className="flex items-center gap-2 bg-white/80 rounded-full px-4 py-2">
                  <BarChart3 className="h-4 w-4 text-primary" />
                  <span>Analytics</span>
                </div>
                <div className="flex items-center gap-2 bg-white/80 rounded-full px-4 py-2">
                  <Shield className="h-4 w-4 text-primary" />
                  <span>Security</span>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 px-4 mb-8 animate-fade-in" style={{ animationDelay: "1000ms" }}>
                <Button size="lg" asChild className="w-full sm:w-auto text-lg hover-scale">
                  <Link to="/app/services/digital-tools">
                    Explore Digital Solutions <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg hover-scale" asChild>
                  <Link to="/contact?type=demo">Schedule Demo</Link>
                </Button>
              </div>

              <div className="text-sm text-muted-foreground animate-fade-in" style={{ animationDelay: "1200ms" }}>
                <p>💻 Custom solutions | ☁️ Cloud-first approach | 🔒 Enterprise security</p>
              </div>
            </div>
          </div>
        </section>

        {/* Digital Solutions */}
        <section className="py-20 animate-fade-in">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16 animate-fade-in">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Complete Digital Transformation</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                From cloud infrastructure to mobile apps, we provide comprehensive technology solutions for modern businesses.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {digitalSolutions.map((solution, index) => (
                <Card key={index} className="hover:shadow-lg transition-all duration-300 hover-scale animate-fade-in" style={{ animationDelay: `${(index + 1) * 200}ms` }}>
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-primary/10 rounded-lg text-primary">
                        {solution.icon}
                      </div>
                      <div>
                        <CardTitle className="text-xl">{solution.title}</CardTitle>
                      </div>
                    </div>
                    <CardDescription className="text-base">
                      {solution.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 mb-6">
                      {solution.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-primary rounded-full"></div>
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mb-4">
                      <span className="text-lg font-semibold text-primary">{solution.price}</span>
                    </div>
                    <Button className="w-full hover-scale" asChild>
                      <Link to="/app/services/digital-tools">Learn More</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Technology Features */}
        <section className="py-20 bg-muted/30 animate-fade-in">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12 animate-fade-in">
              <h2 className="text-3xl font-bold mb-4">Cutting-Edge Technology</h2>
              <p className="text-lg text-muted-foreground">Built with the latest technologies for maximum performance and reliability</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              {features.map((feature, index) => (
                <div key={index} className="text-center animate-fade-in hover-scale" style={{ animationDelay: `${(index + 1) * 150}ms` }}>
                  <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mx-auto mb-4 shadow-md text-primary transition-all duration-300 hover:shadow-lg hover:scale-110">
                    {feature.icon}
                  </div>
                  <h3 className="font-semibold">{feature.name}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Implementation Process */}
        <section className="py-20 animate-fade-in">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12 animate-fade-in">
              <h2 className="text-3xl font-bold mb-4">Simple Implementation Process</h2>
              <p className="text-lg text-muted-foreground">Get your digital solutions up and running quickly</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-6xl mx-auto">
              <div className="text-center animate-fade-in hover-scale" style={{ animationDelay: "200ms" }}>
                <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold transition-all duration-300 hover:scale-110 hover:shadow-lg">
                  1
                </div>
                <h3 className="font-semibold mb-2">Consultation</h3>
                <p className="text-muted-foreground">We assess your business needs and recommend the right solutions</p>
              </div>
              <div className="text-center animate-fade-in hover-scale" style={{ animationDelay: "400ms" }}>
                <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold transition-all duration-300 hover:scale-110 hover:shadow-lg">
                  2
                </div>
                <h3 className="font-semibold mb-2">Development</h3>
                <p className="text-muted-foreground">Our experts develop and customize solutions for your business</p>
              </div>
              <div className="text-center animate-fade-in hover-scale" style={{ animationDelay: "600ms" }}>
                <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold transition-all duration-300 hover:scale-110 hover:shadow-lg">
                  3
                </div>
                <h3 className="font-semibold mb-2">Deployment</h3>
                <p className="text-muted-foreground">We deploy and integrate solutions into your existing workflow</p>
              </div>
              <div className="text-center animate-fade-in hover-scale" style={{ animationDelay: "800ms" }}>
                <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold transition-all duration-300 hover:scale-110 hover:shadow-lg">
                  4
                </div>
                <h3 className="font-semibold mb-2">Support</h3>
                <p className="text-muted-foreground">Ongoing support and maintenance to ensure optimal performance</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary text-primary-foreground animate-fade-in">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4 animate-fade-in" style={{ animationDelay: "200ms" }}>Ready to Transform Your Business?</h2>
            <p className="text-xl mb-8 opacity-90 animate-fade-in" style={{ animationDelay: "400ms" }}>
              Let our technology experts help you choose and implement the right digital solutions for your business.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in" style={{ animationDelay: "600ms" }}>
              <Button size="lg" variant="secondary" className="hover-scale" asChild>
                <Link to="/app/services/digital-tools">Explore Solutions</Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary hover-scale" asChild>
                <Link to="/contact?type=demo">Schedule Consultation</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default DigitalToolsServicePage;
