import React from 'react';
import { Building2, Users, Clock, TrendingUp, MapPin } from 'lucide-react';
import visualProofBg from '@/assets/visual-proof-section-bg.jpg';

const VisualProofSection = () => {
  const stats = [
    {
      icon: Building2,
      number: "10,000+",
      label: "Businesses Registered",
      description: "Companies trust WorkCentral"
    },
    {
      icon: Users,
      number: "50+",
      label: "Meeting Rooms",
      description: "Across Lagos & Abuja"
    },
    {
      icon: Clock,
      number: "24hrs",
      label: "Registration Time",
      description: "Fast company setup"
    },
    {
      icon: TrendingUp,
      number: "99.9%",
      label: "Success Rate",
      description: "Reliable business solutions"
    }
  ];

  const locations = [
    "Lagos", "Abuja", "Port Harcourt"
  ];

  return (
    <section className="relative py-16 sm:py-20 md:py-24 overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${visualProofBg})`,
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/80 to-primary/70"></div>
      </div>

      {/* Content */}
      <div className="relative container mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            Trusted by Nigerian Businesses
            <span className="block text-primary-foreground/90 text-xl sm:text-2xl font-normal mt-2">
              Across Major Cities
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-primary-foreground/80 max-w-3xl mx-auto">
            From startups to enterprises, WorkCentral powers business success across Nigeria
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-12">
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <div 
                key={index}
                className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center border border-white/20 hover:bg-white/15 transition-all duration-300"
              >
                <div className="flex justify-center mb-4">
                  <IconComponent className="h-8 w-8 text-primary-foreground" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-white mb-2">
                  {stat.number}
                </div>
                <div className="text-sm sm:text-base font-semibold text-primary-foreground/90 mb-1">
                  {stat.label}
                </div>
                <div className="text-xs sm:text-sm text-primary-foreground/70">
                  {stat.description}
                </div>
              </div>
            );
          })}
        </div>

        {/* Locations */}
        <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2 text-primary-foreground/90">
            <MapPin className="h-4 w-4" />
            <span className="text-sm font-medium">Serving:</span>
          </div>
          {locations.map((location, index) => (
            <div 
              key={location}
              className="bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-sm font-medium text-white border border-white/20"
            >
              {location}
              {index < locations.length - 1 && (
                <span className="ml-2 text-primary-foreground/60">•</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default VisualProofSection;