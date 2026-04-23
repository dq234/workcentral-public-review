import React from 'react';
import { Star, Shield, Users, CheckCircle } from 'lucide-react';

export const TrustIndicators: React.FC = () => {
  const indicators = [
    {
      icon: Star,
      title: "4.8/5 Rating",
      subtitle: "Google Reviews",
      color: "text-yellow-500"
    },
    {
      icon: Shield,
      title: "Fully Licensed",
      subtitle: "Registered Business",
      color: "text-green-500"
    },
    {
      icon: Users,
      title: "500+",
      subtitle: "Businesses Served",
      color: "text-blue-500"
    },
    {
      icon: CheckCircle,
      title: "24hr Setup",
      subtitle: "Guaranteed",
      color: "text-primary"
    }
  ];

  return (
    <div className="flex flex-wrap justify-center gap-4 mt-8">
      {indicators.map((indicator, index) => {
        const Icon = indicator.icon;
        return (
          <div
            key={index}
            className="glass-card px-4 py-3 animate-fade-in hover:scale-105 transition-all duration-300"
            style={{ animationDelay: `${800 + index * 200}ms` }}
          >
            <div className="flex items-center gap-3">
              <Icon className={`h-5 w-5 ${indicator.color}`} />
              <div>
                <div className="font-semibold text-sm">{indicator.title}</div>
                <div className="text-xs text-muted-foreground">{indicator.subtitle}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};