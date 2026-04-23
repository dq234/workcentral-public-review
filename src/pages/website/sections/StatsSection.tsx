
import React from 'react';

const stats = [
  {
    number: "2,500+",
    label: "Businesses Hosted",
    description: "Companies using our workspace solutions"
  },
  {
    number: "25+",
    label: "Meeting Rooms",
    description: "Professional spaces across Lagos & Abuja"
  },
  {
    number: "98%",
    label: "Client Satisfaction",
    description: "From our workspace and service delivery"
  },
  {
    number: "5+",
    label: "Premium Locations",
    description: "Prime business districts in Nigeria"
  }
];

const StatsSection: React.FC = () => {
  return (
    <section className="py-16 bg-primary/5">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Trusted by Nigerian Businesses</h2>
          <p className="text-xl text-muted-foreground">
            Join thousands of businesses that call WorkCentral home
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">{stat.number}</div>
              <div className="text-lg font-semibold mb-1">{stat.label}</div>
              <div className="text-sm text-muted-foreground">{stat.description}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
