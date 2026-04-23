
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Users, UserCheck, Clock, Calendar } from 'lucide-react';

const HRStats: React.FC = () => {
  const stats = [
    {
      title: "Total Employees",
      value: "124",
      change: "+5.2%",
      icon: <Users className="h-4 w-4" />,
      positive: true
    },
    {
      title: "Active Today",
      value: "98",
      change: "+2.1%",
      icon: <UserCheck className="h-4 w-4" />,
      positive: true
    },
    {
      title: "Pending Leave",
      value: "12",
      change: "+3.4%",
      icon: <Calendar className="h-4 w-4" />,
      positive: false
    },
    {
      title: "Overtime Hours",
      value: "156",
      change: "-1.5%",
      icon: <Clock className="h-4 w-4" />,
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

export default HRStats;
