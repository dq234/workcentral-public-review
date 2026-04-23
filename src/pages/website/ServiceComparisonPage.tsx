
import React from 'react';
import { Helmet } from "react-helmet-async";
import { Check, X, Star, Building, Users, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';

const ServiceComparisonPage = () => {
  const comparisonData = [
    {
      feature: "Professional Business Address",
      virtualOffice: true,
      physicalOffice: true, 
      meetingRooms: false,
      description: "Get a prestigious business address for your company"
    },
    {
      feature: "Mail Handling & Forwarding",
      virtualOffice: true,
      physicalOffice: true,
      meetingRooms: false,
      description: "Professional mail management services"
    },
    {
      feature: "Dedicated Workspace",
      virtualOffice: false,
      physicalOffice: true,
      meetingRooms: false,
      description: "Your own private office space"
    },
    {
      feature: "Meeting Room Access",
      virtualOffice: "Limited",
      physicalOffice: true,
      meetingRooms: true,
      description: "Access to professional meeting facilities"
    },
    {
      feature: "Reception Services",
      virtualOffice: true,
      physicalOffice: true,
      meetingRooms: false,
      description: "Professional call answering and guest reception"
    },
    {
      feature: "24/7 Access",
      virtualOffice: false,
      physicalOffice: true,
      meetingRooms: false,
      description: "Round-the-clock access to your workspace"
    },
    {
      feature: "Storage Space",
      virtualOffice: false,
      physicalOffice: true,
      meetingRooms: false,
      description: "Physical storage for documents and equipment"
    },
    {
      feature: "Flexible Booking",
      virtualOffice: false,
      physicalOffice: false,
      meetingRooms: true,
      description: "Book spaces as needed without long-term commitment"
    }
  ];

  const services = [
    {
      name: "Virtual Office",
      price: "From ₦25,000/month",
      icon: <Globe className="h-8 w-8" />,
      bestFor: "Remote businesses, startups, international companies",
      link: "/services/virtual-office"
    },
    {
      name: "Physical Office",
      price: "From ₦150,000/month", 
      icon: <Building className="h-8 w-8" />,
      bestFor: "Established businesses, teams that work together daily",
      link: "/services/physical-office"
    },
    {
      name: "Meeting Rooms",
      price: "From ₦5,000/hour",
      icon: <Users className="h-8 w-8" />,
      bestFor: "Client meetings, presentations, occasional collaborations",
      link: "/services/meeting-rooms"
    }
  ];

  const renderFeatureValue = (value: boolean | string) => {
    if (value === true) {
      return <Check className="h-5 w-5 text-green-600 mx-auto" />;
    } else if (value === false) {
      return <X className="h-5 w-5 text-gray-400 mx-auto" />;
    } else {
      return <span className="text-sm text-orange-600 font-medium">{value}</span>;
    }
  };

  return (
    <>
      <Helmet>
        <title>Service Comparison - Virtual Office vs Physical Office vs Meeting Rooms | WorkCentral</title>
        <meta name="description" content="Compare WorkCentral's workspace solutions: virtual office, physical office, and meeting rooms. Find the perfect fit for your business needs and budget." />
        <meta name="keywords" content="workspace comparison, virtual office vs physical office, meeting room rental, workspace solutions Nigeria" />
        <link rel="canonical" href="https://workcentral.io/service-comparison" />
        <meta property="og:title" content="Service Comparison - WorkCentral Workspace Solutions" />
        <meta property="og:description" content="Compare our workspace solutions to find the perfect fit for your business." />
        <meta property="og:url" content="https://workcentral.io/service-comparison" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-indigo-600 to-indigo-800 text-white py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Compare Our Workspace Solutions
              </h1>
              <p className="text-xl mb-8 opacity-90">
                Find the perfect workspace solution for your business. Compare features, 
                pricing, and benefits to make an informed decision.
              </p>
            </div>
          </div>
        </section>

        {/* Service Overview Cards */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Our Workspace Solutions</h2>
              <p className="text-lg text-gray-600">
                Three distinct solutions designed for different business needs
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
              {services.map((service, index) => (
                <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-600">
                      {service.icon}
                    </div>
                    <CardTitle className="text-xl">{service.name}</CardTitle>
                    <CardDescription className="text-lg font-semibold text-indigo-600">
                      {service.price}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-6">{service.bestFor}</p>
                    <Button className="w-full" asChild>
                      <Link to={service.link}>Learn More</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Detailed Comparison Table */}
        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Detailed Feature Comparison</h2>
              <p className="text-lg text-gray-600">
                See exactly what's included with each workspace solution
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left font-semibold text-gray-900">Feature</th>
                      <th className="px-6 py-4 text-center font-semibold text-gray-900">Virtual Office</th>
                      <th className="px-6 py-4 text-center font-semibold text-gray-900">Physical Office</th>
                      <th className="px-6 py-4 text-center font-semibold text-gray-900">Meeting Rooms</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {comparisonData.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <div className="font-medium text-gray-900">{item.feature}</div>
                            <div className="text-sm text-gray-500">{item.description}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {renderFeatureValue(item.virtualOffice)}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {renderFeatureValue(item.physicalOffice)}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {renderFeatureValue(item.meetingRooms)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Which Solution is Right for You */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Which Solution is Right for You?</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="border-2 border-green-200 bg-green-50">
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="h-5 w-5 text-green-600" />
                    <CardTitle className="text-green-800">Choose Virtual Office If:</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>You work remotely or from home</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>You need a professional business address</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>You want to minimize overhead costs</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>You're starting a new business</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-2 border-blue-200 bg-blue-50">
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="h-5 w-5 text-blue-600" />
                    <CardTitle className="text-blue-800">Choose Physical Office If:</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span>You have a team that works together daily</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span>You need dedicated workspace and storage</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span>You frequently host clients and meetings</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span>You value privacy and exclusivity</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-2 border-purple-200 bg-purple-50">
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="h-5 w-5 text-purple-600" />
                    <CardTitle className="text-purple-800">Choose Meeting Rooms If:</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      <span>You only need occasional meeting space</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      <span>You want flexibility without commitment</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      <span>You work primarily from other locations</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      <span>You need professional space for presentations</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-indigo-600 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Still Not Sure Which Solution is Best?</h2>
            <p className="text-xl mb-8 opacity-90">
              Our workspace consultants can help you choose the perfect solution for your business needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/contact">Get Personalized Recommendation</Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-indigo-600" asChild>
                <Link to="/contact?type=tour">Schedule a Tour</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default ServiceComparisonPage;
