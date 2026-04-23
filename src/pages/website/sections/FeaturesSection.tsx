
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, MapPin, Clock, Wifi, Shield, Headphones } from 'lucide-react';

const features = [
  {
    icon: <MapPin className="h-6 w-6 text-primary" />,
    title: "Prime Locations",
    description: "Virtual offices, meeting rooms, and private offices in Lagos, Abuja, and more"
  },
  {
    icon: <Clock className="h-6 w-6 text-primary" />,
    title: "24/7 Access",
    description: "Round-the-clock access to your workspace with secure entry systems"
  },
  {
    icon: <Wifi className="h-6 w-6 text-primary" />,
    title: "All-Inclusive Amenities",
    description: "High-speed WiFi, utilities, reception services, and premium facilities included"
  },
  {
    icon: <Building2 className="h-6 w-6 text-primary" />,
    title: "Flexible Terms",
    description: "Daily, monthly, or annual plans — scale up or down as your business grows"
  },
  {
    icon: <Shield className="h-6 w-6 text-primary" />,
    title: "Professional Image",
    description: "Prestigious business address and mail handling to elevate your brand"
  },
  {
    icon: <Headphones className="h-6 w-6 text-primary" />,
    title: "Dedicated Support",
    description: "On-site staff and concierge services to handle your day-to-day needs"
  }
];

const FeaturesSection: React.FC = () => {
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Why Choose WorkCentral?</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Everything you need for a productive, professional workspace experience
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="text-center h-full">
              <CardHeader>
                <div className="flex justify-center mb-4">
                  <div className="p-3 bg-primary/10 rounded-full">
                    {feature.icon}
                  </div>
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
