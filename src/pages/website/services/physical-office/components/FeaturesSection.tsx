
import React from 'react';
import { Wifi, Coffee, Car, Shield, Headphones, Printer } from 'lucide-react';

const features = [
  {
    icon: Wifi,
    title: "High-Speed Internet",
    description: "Fiber-optic internet with backup connections ensuring 99.9% uptime for your business operations."
  },
  {
    icon: Coffee,
    title: "Premium Amenities",
    description: "Complimentary coffee, tea, and refreshments with fully equipped kitchen facilities."
  },
  {
    icon: Car,
    title: "Secure Parking",
    description: "Dedicated parking spaces with 24/7 security for you and your clients' peace of mind."
  },
  {
    icon: Shield,
    title: "Advanced Security",
    description: "Biometric access control, CCTV monitoring, and round-the-clock security personnel."
  },
  {
    icon: Headphones,
    title: "Reception Services",
    description: "Professional reception and call handling services to maintain your business image."
  },
  {
    icon: Printer,
    title: "Business Support",
    description: "Printing, scanning, and administrative support services available on-demand."
  }
];

const FeaturesSection = () => {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Everything You Need to Succeed
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Our office spaces come fully equipped with premium amenities and services 
            designed to enhance productivity and professionalism.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <div key={index} className="bg-gray-50 p-8 rounded-xl hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-6">
                  <IconComponent className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
