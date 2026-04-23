
import React from 'react';
import { Helmet } from "react-helmet-async";
import { Download, FileText, CheckCircle, Users, Building, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';

const BusinessGuidePage = () => {
  const guides = [
    {
      title: "Starting a Business in Nigeria",
      description: "Complete guide to business registration, licensing, and legal requirements",
      pages: "45 pages",
      downloadUrl: "/guides/starting-business-nigeria.pdf",
      icon: <Building className="h-6 w-6" />
    },
    {
      title: "Business Registration Handbook",
      description: "Step-by-step process for CAC registration and business name reservation",
      pages: "32 pages", 
      downloadUrl: "/guides/business-registration-handbook.pdf",
      icon: <FileText className="h-6 w-6" />
    },
    {
      title: "Tax Compliance Guide",
      description: "Understanding Nigerian tax obligations for small and medium businesses",
      pages: "28 pages",
      downloadUrl: "/guides/tax-compliance-guide.pdf", 
      icon: <CheckCircle className="h-6 w-6" />
    },
    {
      title: "Virtual Office Setup Guide",
      description: "How to establish a professional business presence with virtual offices",
      pages: "20 pages",
      downloadUrl: "/guides/virtual-office-setup.pdf",
      icon: <Globe className="h-6 w-6" />
    }
  ];

  const topics = [
    "Business Registration Process",
    "Required Documents",
    "Licensing Requirements", 
    "Tax Registration",
    "Banking Requirements",
    "Office Setup Options",
    "Legal Compliance",
    "Business Structure Types"
  ];

  return (
    <>
      <Helmet>
        <title>Free Business Setup Guides | WorkCentral - Start Your Business in Nigeria</title>
        <meta name="description" content="Download free comprehensive guides on starting a business in Nigeria. Learn about registration, licensing, tax compliance, and business setup requirements." />
        <meta name="keywords" content="business setup guide Nigeria, CAC registration guide, business license requirements, tax compliance Nigeria" />
        <link rel="canonical" href="https://workcentral.io/business-guide" />
        <meta property="og:title" content="Free Business Setup Guides - WorkCentral" />
        <meta property="og:description" content="Download free comprehensive guides on starting a business in Nigeria." />
        <meta property="og:url" content="https://workcentral.io/business-guide" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-green-600 to-green-800 text-white py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Free Business Setup Guides
              </h1>
              <p className="text-xl mb-8 opacity-90">
                Comprehensive guides to help you start and grow your business in Nigeria. 
                Download our expert resources for free.
              </p>
              <Button size="lg" variant="secondary" asChild>
                <Link to="#guides">Browse Guides</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* What's Covered */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">What's Covered in Our Guides</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Everything you need to know to start your business legally and efficiently in Nigeria.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              {topics.map((topic, index) => (
                <div key={index} className="text-center p-4 bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="font-medium text-sm">{topic}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Available Guides */}
        <section id="guides" className="py-20 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Available Guides</h2>
              <p className="text-lg text-gray-600">
                Download our comprehensive business setup guides
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {guides.map((guide, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-green-100 rounded-lg text-green-600">
                        {guide.icon}
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-xl">{guide.title}</CardTitle>
                        <span className="text-sm text-gray-500">{guide.pages}</span>
                      </div>
                    </div>
                    <CardDescription className="text-base">
                      {guide.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full" asChild>
                      <a href={guide.downloadUrl} download>
                        <Download className="h-4 w-4 mr-2" />
                        Download Free Guide
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Why Download Our Guides */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Why Choose Our Business Guides?</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Expert Knowledge</h3>
                <p className="text-gray-600">Written by business setup experts with years of experience</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Up-to-Date Information</h3>
                <p className="text-gray-600">Regularly updated to reflect current regulations and requirements</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Practical Templates</h3>
                <p className="text-gray-600">Includes templates and checklists for easy implementation</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-green-600 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Need Personal Assistance?</h2>
            <p className="text-xl mb-8 opacity-90">
              Our business setup experts are ready to help you navigate the process personally.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/services/business-setup">Get Professional Help</Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-green-600" asChild>
                <Link to="/contact">Contact Our Experts</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default BusinessGuidePage;
