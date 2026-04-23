
import React from 'react';
import { Building, Mail, Phone, TrendingUp, Globe, Users } from "lucide-react";

const features = [
  {
    icon: Building,
    title: "Prestigious Business Presence",
    description: "Get a professional business address in prime commercial districts. Project legitimacy and corporate stature without the cost of a physical office — accelerating trust with clients, suppliers, banks, and regulators."
  },
  {
    icon: Mail,
    title: "Comprehensive Support Services",
    description: "Beyond a mailing address, benefit from mail handling, reception support, phone answering, and administrative assistance — reducing operational overhead so you can focus on revenue-generating activities."
  },
  {
    icon: TrendingUp,
    title: "Flexible & Scalable Solutions",
    description: "Start with essential services today and upgrade to coworking desks, meeting rooms, or private offices as your team grows. A capital-efficient alternative to traditional lease commitments."
  },
  {
    icon: Globe,
    title: "Full Business Ecosystem",
    description: "Integrate seamlessly with our broader suite — workspace solutions, digital tools, training, and business consulting. Workcentral is a one-stop business hub, not just an address provider."
  },
  {
    icon: Phone,
    title: "Local Expertise, Global Standards",
    description: "Deep understanding of the Nigerian and African business landscape combined with service quality that meets international expectations. Tailored for markets where professional image matters."
  },
  {
    icon: Users,
    title: "Community & Networking",
    description: "Join a thriving entrepreneurial community with access to networking events, business support, and opportunities to collaborate with like-minded professionals across industries."
  }
];

const FeaturesSection = () => {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-wider mb-3">
            Why Workcentral
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Why Workcentral's Virtual Office is #1 in Nigeria
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            We combine professional credibility, operational flexibility, and strategic business support 
            in a single integrated solution. Workcentral is your partner in driving business legitimacy and growth.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <div 
                key={index} 
                className="p-6 rounded-xl border bg-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <IconComponent className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
