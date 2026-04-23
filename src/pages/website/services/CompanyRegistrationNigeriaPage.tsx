
import React from 'react';
import { Helmet } from "react-helmet-async";
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Clock, Shield, CheckCircle, Users, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SITE_URL } from '@/config/urls';

const CompanyRegistrationNigeriaPage = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Company Registration Nigeria",
    "description": "Fast, reliable company registration in Nigeria. CAC registration, business name registration, incorporation services. 24-48 hour processing time.",
    "provider": {
      "@type": "Organization",
      "name": "WorkCentral",
      "url": SITE_URL
    },
    "areaServed": ["Nigeria", "Lagos", "Abuja", "Port Harcourt", "West Africa"],
    "serviceType": "Business Registration",
    "offers": {
      "@type": "Offer",
      "price": "150000",
      "priceCurrency": "NGN",
      "description": "Complete company registration package"
    }
  };

  const registrationTypes = [
    {
      title: "Private Limited Company",
      description: "Most popular choice for businesses in Nigeria",
      features: ["Limited liability protection", "Can have shareholders", "Professional credibility", "Tax advantages"],
      price: "From ₦150,000"
    },
    {
      title: "Business Name Registration", 
      description: "Simple registration for sole proprietors",
      features: ["Quick setup", "Low cost", "Individual ownership", "Basic compliance"],
      price: "From ₦50,000"
    },
    {
      title: "Non-Profit Organization",
      description: "For charitable and community organizations", 
      features: ["Tax exemptions", "Grant eligibility", "Community impact", "Regulatory compliance"],
      price: "From ₦200,000"
    }
  ];

  const process = [
    {
      step: "1",
      title: "Name Search & Reservation",
      description: "We search and reserve your preferred company name with CAC"
    },
    {
      step: "2", 
      title: "Document Preparation",
      description: "We prepare all required documents and forms for submission"
    },
    {
      step: "3",
      title: "CAC Submission",
      description: "We submit your application to the Corporate Affairs Commission"
    },
    {
      step: "4",
      title: "Certificate Issuance", 
      description: "Receive your Certificate of Incorporation within 24-48 hours"
    }
  ];

  return (
    <>
      <ComprehensiveSEO
        title="Company Registration Nigeria | CAC Registration | 24 Hour Setup"
        description="Register your company in Nigeria fast! CAC registration, business name registration, incorporation services. 24-48 hour processing. 10,000+ companies registered. Get started today."
        keywords={[
          "company registration nigeria",
          "business registration nigeria", 
          "cac registration",
          "cac registration online",
          "register company nigeria",
          "business name registration nigeria",
          "company formation nigeria",
          "incorporate company nigeria",
          "business setup nigeria",
          "nigeria company registration",
          "fast company registration nigeria",
          "24 hour company registration",
          "online business registration nigeria",
          "corporate affairs commission registration",
          "startup registration nigeria"
        ]}
        canonicalUrl={`${SITE_URL}/company-registration-nigeria`}
        structuredData={structuredData}
      />

      <Helmet>
        <title>Company Registration Nigeria | CAC Registration | 24 Hour Setup</title>
        <meta name="description" content="Register your company in Nigeria fast! CAC registration, business name registration, incorporation services. 24-48 hour processing. 10,000+ companies registered. Get started today." />
      </Helmet>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-primary/10 to-background pt-20 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Company Registration Nigeria - 24 Hour CAC Registration
            </h1>
            <p className="text-xl mb-8 text-muted-foreground">
              Register your company in Nigeria within 24-48 hours. Complete CAC registration service 
              with all required documents. Over 10,000 businesses successfully registered.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Button size="lg" asChild>
                <Link to="/business-setup">Start Registration Now</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/contact">Free Consultation</Link>
              </Button>
            </div>
            
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                <span>24-48 Hour Processing</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <span>100% Legal Compliance</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <span>10,000+ Companies Registered</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Registration Types */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Company Registration Types in Nigeria</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {registrationTypes.map((type, index) => (
              <Card key={index} className="h-full">
                <CardHeader>
                  <CardTitle className="text-xl">{type.title}</CardTitle>
                  <CardDescription>{type.description}</CardDescription>
                  <div className="text-2xl font-bold text-primary">{type.price}</div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {type.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Our Company Registration Process</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {process.map((item, index) => (
              <div key={index} className="text-center">
                <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Register Your Company in Nigeria?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join thousands of successful businesses. Get your CAC certificate in 24-48 hours.
          </p>
          <Button size="lg" variant="secondary" asChild>
            <Link to="/business-setup">Start Your Registration</Link>
          </Button>
        </div>
      </section>
    </>
  );
};

export default CompanyRegistrationNigeriaPage;
