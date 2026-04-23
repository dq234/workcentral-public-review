import React from 'react';
import { Helmet } from "react-helmet-async";
import ServiceBundleCard from '@/components/marketing/ServiceBundleCard';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Star, ArrowRight, CheckCircle } from 'lucide-react';

const ServiceBundlesPage = () => {
  const bundles = [
    {
      title: "Startup Essentials",
      description: "Everything you need to launch your business professionally",
      originalPrice: "₦180,000/year",
      bundlePrice: "₦120,000/year",
      savings: "₦60,000",
      services: [
        "Business Registration (CAC)",
        "Virtual Office with Mail Handling",
        "Digital Tools Suite",
        "Monthly Meeting Room Credits (4 hours)"
      ],
      features: [
        "Professional business address",
        "Mail scanning and forwarding",
        "Document management system",
        "Basic CRM and project tools",
        "Priority customer support",
        "Setup assistance included"
      ],
      ctaText: "Start Your Business",
      ctaLink: "/bundles/startup-essentials",
      isPopular: true
    },
    {
      title: "Growth Package",
      description: "Scale your business with comprehensive workspace solutions",
      originalPrice: "₦350,000/year", 
      bundlePrice: "₦280,000/year",
      savings: "₦70,000",
      services: [
        "Private Office (Small)",
        "Virtual Office Service",
        "Unlimited Meeting Room Access",
        "Digital Tools Premium"
      ],
      features: [
        "Dedicated 2-person office space",
        "Additional virtual addresses",
        "Unlimited use of The Start Up Room",
        "Advanced business tools suite",
        "Recruitment support (2 hires/year)",
        "24/7 office access"
      ],
      ctaText: "Scale Your Business",
      ctaLink: "/bundles/growth-package",
      badge: "Best Value"
    },
    {
      title: "Enterprise Solution",
      description: "Complete business infrastructure for established companies",
      originalPrice: "₦750,000/year",
      bundlePrice: "₦600,000/year", 
      savings: "₦150,000",
      services: [
        "Executive Office Suite",
        "Multiple Virtual Offices",
        "Dedicated Meeting Facilities",
        "Full Digital Platform",
        "Talent Solutions Package"
      ],
      features: [
        "Premium 6-person office suite",
        "Virtual offices in 3 locations",
        "Exclusive access to The Harvest Room",
        "Complete digital infrastructure",
        "Unlimited recruitment services",
        "Dedicated account manager",
        "Priority technical support"
      ],
      ctaText: "Go Enterprise",
      ctaLink: "/bundles/enterprise-solution"
    },
    {
      title: "Remote First",
      description: "Perfect for distributed teams and remote businesses",
      originalPrice: "₦150,000/year",
      bundlePrice: "₦99,000/year",
      savings: "₦51,000",
      services: [
        "Virtual Office Premium",
        "Digital Tools Suite",
        "Monthly Meeting Credits (8 hours)",
        "Team Collaboration Tools"
      ],
      features: [
        "Professional address in Lagos",
        "Advanced mail management",
        "Cloud-based business tools",
        "Video conferencing facilities",
        "Team productivity suite",
        "Remote team management tools"
      ],
      ctaText: "Build Remote Team",
      ctaLink: "/bundles/remote-first"
    },
    {
      title: "Meeting Pro",
      description: "Unlimited access to premium meeting and training facilities",
      originalPrice: "₦240,000/year",
      bundlePrice: "₦180,000/year",
      savings: "₦60,000", 
      services: [
        "Unlimited Meeting Room Access",
        "Virtual Office Basic",
        "Event Planning Support",
        "Digital Presentation Tools"
      ],
      features: [
        "Access to all meeting rooms",
        "Professional business address",
        "Event coordination assistance",
        "Presentation and AV equipment",
        "Catering arrangements",
        "Flexible booking system"
      ],
      ctaText: "Book Unlimited",
      ctaLink: "/bundles/meeting-pro"
    },
    {
      title: "Talent Builder",
      description: "Comprehensive recruitment and workspace solution",
      originalPrice: "₦400,000/year",
      bundlePrice: "₦320,000/year",
      savings: "₦80,000",
      services: [
        "Shared Office Space",
        "Unlimited Recruitment Support", 
        "Training Room Access",
        "HR Digital Tools"
      ],
      features: [
        "Flexible coworking space",
        "End-to-end recruitment services",
        "Employee training facilities",
        "HR management platform",
        "Onboarding support",
        "Team building activities"
      ],
      ctaText: "Build Your Team",
      ctaLink: "/bundles/talent-builder"
    }
  ];

  const benefits = [
    "Save up to 40% compared to individual services",
    "Seamless integration between all services",
    "Priority booking and support",
    "Flexible upgrade/downgrade options",
    "30-day money-back guarantee",
    "Dedicated account management"
  ];

  return (
    <>
      <Helmet>
        <title>Service Bundles & Packages | WorkCentral - Complete Business Solutions</title>
        <meta name="description" content="Save up to 40% with WorkCentral's service bundles. Complete business packages combining virtual office, meeting rooms, digital tools, and talent solutions." />
        <meta name="keywords" content="business packages Nigeria, workspace bundles, virtual office packages Lagos, complete business solutions" />
        <link rel="canonical" href="https://workcentral.io/bundles" />
        <meta property="og:title" content="Service Bundles & Packages - WorkCentral" />
        <meta property="og:description" content="Save up to 40% with complete business solution packages." />
        <meta property="og:url" content="https://workcentral.io/bundles" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary to-primary/80 text-white py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Star className="h-6 w-6 text-yellow-300 fill-current" />
                <span className="bg-yellow-300 text-primary px-3 py-1 rounded-full text-sm font-bold">
                  Save up to 40%
                </span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Complete Business Solution Packages
              </h1>
              <p className="text-xl mb-8 opacity-90">
                Get everything your business needs in one integrated package. 
                From startup to enterprise, we have the perfect bundle for your growth stage.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" variant="secondary" asChild>
                  <Link to="#bundles">View All Packages</Link>
                </Button>
                <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-primary" asChild>
                  <Link to="/contact?type=bundle-consultation">Custom Package</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Why Choose Our Bundles?</h2>
              <p className="text-lg text-gray-600">
                Get more value with integrated business solutions designed to work together seamlessly
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-3 bg-white p-4 rounded-lg shadow-sm">
                  <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span className="text-sm font-medium">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bundles Grid */}
        <section id="bundles" className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Choose Your Perfect Package</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                From startups to enterprise, find the complete solution that fits your business needs and budget
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
              {bundles.map((bundle, index) => (
                <ServiceBundleCard
                  key={index}
                  title={bundle.title}
                  description={bundle.description}
                  originalPrice={bundle.originalPrice}
                  bundlePrice={bundle.bundlePrice}
                  savings={bundle.savings}
                  services={bundle.services}
                  features={bundle.features}
                  ctaText={bundle.ctaText}
                  ctaLink={bundle.ctaLink}
                  isPopular={bundle.isPopular}
                  badge={bundle.badge}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Custom Package CTA */}
        <section className="py-20 bg-primary text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Need a Custom Package?</h2>
            <p className="text-xl mb-8 opacity-90">
              Let's create a personalized bundle that perfectly fits your unique business requirements
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/contact?type=custom-bundle">
                  Request Custom Quote
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-primary" asChild>
                <Link to="/contact">
                  Schedule Consultation
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default ServiceBundlesPage;