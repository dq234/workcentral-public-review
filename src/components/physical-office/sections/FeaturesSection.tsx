import React from 'react';
import { Building2, Users, Shield, MapPin, Clock, Wifi } from "lucide-react";

const FeaturesSection = () => {
  const features = [
    {
      icon: Building2,
      title: "Fully Furnished Offices",
      description: "Move-in ready spaces with premium furniture, ergonomic chairs, and professional decor included.",
      color: "text-primary"
    },
    {
      icon: MapPin,
      title: "Prime Lagos Locations",
      description: "Strategic locations in Alaka Estate, Ogunlana, and Ilupeju with easy access to major business districts.",
      color: "text-secondary"
    },
    {
      icon: Users,
      title: "Flexible Team Sizes",
      description: "Spaces for solo entrepreneurs to teams of 50+. Hot desks, dedicated desks, and private suites available.",
      color: "text-blue-500"
    },
    {
      icon: Shield,
      title: "24/7 Secure Access",
      description: "Round-the-clock access with biometric security, CCTV surveillance, and dedicated reception services.",
      color: "text-green-500"
    },
    {
      icon: Clock,
      title: "Flexible Lease Terms",
      description: "Daily coworking passes, monthly memberships, or annual leases. Scale up or down as your business grows.",
      color: "text-orange-500"
    },
    {
      icon: Wifi,
      title: "Enterprise-Grade WiFi",
      description: "High-speed fiber internet with backup connectivity. Video calls and large file transfers, no problem.",
      color: "text-purple-500"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Everything You Need to Work Productively
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Our office spaces come fully equipped with all the amenities your team needs 
            to focus on what matters most - growing your business.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="group p-8 rounded-2xl bg-white/80 backdrop-blur-sm border border-gray-200/50 hover:border-primary/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 animate-fade-in"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="mb-6">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br from-${feature.color.split('-')[1]}-100 to-${feature.color.split('-')[1]}-50 flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className={`h-8 w-8 ${feature.color}`} />
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4 group-hover:text-primary transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-md border border-primary/20 rounded-full px-6 py-3">
            <Shield className="h-5 w-5 text-primary" />
            <span className="text-primary font-medium">Trusted by 500+ businesses across Nigeria</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;