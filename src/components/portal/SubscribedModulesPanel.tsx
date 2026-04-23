import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, DollarSign, GraduationCap, BarChart, Settings, ExternalLink } from 'lucide-react';

export const SubscribedModulesPanel: React.FC = () => {
  // Mock data - replace with real subscription data
  const subscribedModules = [
    {
      name: 'CRM System',
      icon: Users,
      description: 'Manage customers and leads',
      status: 'active',
      usage: '85%',
      link: '/app/crm'
    },
    {
      name: 'Financial Management',
      icon: DollarSign,
      description: 'Track finances and invoicing',
      status: 'active',
      usage: '67%',
      link: '/app/finance'
    },
    {
      name: 'Training Programs',
      icon: GraduationCap,
      description: 'Access learning modules',
      status: 'active',
      usage: '42%',
      link: '/app/training'
    },
    {
      name: 'Analytics & Reports',
      icon: BarChart,
      description: 'Business insights dashboard',
      status: 'trial',
      usage: '23%',
      link: '/app/analytics'
    }
  ];

  const getStatusBadge = (status: string) => {
    if (status === 'active') return <Badge variant="default">Active</Badge>;
    if (status === 'trial') return <Badge variant="secondary">Trial</Badge>;
    return <Badge variant="outline">Inactive</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          Your Subscribed Modules
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subscribedModules.map((module, index) => (
            <div
              key={index}
              className="p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <module.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{module.name}</h3>
                    <p className="text-sm text-muted-foreground">{module.description}</p>
                  </div>
                </div>
                {getStatusBadge(module.status)}
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <span className="text-muted-foreground">Usage: </span>
                  <span className="font-medium">{module.usage}</span>
                </div>
                <Button size="sm" variant="outline" asChild>
                  <a href={module.link}>
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Access
                  </a>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};