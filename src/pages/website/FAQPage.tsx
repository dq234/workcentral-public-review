
import React, { useState } from 'react';
import { Helmet } from "react-helmet-async";
import { ChevronDown, ChevronUp, Search, Building, Globe, Users, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';

const FAQPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);

  const categories = [
    { id: 'all', name: 'All Questions', icon: <Search className="h-4 w-4" /> },
    { id: 'virtual-office', name: 'Virtual Office', icon: <Globe className="h-4 w-4" /> },
    { id: 'physical-office', name: 'Physical Office', icon: <Building className="h-4 w-4" /> },
    { id: 'meeting-rooms', name: 'Meeting Rooms', icon: <Users className="h-4 w-4" /> },
    { id: 'business-setup', name: 'Business Setup', icon: <FileText className="h-4 w-4" /> }
  ];

  const faqs = [
    {
      id: 1,
      category: 'virtual-office',
      question: 'What is included in a virtual office package?',
      answer: 'Our virtual office packages include a prestigious business address, mail handling and forwarding services, call answering service, and limited access to meeting rooms. You can use this address for business registration and on your marketing materials.'
    },
    {
      id: 2,
      category: 'virtual-office',
      question: 'Can I use the virtual office address for CAC registration?',
      answer: 'Yes, absolutely! Our virtual office addresses are valid for Corporate Affairs Commission (CAC) business registration. We provide all necessary documentation to support your registration process.'
    },
    {
      id: 3,
      category: 'physical-office',
      question: 'What are the lease terms for physical offices?',
      answer: 'We offer flexible lease terms starting from 3 months up to 3 years. Shorter terms have higher monthly rates, while longer commitments offer better pricing. All offices come fully furnished and ready to use.'
    },
    {
      id: 4,
      category: 'physical-office',
      question: 'Are utilities included in the office rent?',
      answer: 'Yes, all utilities including electricity, internet, water, and maintenance are included in your monthly rent. We also provide cleaning services and 24/7 security.'
    },
    {
      id: 5,
      category: 'meeting-rooms',
      question: 'How far in advance can I book a meeting room?',
      answer: 'You can book meeting rooms up to 3 months in advance. We recommend booking at least 24 hours ahead to ensure availability. Same-day bookings are subject to availability.'
    },
    {
      id: 6,
      category: 'meeting-rooms',
      question: 'What equipment is provided in meeting rooms?',
      answer: 'All meeting rooms come with smart TVs/projectors, video conferencing equipment, whiteboards, high-speed WiFi, and conference phones. Premium rooms also include professional lighting and recording equipment.'
    },
    {
      id: 7,
      category: 'business-setup',
      question: 'How long does business registration take?',
      answer: 'With our business setup service, CAC registration typically takes 3-5 business days once all documents are submitted. We handle the entire process including name reservation, document preparation, and submission.'
    },
    {
      id: 8,
      category: 'business-setup',
      question: 'What documents do I need for business registration?',
      answer: 'You\'ll need valid ID cards of directors/shareholders, passport photographs, proof of address, and details about your business activities. We provide a complete checklist and help you prepare all necessary documents.'
    },
    {
      id: 9,
      category: 'virtual-office',
      question: 'How does mail forwarding work?',
      answer: 'We receive mail at your virtual office address and notify you immediately. You can choose to collect it in person, have it forwarded to your preferred address, or we can scan and email important documents to you.'
    },
    {
      id: 10,
      category: 'physical-office',
      question: 'Can I scale up or down my office space?',
      answer: 'Yes, we offer flexible scaling options. You can upgrade to a larger space or downsize based on your needs. Changes typically take 30 days notice and are subject to availability.'
    },
    {
      id: 11,
      category: 'business-setup',
      question: 'Do you help with tax registration?',
      answer: 'Yes, we assist with FIRS tax registration, state tax registration, and obtaining your TIN (Tax Identification Number). This is part of our comprehensive business setup package.'
    },
    {
      id: 12,
      category: 'meeting-rooms',
      question: 'Can I cancel or reschedule a meeting room booking?',
      answer: 'Cancellations made 24 hours before the booking are fully refunded. Cancellations made less than 24 hours are charged 50%. Rescheduling is free if done 24 hours in advance.'
    }
  ];

  const filteredFAQs = faqs.filter(faq => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleFAQ = (id: number) => {
    setOpenFAQ(openFAQ === id ? null : id);
  };

  return (
    <>
      <Helmet>
        <title>Frequently Asked Questions (FAQ) | WorkCentral</title>
        <meta name="description" content="Find answers to common questions about WorkCentral's workspace solutions, virtual offices, business setup services, and meeting room rentals." />
        <meta name="keywords" content="WorkCentral FAQ, virtual office questions, business setup help, meeting room booking, workspace solutions" />
        <link rel="canonical" href="https://workcentral.io/faq" />
        <meta property="og:title" content="Frequently Asked Questions - WorkCentral" />
        <meta property="og:description" content="Find answers to common questions about our workspace solutions and services." />
        <meta property="og:url" content="https://workcentral.io/faq" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-slate-600 to-slate-800 text-white py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Frequently Asked Questions
              </h1>
              <p className="text-xl mb-8 opacity-90">
                Find answers to common questions about our workspace solutions and services. 
                Can't find what you're looking for? Contact our support team.
              </p>
              
              {/* Search Bar */}
              <div className="max-w-2xl mx-auto">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Input
                    type="text"
                    placeholder="Search for answers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 py-3 text-lg bg-white text-gray-900"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Category Filter */}
        <section className="py-8 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap gap-2 justify-center">
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={activeCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveCategory(category.id)}
                  className="mb-2 flex items-center gap-2"
                >
                  {category.icon}
                  {category.name}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ List */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              {filteredFAQs.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">No results found</h3>
                  <p className="text-gray-500">Try adjusting your search or browse different categories</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredFAQs.map((faq) => (
                    <Card key={faq.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-0">
                        <button
                          onClick={() => toggleFAQ(faq.id)}
                          className="w-full text-left p-6 flex justify-between items-center hover:bg-gray-50"
                        >
                          <h3 className="font-semibold pr-4">{faq.question}</h3>
                          {openFAQ === faq.id ? (
                            <ChevronUp className="h-5 w-5 text-gray-500 flex-shrink-0" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-gray-500 flex-shrink-0" />
                          )}
                        </button>
                        
                        {openFAQ === faq.id && (
                          <div className="px-6 pb-6">
                            <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Quick Links */}
        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Popular Help Topics</h2>
              <p className="text-lg text-gray-600">
                Quick access to our most requested information
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              <Card className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <Globe className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Getting Started</h3>
                  <p className="text-sm text-gray-600 mb-4">How to set up your virtual office</p>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/services/virtual-office">Learn More</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <Building className="h-12 w-12 text-green-600 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Office Spaces</h3>
                  <p className="text-sm text-gray-600 mb-4">Private office rental options</p>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/services/physical-office">Learn More</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <Users className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Meeting Rooms</h3>
                  <p className="text-sm text-gray-600 mb-4">Booking and cancellation policies</p>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/services/meeting-rooms">Learn More</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <FileText className="h-12 w-12 text-orange-600 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Business Setup</h3>
                  <p className="text-sm text-gray-600 mb-4">Registration and compliance help</p>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/services/business-setup">Learn More</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Contact Support */}
        <section className="py-20 bg-slate-600 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Still Have Questions?</h2>
            <p className="text-xl mb-8 opacity-90">
              Our support team is here to help. Get in touch and we'll respond within 24 hours.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/contact">Contact Support</Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-slate-600" asChild>
                <Link to="/help">Browse Help Center</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default FAQPage;
