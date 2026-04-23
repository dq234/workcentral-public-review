
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const FeaturesPage: React.FC = () => {
  const features = [
    {
      title: "AI-Powered Learning",
      description: "Intelligent content recommendations and personalized learning paths"
    },
    {
      title: "Multi-Gateway Payments",
      description: "Support for Stripe, Paystack, and Flutterwave"
    },
    {
      title: "Live Workshops",
      description: "Interactive sessions with video conferencing integration"
    },
    {
      title: "Certificate Generation",
      description: "Automated certificate issuance with verification"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-center mb-12">Platform Features</h1>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle>{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FeaturesPage;
