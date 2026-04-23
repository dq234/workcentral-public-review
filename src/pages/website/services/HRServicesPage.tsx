import React, { useState } from 'react';
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Users, Shield, TrendingUp, FileText, Clock, Settings, ArrowRight, CheckCircle, Award, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useRoleBasedRouting } from "@/hooks/useRoleBasedRouting";
import CrossSellSection from '@/components/marketing/CrossSellSection';
import UpsellBanner from '@/components/marketing/UpsellBanner';
import heroImage from "@/assets/hr-hero.jpg";

const HRServicesPage = () => {
  const [showAssessment, setShowAssessment] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { redirectToDashboard } = useRoleBasedRouting();

  const handleGetStarted = () => {
    if (user) {
      redirectToDashboard();
    } else {
      navigate("/auth?signup=true");
    }
  };

  const coreServices = [
    {
      title: "Employee Management",
      description: "Complete employee lifecycle management from onboarding to offboarding",
      features: ["Employee records", "Digital onboarding", "Performance tracking", "Exit management"],
      icon: <Users className="h-6 w-6" />
    },
    {
      title: "Payroll & Benefits",
      description: "Automated payroll processing and comprehensive benefits administration",
      features: ["Payroll automation", "Tax compliance", "Benefits management", "Compensation planning"],
      icon: <FileText className="h-6 w-6" />
    },
    {
      title: "Compliance & Legal",
      description: "Stay compliant with Nigerian labor laws and international standards",
      features: ["Legal compliance", "Policy management", "Audit support", "Risk assessment"],
      icon: <Shield className="h-6 w-6" />
    },
    {
      title: "Performance Management",
      description: "Drive employee performance with modern performance management tools",
      features: ["Goal setting", "Performance reviews", "360-degree feedback", "Development plans"],
      icon: <TrendingUp className="h-6 w-6" />
    }
  ];

  const hrProcess = [
    {
      step: "1",
      title: "HR Assessment",
      description: "Evaluate your current HR systems and identify improvement areas"
    },
    {
      step: "2", 
      title: "System Setup",
      description: "Configure and customize HR systems to match your business needs"
    },
    {
      step: "3",
      title: "Employee Migration", 
      description: "Migrate existing employee data and train your team on new systems"
    },
    {
      step: "4",
      title: "Ongoing Support",
      description: "Continuous support and optimization of your HR operations"
    }
  ];

  const pricingTiers = [
    {
      name: "Starter",
      price: "₦50,000",
      period: "/month",
      description: "Perfect for small businesses getting started with HR management",
      features: [
        "Up to 25 employees",
        "Basic employee records",
        "Simple payroll processing",
        "Email support",
        "Basic compliance tools"
      ],
      isPopular: false
    },
    {
      name: "Professional",
      price: "₦150,000",
      period: "/month",
      description: "Comprehensive HR solution for growing companies",
      features: [
        "Up to 100 employees",
        "Advanced employee management",
        "Full payroll & benefits",
        "Performance management",
        "Compliance monitoring",
        "Phone & email support",
        "Custom reports"
      ],
      isPopular: true
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "pricing",
      description: "Tailored HR solutions for large organizations",
      features: [
        "Unlimited employees",
        "Full HR suite",
        "Advanced analytics",
        "Custom integrations",
        "Dedicated account manager",
        "24/7 priority support",
        "Training & consultation"
      ],
      isPopular: false
    }
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "HR Services",
    "provider": {
      "@type": "Organization",
      "name": "WorkCentral"
    },
    "description": "Comprehensive HR management services including employee management, payroll, compliance, and performance management",
    "areaServed": "Nigeria",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "HR Services",
      "itemListElement": coreServices.map(service => ({
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": service.title,
          "description": service.description
        }
      }))
    }
  };

  return (
    <>
      <Helmet>
        <title>HR Services & Human Resources Management | WorkCentral Nigeria</title>
        <meta name="description" content="Complete HR management services in Nigeria. Employee management, payroll processing, compliance, and performance management solutions for your business." />
        <meta name="keywords" content="HR services Nigeria, human resources management Lagos, payroll services, employee management, HR compliance Nigeria" />
        <link rel="canonical" href="https://workcentral.io/services/hr" />
        <meta property="og:title" content="HR Services & Human Resources Management - WorkCentral" />
        <meta property="og:description" content="Complete HR management services in Nigeria. Employee management, payroll, compliance, and performance solutions." />
        <meta property="og:url" content="https://workcentral.io/services/hr" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      <UpsellBanner currentService="hr-services" />
      
      <div className="min-h-screen">
        {/* Hero Section */}
        <motion.section 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="relative min-h-screen flex items-center pt-16 bg-gradient-to-b from-gray-900 via-gray-900 to-primary/10"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70" />
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{ backgroundImage: `url(${heroImage})` }}
          />
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="text-left"
              >
                <motion.h1 
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="text-4xl sm:text-6xl font-bold text-white mb-6 leading-tight"
                >
                  Complete HR
                  <span className="block text-secondary mt-3">Management Solutions</span>
                </motion.h1>
                
                <motion.p 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.6 }}
                  className="text-xl text-gray-300 mb-8"
                >
                  Transform your human resources operations with our comprehensive HR platform. 
                  From employee onboarding to performance management, we've got you covered.
                </motion.p>

                {/* Stats Badges */}
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                  className="flex flex-wrap gap-4 mb-8"
                >
                  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2">
                    <span className="text-white font-semibold">25+ Companies</span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2">
                    <span className="text-white font-semibold">95% Satisfaction</span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2">
                    <span className="text-white font-semibold">40% Time Saved</span>
                  </div>
                </motion.div>

                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1.0, duration: 0.6 }}
                  className="flex flex-col sm:flex-row gap-4"
                >
                  <Button
                    size="lg"
                    className="bg-primary hover:bg-primary/90 text-lg hover-scale"
                    onClick={handleGetStarted}
                  >
                    {user ? "Go to Dashboard" : "Start Free Trial"} <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                  <Button
                    size="lg"
                    className="bg-white text-primary border-white hover:bg-white/90 hover:text-primary/90 text-lg hover-scale"
                    onClick={() => setShowAssessment(true)}
                  >
                    Get Free Assessment
                  </Button>
                </motion.div>

                {/* Trust Indicators */}
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1.2, duration: 0.6 }}
                  className="flex items-center gap-6 mt-8 text-gray-300"
                >
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    <span className="text-sm">Nigerian Compliant</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    <span className="text-sm">Enterprise Ready</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    <span className="text-sm">24/7 Support</span>
                  </div>
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="lg:block hidden"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-lg blur-3xl" />
                  <img 
                    src={heroImage}
                    alt="HR Management Dashboard Preview" 
                    className="relative rounded-lg shadow-2xl"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </motion.section>

        {/* Core HR Services */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <motion.div 
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Core HR Services</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Everything you need to manage your workforce effectively and stay compliant 
                with Nigerian labor laws and international best practices.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {coreServices.map((service, index) => (
                <motion.div
                  key={index}
                  initial={{ y: 30, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-blue-500 hover-scale h-full">
                    <CardHeader>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                          {service.icon}
                        </div>
                        <CardTitle className="text-lg">{service.title}</CardTitle>
                      </div>
                      <CardDescription className="text-sm">
                        {service.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {service.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-sm">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* HR Technology Platform */}
        <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-50">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold mb-6">Advanced HR Technology Platform</h2>
                <p className="text-lg text-muted-foreground mb-8">
                  Our cloud-based HR platform integrates seamlessly with your existing business systems, 
                  providing real-time insights and automation that saves time and reduces errors.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-blue-600" />
                    <span>Real-time reporting</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Settings className="h-5 w-5 text-blue-600" />
                    <span>Custom workflows</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-blue-600" />
                    <span>Bank-level security</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-blue-600" />
                    <span>Self-service portal</span>
                  </div>
                </div>
                <Button size="lg" className="mt-8" asChild>
                  <Link to="/contact?service=hr&type=demo">Request Platform Demo</Link>
                </Button>
              </div>
              <div className="bg-white p-8 rounded-xl shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Platform Features</h3>
                <ul className="space-y-3">
                  {[
                    "Employee self-service portal",
                    "Automated payroll calculations",
                    "Leave management system",
                    "Performance review workflows",
                    "Compliance monitoring dashboard",
                    "Custom reporting and analytics",
                    "Mobile app for employees",
                    "Integration with accounting systems"
                  ].map((feature, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Implementation Process */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Our HR Implementation Process</h2>
              <p className="text-lg text-muted-foreground">
                A proven methodology to transform your HR operations with minimal disruption
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {hrProcess.map((process, index) => (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                    {process.step}
                  </div>
                  <h3 className="font-semibold mb-2">{process.title}</h3>
                  <p className="text-muted-foreground text-sm">{process.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Tiers */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div 
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl font-bold mb-4">HR Service Packages</h2>
              <p className="text-lg text-muted-foreground">
                Choose the right HR solution for your business size and needs
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {pricingTiers.map((tier, index) => (
                <motion.div
                  key={index}
                  initial={{ y: 30, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <Card className={`relative hover-scale h-full ${tier.isPopular ? 'border-blue-500 shadow-lg scale-105' : ''}`}>
                    {tier.isPopular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                          Most Popular
                        </span>
                      </div>
                    )}
                    <CardHeader className="text-center">
                      <CardTitle className="text-xl">{tier.name}</CardTitle>
                      <div className="text-3xl font-bold text-blue-600">
                        {tier.price}<span className="text-sm font-normal text-muted-foreground">{tier.period}</span>
                      </div>
                      <CardDescription>{tier.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3 mb-6">
                        {tier.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-sm">{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <Button 
                        className={`w-full hover-scale ${tier.isPopular ? 'bg-blue-600 hover:bg-blue-700' : ''}`} 
                        variant={tier.isPopular ? 'default' : 'outline'}
                        asChild
                      >
                        <Link to={`/contact?service=hr&plan=${tier.name.toLowerCase()}`}>
                          {tier.name === 'Enterprise' ? 'Contact Sales' : 'Get Started'}
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Our HR Services */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Why Choose WorkCentral HR Services?</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-semibold mb-2">Nigerian Expertise</h3>
                <p className="text-muted-foreground">Deep understanding of Nigerian labor laws and business practices</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-semibold mb-2">Proven Results</h3>
                <p className="text-muted-foreground">98% client satisfaction and 40% reduction in HR processing time</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-semibold mb-2">Scalable Solutions</h3>
                <p className="text-muted-foreground">HR systems that grow with your business from startup to enterprise</p>
              </div>
            </div>
          </div>
        </section>

        {/* Free HR Assessment CTA */}
        {showAssessment && (
          <section className="py-20 px-4 bg-muted/30">
            <div className="container mx-auto max-w-2xl">
              <Card>
                <CardHeader className="text-center">
                  <CardTitle className="text-2xl">Free HR Assessment</CardTitle>
                  <CardDescription>
                    Get a comprehensive evaluation of your current HR systems and processes
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Company Name</label>
                        <input type="text" className="w-full mt-1 p-2 border rounded-md" />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Number of Employees</label>
                        <select className="w-full mt-1 p-2 border rounded-md">
                          <option>1-25</option>
                          <option>26-100</option>
                          <option>101-500</option>
                          <option>500+</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Current HR Challenges</label>
                      <textarea className="w-full mt-1 p-2 border rounded-md" rows={3} placeholder="Describe your main HR challenges..."></textarea>
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" className="flex-1">Submit Assessment Request</Button>
                      <Button type="button" variant="outline" onClick={() => setShowAssessment(false)}>Cancel</Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        <CrossSellSection 
          currentService="hr-services"
          title="Complete Business Solution"
          subtitle="Enhance your HR operations with professional workspace and digital tools"
        />

        {/* CTA Section */}
        <section className="py-20 bg-blue-600 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Transform Your HR Operations?</h2>
            <p className="text-xl mb-8 opacity-90">
              Join hundreds of Nigerian businesses that have streamlined their HR processes with WorkCentral.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                variant="secondary"
                onClick={() => setShowAssessment(true)}
              >
                Start Free Assessment
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-blue-600" asChild>
                <Link to="/contact?service=hr">Schedule Consultation</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default HRServicesPage;