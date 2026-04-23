
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Download, Star, Users, Calendar, BookOpen, Globe, TrendingUp } from 'lucide-react';
import PaymentService from '@/components/services/payments/PaymentService';

const BusinessGuide: React.FC = () => {
  const [showPayment, setShowPayment] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<'guide' | 'masterclass' | 'bundle' | null>(null);

  const handlePurchase = (product: 'guide' | 'masterclass' | 'bundle') => {
    setSelectedProduct(product);
    setShowPayment(true);
  };

  const handlePaymentSuccess = (reference: string) => {
    // Store purchase info and redirect to download page
    localStorage.setItem('purchaseReference', reference);
    localStorage.setItem('purchasedProduct', selectedProduct || '');
    window.location.href = '/business-guide/download';
  };

  const guideFeatures = [
    "Complete business registration process in Nigeria",
    "Tax obligations and compliance requirements",
    "Banking and financial setup procedures",
    "Legal framework and regulatory compliance",
    "Market analysis and competitive intelligence",
    "Digital marketing strategies for Nigerian market",
    "Scaling strategies and growth hacking",
    "International expansion from Nigeria",
    "Case studies from successful Nigerian businesses",
    "Templates and checklists for immediate use"
  ];

  const masterclassFeatures = [
    "Quarterly live sessions with industry experts",
    "Interactive Q&A with successful entrepreneurs",
    "Networking opportunities with like-minded business owners",
    "Access to exclusive business resources",
    "Monthly business review and strategy sessions",
    "Priority support for business challenges"
  ];

  if (showPayment && selectedProduct) {
    const productConfig = {
      guide: {
        name: "Complete Business Guide",
        description: "The Complete Guide to Starting & Growing Your Business in Nigeria",
        amount: 25000, // ₦25,000
      },
      masterclass: {
        name: "Quarterly Masterclass Subscription",
        description: "Access to quarterly business masterclass sessions",
        amount: 50000, // ₦50,000 per quarter
      },
      bundle: {
        name: "Complete Business Package",
        description: "Business Guide + Quarterly Masterclass Subscription",
        amount: 65000, // ₦65,000 (save ₦10,000)
      }
    };

    const config = productConfig[selectedProduct];

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="text-center mb-8">
            <Button 
              variant="outline" 
              onClick={() => setShowPayment(false)}
              className="mb-4"
            >
              ← Back to Products
            </Button>
            <h1 className="text-3xl font-bold mb-4">Complete Your Purchase</h1>
            <p className="text-gray-600">You're purchasing: {config.name}</p>
          </div>

          <PaymentService
            serviceName={config.name}
            serviceDescription={config.description}
            amount={config.amount}
            currency="NGN"
            onSuccess={handlePaymentSuccess}
            customOrderId={`business-${selectedProduct}-${Date.now()}`}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <Badge className="mb-4 bg-blue-100 text-blue-800">
            🇳🇬 Nigeria's #1 Business Guide
          </Badge>
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            The Complete Guide to Starting & Growing Your Business in Nigeria
          </h1>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            A comprehensive 200+ page guide covering everything you need to know about starting, 
            running, and scaling a successful business in Nigeria. Written by industry experts 
            with real case studies and actionable insights.
          </p>
          
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <BookOpen className="h-4 w-4" />
              200+ Pages
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Users className="h-4 w-4" />
              1000+ Businesses Helped
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Globe className="h-4 w-4" />
              Local & International Focus
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <TrendingUp className="h-4 w-4" />
              Proven Strategies
            </div>
          </div>

          <div className="flex justify-center gap-2 mb-8">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star key={star} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
            ))}
            <span className="ml-2 text-gray-600">(4.9/5 from 500+ reviews)</span>
          </div>
        </div>
      </section>

      {/* Product Options */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center mb-12">Choose Your Business Success Package</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Business Guide */}
            <Card className="relative hover:shadow-xl transition-shadow">
              <CardHeader>
                <CardTitle className="text-2xl text-center">Business Guide</CardTitle>
                <CardDescription className="text-center">
                  Complete digital guide with immediate download
                </CardDescription>
                <div className="text-center">
                  <span className="text-4xl font-bold">₦25,000</span>
                  <span className="text-gray-500 block">One-time payment</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {guideFeatures.slice(0, 6).map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className="w-full" 
                  onClick={() => handlePurchase('guide')}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Buy Guide Now
                </Button>
              </CardContent>
            </Card>

            {/* Masterclass Subscription */}
            <Card className="relative hover:shadow-xl transition-shadow">
              <CardHeader>
                <CardTitle className="text-2xl text-center">Quarterly Masterclass</CardTitle>
                <CardDescription className="text-center">
                  Live sessions with industry experts every quarter
                </CardDescription>
                <div className="text-center">
                  <span className="text-4xl font-bold">₦50,000</span>
                  <span className="text-gray-500 block">Per quarter</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {masterclassFeatures.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className="w-full" 
                  onClick={() => handlePurchase('masterclass')}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Subscribe Now
                </Button>
              </CardContent>
            </Card>

            {/* Bundle Package */}
            <Card className="relative hover:shadow-xl transition-shadow border-2 border-blue-500">
              <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-500">
                BEST VALUE
              </Badge>
              <CardHeader>
                <CardTitle className="text-2xl text-center">Complete Package</CardTitle>
                <CardDescription className="text-center">
                  Business Guide + Quarterly Masterclass
                </CardDescription>
                <div className="text-center">
                  <span className="text-4xl font-bold text-blue-600">₦65,000</span>
                  <div className="flex justify-center items-center gap-2">
                    <span className="text-gray-500 line-through">₦75,000</span>
                    <Badge variant="secondary">Save ₦10,000</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm font-semibold">Everything in Business Guide</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm font-semibold">Everything in Quarterly Masterclass</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Priority email support</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Exclusive business templates</span>
                  </li>
                </ul>
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700" 
                  onClick={() => handlePurchase('bundle')}
                >
                  Get Complete Package
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Guide Content Preview */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-center mb-12">What's Inside The Guide</h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-semibold mb-4">Part 1: Getting Started</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Business idea validation and market research</li>
                <li>• Legal structures and business registration</li>
                <li>• Tax registration and compliance setup</li>
                <li>• Banking requirements and account opening</li>
                <li>• Permits and licenses needed</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-xl font-semibold mb-4">Part 2: Building & Growing</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Marketing strategies for Nigerian market</li>
                <li>• Digital presence and online marketing</li>
                <li>• Financial management and bookkeeping</li>
                <li>• Hiring and team building</li>
                <li>• Customer acquisition and retention</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-xl font-semibold mb-4">Part 3: Scaling & Expansion</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Funding options and investor readiness</li>
                <li>• Scaling operations efficiently</li>
                <li>• International expansion strategies</li>
                <li>• Technology and automation</li>
                <li>• Exit strategies and business valuation</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-xl font-semibold mb-4">Part 4: Case Studies & Resources</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• 20+ real Nigerian business case studies</li>
                <li>• Templates and checklists</li>
                <li>• Government agency contacts</li>
                <li>• Useful websites and resources</li>
                <li>• Industry-specific guidance</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-center mb-12">What Our Customers Say</h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">
                  "This guide saved me months of research. The step-by-step process for business 
                  registration was exactly what I needed. My tech startup is now legally compliant 
                  and growing fast!"
                </p>
                <div className="font-semibold">Adebayo Johnson</div>
                <div className="text-sm text-gray-500">Tech Entrepreneur, Lagos</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">
                  "The masterclass sessions are incredible. The networking alone has led to 
                  three major partnerships for my business. Worth every naira!"
                </p>
                <div className="font-semibold">Fatima Ibrahim</div>
                <div className="text-sm text-gray-500">Fashion Designer, Abuja</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="container mx-auto max-w-3xl">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-2">How do I download the guide after payment?</h3>
                <p className="text-gray-600">
                  After successful payment, you'll be redirected to a download page where you can 
                  immediately download your PDF copy of the guide.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-2">When are the masterclass sessions held?</h3>
                <p className="text-gray-600">
                  Masterclass sessions are held quarterly (every 3 months) and are typically 2-3 hours long. 
                  All sessions are recorded for subscribers who can't attend live.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-2">Is this guide suitable for international entrepreneurs?</h3>
                <p className="text-gray-600">
                  Yes! The guide specifically covers both local and international perspectives, 
                  including how foreign investors can start businesses in Nigeria.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BusinessGuide;
