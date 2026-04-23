import React from 'react';
import { CheckCircle, TrendingUp, Users, Coffee, Car, Headphones } from "lucide-react";

const BenefitsSection = () => {
  const benefits = [
    {
      icon: TrendingUp,
      title: "Professional Business Address",
      description: "Impress clients with a prestigious Lagos address. Mail handling and business registration support included.",
      stat: "100% Professional"
    },
    {
      icon: Users,
      title: "Networking Opportunities",
      description: "Connect with 500+ professionals in our coworking community. Regular events and workshops.",
      stat: "500+ Members"
    },
    {
      icon: Coffee,
      title: "Complimentary Amenities",
      description: "Unlimited coffee, tea, and filtered water. Fully-equipped kitchens and break rooms.",
      stat: "All Included"
    },
    {
      icon: Car,
      title: "On-Site Parking",
      description: "Dedicated parking spaces for tenants and visitors. Secure, well-lit parking areas.",
      stat: "Free Parking"
    },
    {
      icon: Headphones,
      title: "Meeting Room Access",
      description: "Book conference rooms for client meetings. Presentation equipment and video conferencing included.",
      stat: "10+ Rooms"
    },
    {
      icon: CheckCircle,
      title: "Utilities Included",
      description: "Electricity, water, AC, and internet - all covered. No surprise bills, just one simple monthly fee.",
      stat: "Zero Extras"
    }
  ];

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
      <div className="absolute top-20 right-20 w-72 h-72 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full blur-3xl opacity-30" />
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-gradient-to-tr from-secondary/10 to-primary/10 rounded-full blur-3xl opacity-20" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            More Than Just a Desk
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Every workspace comes with premium amenities and services 
            designed to help your business thrive.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <div
                key={index}
                className="group relative p-8 rounded-2xl bg-white/90 backdrop-blur-sm border border-gray-200/50 hover:border-primary/30 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Hover Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                <div className="relative z-10">
                  {/* Icon and Stat */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Icon className="h-7 w-7 text-primary" />
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-primary">{benefit.stat}</div>
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-primary transition-colors duration-300">
                    {benefit.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Results Summary */}
        <div className="mt-20 text-center">
          <div className="inline-block bg-white/90 backdrop-blur-md border border-gray-200/50 rounded-2xl p-8 shadow-lg">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Why Businesses Choose WorkCentral</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <div className="text-3xl font-bold text-primary">500+</div>
                <div className="text-sm text-gray-600">Happy Tenants</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-secondary">98%</div>
                <div className="text-sm text-gray-600">Renewal Rate</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-500">24/7</div>
                <div className="text-sm text-gray-600">Access Available</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-blue-500">3</div>
                <div className="text-sm text-gray-600">Prime Locations</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;