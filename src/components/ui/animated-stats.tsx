import React from 'react';
import { Building2, Clock, MapPin, Award } from 'lucide-react';

export const AnimatedStats: React.FC = () => {
  const stats = [
    {
      icon: Building2,
      number: "500+",
      label: "Active Clients",
      color: "text-primary"
    },
    {
      icon: Clock,
      number: "24hrs",
      label: "Setup Time",
      color: "text-secondary"
    },
    {
      icon: MapPin,
      number: "5+",
      label: "Prime Locations",
      color: "text-blue-500"
    },
    {
      icon: Award,
      number: "98%",
      label: "Satisfaction Rate",
      color: "text-green-500"
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={index}
            className="glass-card text-center p-4 animate-scale-in hover:shadow-lg transition-all duration-300"
            style={{ animationDelay: `${1000 + index * 150}ms` }}
          >
            <Icon className={`h-8 w-8 mx-auto mb-2 ${stat.color}`} />
            <div className="text-2xl font-bold mb-1">{stat.number}</div>
            <div className="text-sm text-muted-foreground">{stat.label}</div>
          </div>
        );
      })}
    </div>
  );
};