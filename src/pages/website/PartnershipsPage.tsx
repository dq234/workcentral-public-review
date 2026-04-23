
import React from 'react';
import { Helmet } from "react-helmet-async";
import { Handshake, TrendingUp, Users, Award, Building, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';

const PartnershipsPage = () => {
  const partnershipTypes = [
    {
      title: "Franchise Opportunities",
      description: "Start your own WorkCentral location with our proven business model",
      benefits: ["Established brand", "Training & support", "Marketing assistance", "Operational guidance"],
      icon: <Building className="h-6 w-6" />
    },
    {
      title: "Referral Partners",
      description: "Earn commissions by referring clients to our services",
      benefits: ["Competitive commissions", "Marketing materials", "Dedicated support", "Performance tracking"],
      icon: <Handshake className="h-6 w-6" />
    },
    {
      title: "Strategic Alliances",
      description: "Joint ventures and strategic partnerships for mutual growth",
      benefits: ["Shared resources", "Co-marketing opportunities", "Expanded reach", "Innovation collaboration"],
      icon: <Globe className="h-6 w-6" />
    }
  ];

  return (
    <>
      <Helmet>
        <title>Partnership Opportunities | WorkCentral - Franchise & Business Partnerships</title>
        <meta name="description" content="Explore partnership opportunities with WorkCentral. Franchise opportunities, referral programs, and strategic alliances available across Nigeria." />
        <meta name="keywords" content="WorkCentral franchise, business partnership Nigeria, referral program, strategic alliance" />
        <link rel="canonical" href="https://workcentral.io/partnerships" />
        <meta property="og:title" content="Partnership Opportunities - WorkCentral" />
        <meta property="og:description" content="Explore partnership opportunities with WorkCentral including franchise and referral programs." />
        <meta property="og:url" content="https://workcentral.io/partnerships" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-orange-600 to-orange-800 text-white py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Partnership Opportunities
              </h1>
              <p className="text-xl mb-8 opacity-90">
                Join the WorkCentral network and grow your business with proven workspace solutions.
              </p>
              <Button size="lg" variant="secondary" asChild>
                <Link to="/contact?type=partnership">Explore Partnerships</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Partnership Types */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Partnership Models</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Choose the partnership model that best fits your business goals and resources.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {partnershipTypes.map((partnership, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
                        {partnership.icon}
                      </div>
                      <CardTitle className="text-xl">{partnership.title}</CardTitle>
                    </div>
                    <CardDescription className="text-base">
                      {partnership.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 mb-6">
                      {partnership.benefits.map((benefit, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-orange-600 rounded-full"></div>
                          <span className="text-sm">{benefit}</span>
                        </li>
                      ))}
                    </ul>
                    <Button className="w-full" asChild>
                      <Link to="/contact?type=partnership">Learn More</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Why Partner With Us */}
        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Why Partner With WorkCentral?</h2>
              <p className="text-lg text-gray-600">
                Join a growing network of successful workspace providers
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-orange-600" />
                </div>
                <h3 className="font-semibold mb-2">Growing Market</h3>
                <p className="text-gray-600 text-sm">Tap into Nigeria's rapidly expanding workspace market</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="h-8 w-8 text-orange-600" />
                </div>
                <h3 className="font-semibold mb-2">Proven Model</h3>
                <p className="text-gray-600 text-sm">Leverage our successful business model and experience</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-orange-600" />
                </div>
                <h3 className="font-semibold mb-2">Full Support</h3>
                <p className="text-gray-600 text-sm">Comprehensive training and ongoing operational support</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building className="h-8 w-8 text-orange-600" />
                </div>
                <h3 className="font-semibold mb-2">Brand Recognition</h3>
                <p className="text-gray-600 text-sm">Benefit from our established brand and reputation</p>
              </div>
            </div>
          </div>
        </section>

        {/* Partnership Process */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Partnership Process</h2>
              <p className="text-lg text-gray-600">Simple steps to join the WorkCentral network</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  1
                </div>
                <h3 className="font-semibold mb-2">Initial Inquiry</h3>
                <p className="text-gray-600 text-sm">Submit your partnership application and tell us about your goals</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  2
                </div>
                <h3 className="font-semibold mb-2">Evaluation</h3>
                <p className="text-gray-600 text-sm">We review your application and assess market potential</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  3
                </div>
                <h3 className="font-semibold mb-2">Agreement</h3>
                <p className="text-gray-600 text-sm">Finalize partnership terms and sign agreements</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  4
                </div>
                <h3 className="font-semibold mb-2">Launch</h3>
                <p className="text-gray-600 text-sm">Training, setup, and go-to-market support</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-orange-600 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Partner With Us?</h2>
            <p className="text-xl mb-8 opacity-90">
              Join the WorkCentral network and build a successful workspace business.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/contact?type=partnership">Apply Now</Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-orange-600" asChild>
                <Link to="/contact">Schedule Call</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default PartnershipsPage;
