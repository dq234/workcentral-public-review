
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Users, DollarSign, Building, Mail } from 'lucide-react';

const DashboardStats: React.FC = () => {
  const stats = [
    {
      title: "Total Contacts",
      value: "3,248",
      change: "+12.5%",
      icon: <Users className="h-4 w-4" />,
      positive: true
    },
    {
      title: "Open Deals",
      value: "24",
      change: "+3.2%",
      icon: <DollarSign className="h-4 w-4" />,
      positive: true
    },
    {
      title: "Companies",
      value: "182",
      change: "+5.4%",
      icon: <Building className="h-4 w-4" />,
      positive: true
    },
    {
      title: "Email Campaigns",
      value: "9",
      change: "-2.1%",
      icon: <Mail className="h-4 w-4" />,
      positive: false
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

export default DashboardStats;
