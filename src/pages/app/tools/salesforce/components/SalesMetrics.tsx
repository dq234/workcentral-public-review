
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { DollarSign, TrendingUp, Users, Target } from 'lucide-react';

const SalesMetrics: React.FC = () => {
  const stats = [
    {
      title: "Monthly Revenue",
      value: "$42,567",
      change: "+12.5%",
      icon: <DollarSign className="h-4 w-4" />,
      positive: true
    },
    {
      title: "New Customers",
      value: "64",
      change: "+7.2%",
      icon: <Users className="h-4 w-4" />,
      positive: true
    },
    {
      title: "Pipeline Value",
      value: "$156K",
      change: "+3.4%",
      icon: <Target className="h-4 w-4" />,
      positive: true
    },
    {
      title: "Conversion Rate",
      value: "24.8%",
      change: "+1.5%",
      icon: <TrendingUp className="h-4 w-4" />,
      positive: true
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, index) => (
        <Card key={index}>
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground">{stat.title}</p>
              <div className="flex items-center space-x-2">
                <h3 className="text-2xl font-bold">{stat.value}</h3>
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  stat.positive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {stat.change}
                </span>
              </div>
            </div>
            <div className="p-2 bg-primary/10 rounded-full">
              {stat.icon}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default SalesMetrics;
