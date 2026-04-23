import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Calendar, HeadphonesIcon, TrendingUp } from 'lucide-react';

export const QuickStatsPanel: React.FC = () => {
  // Mock data - replace with real data from API
  const stats = [
    {
      label: 'Outstanding Invoices',
      value: '$2,450',
      icon: FileText,
      badge: { text: '2 pending', variant: 'destructive' as const }
    },
    {
      label: 'Upcoming Bookings',
      value: '5',
      icon: Calendar,
      badge: { text: 'This week', variant: 'default' as const }
    },
    {
      label: 'Support Tickets',
      value: '1',
      icon: HeadphonesIcon,
      badge: { text: 'Active', variant: 'secondary' as const }
    }
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Quick Stats
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {stats.map((stat, index) => (
          <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-full">
                <stat.icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">{stat.label}</p>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              </div>
            </div>
            <Badge variant={stat.badge.variant}>
              {stat.badge.text}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};