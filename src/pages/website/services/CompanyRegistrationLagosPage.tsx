
import React from 'react';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { BreadcrumbSEO } from '@/components/seo/BreadcrumbSEO';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, MapPin, Clock, DollarSign, Phone, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

const CompanyRegistrationLagosPage = () => {
  const benefits = [
    "Fast 24-48 hour registration",
    "Lagos business address included",
    "CAC-certified processes",
    "Free consultation with experts",
    "Document preparation included",
    "Post-registration support"
  ];

  const process = [
    {
      step: 1,
      title: "Name Search & Reservation",
      description: "We search and reserve your preferred company name with CAC",
      time: "Same day"
    },
    {
      step: 2,
      title: "Document Preparation",
      description: "Our experts prepare all required documents and forms",
      time: "1 business day"
    },
    {
      step: 3,
      title: "CAC Submission",
      description: "Submit application to Corporate Affairs Commission",
      time: "1 business day"
    },
    {
      step: 4,
      title: "Certificate Delivery",
      description: "Receive your certificate of incorporation",
      time: "1-2 business days"
    }
  ];

  const packages = [
    {
      name: "Basic Registration",
      price: "₦25,000",
      features: [
        "Company name search",
        "CAC registration",
        "Certificate of incorporation",
        "Basic consultation"
      ]
    },
    {
      name: "Premium Package",
      price: "₦45,000",
      popular: true,
      features: [
        "Everything in Basic",
        "Lagos business address",
        "Bank account opening support",
        "Tax registration guidance",
        "1-year compliance support"
      ]
    },
    {
      name: "Enterprise Package",
      price: "₦75,000",
      features: [
        "Everything in Premium",
        "Virtual office (3 months)",
        "Professional website",
        "Business consulting session",
        "Priority support"
      ]
    }
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Company Registration Lagos",
    "description": "Fast and reliable company registration services in Lagos, Nigeria. Register your business with CAC in 24-48 hours.",
    "provider": {
      "@type": "Organization",
      "name": "WorkCentral",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Lagos",
        "addressRegion": "Lagos State",
        "addressCountry": "NG"
      }
    },
    "areaServed": "Lagos, Nigeria",
    "serviceType": "Business Registration",
    "offers": packages.map(pkg => ({
      "@type": "Offer",
      "name": pkg.name,
      "price": pkg.price.replace("₦", ""),
      "priceCurrency": "NGN"
    }))
  };

  return (
    <>
      <ComprehensiveSEO
        title="Company Registration Lagos - Fast CAC Registration | WorkCentral"
        description="Register your company in Lagos, Nigeria within 24-48 hours. Expert CAC registration services, Lagos business address, and full compliance support. Get started today!"
        keywords={[
          "company registration lagos",
          "business registration lagos nigeria",
          "CAC registration lagos",
          "register company lagos",
          "business setup lagos",
          "company formation lagos",
          "lagos business registration",
          "workcentral lagos"
        ]}
        structuredData={structuredData}
      />
      
      <div className="min-h-screen bg-background">
        <BreadcrumbSEO />
        
        {/* Hero Section */}
        <section className="py-16 px-4 bg-gradient-to-br from-primary/10 to-secondary/10">
          <div className="container mx-auto max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="h-5 w-5 text-primary" />
                  <Badge variant="outline">Lagos, Nigeria</Badge>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold mb-6">
                  Company Registration in Lagos
                </h1>
                <p className="text-xl text-muted-foreground mb-8">
                  Register your company in Lagos within 24-48 hours. Get your CAC certificate, 
                  Lagos business address, and full compliance support from Nigeria's trusted experts.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button size="lg" asChild>
                    <Link to="/business-setup">Start Registration</Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link to="/contact">Get Free Quote</Link>
                  </Button>
                </div>
              </div>
              
              <Card className="p-8">
                <CardHeader>
                  <CardTitle className="text-center">Why Choose Lagos?</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span>Nigeria's commercial capital</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span>Access to major banks & financial institutions</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span>Largest consumer market in West Africa</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span>Strategic location for business expansion</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold text-center mb-12">
              Why Register Your Company in Lagos?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-3 p-4 rounded-lg bg-primary/5">
                  <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                  <span className="font-medium">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Process Section */}
        <section className="py-16 px-4 bg-muted/50">
          <div className="container mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold text-center mb-12">
              Our 4-Step Registration Process
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {process.map((step) => (
                <Card key={step.step} className="text-center">
                  <CardHeader>
                    <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4">
                      {step.step}
                    </div>
                    <CardTitle className="text-lg">{step.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">{step.description}</p>
                    <div className="flex items-center justify-center gap-2 text-sm font-medium">
                      <Clock className="h-4 w-4" />
                      {step.time}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold text-center mb-12">
              Choose Your Registration Package
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {packages.map((pkg, index) => (
                <Card key={index} className={`relative ${pkg.popular ? 'border-primary shadow-lg' : ''}`}>
                  {pkg.popular && (
                    <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      Most Popular
                    </Badge>
                  )}
                  <CardHeader className="text-center">
                    <CardTitle className="text-xl">{pkg.name}</CardTitle>
                    <div className="text-3xl font-bold text-primary">{pkg.price}</div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3 mb-6">
                      {pkg.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button 
                      className={`w-full ${pkg.popular ? '' : 'variant-outline'}`}
                      variant={pkg.popular ? 'default' : 'outline'}
                      asChild
                    >
                      <Link to="/business-setup">Choose Package</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section className="py-16 px-4 bg-primary text-white">
          <div className="container mx-auto max-w-4xl text-center">
            <h2 className="text-3xl font-bold mb-6">
              Ready to Register Your Company in Lagos?
            </h2>
            <p className="text-xl mb-8 text-white/90">
              Get expert guidance and fast registration services. Contact us today!
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="flex items-center justify-center gap-3">
                <Phone className="h-5 w-5" />
                <span>+234 201 888 0236</span>
              </div>
              <div className="flex items-center justify-center gap-3">
                <Mail className="h-5 w-5" />
                <span>lagos@workcentral.ng</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/business-setup">Start Registration Now</Link>
              </Button>
              <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-primary" asChild>
                <Link to="/contact">Schedule Consultation</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default CompanyRegistrationLagosPage;
