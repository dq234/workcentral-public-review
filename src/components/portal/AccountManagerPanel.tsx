import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UserCheck, Mail, Phone, Video, MessageSquare, Calendar } from 'lucide-react';

export const AccountManagerPanel: React.FC = () => {
  // Mock account manager data
  const accountManager = {
    name: 'Sarah Adebayo',
    title: 'Senior Account Manager',
    email: 'sarah.adebayo@workcentral.ng',
    phone: '+234 123 456 7890',
    photo: 'https://images.unsplash.com/photo-1494790108755-2616b9e64c00?w=150&h=150&fit=crop&crop=face',
    availability: 'Online',
    timezone: 'WAT (UTC+1)',
    specialties: ['Business Setup', 'Office Solutions', 'Training Programs'],
    nextAvailableSlot: 'Today, 3:00 PM'
  };

  const contactMethods = [
    {
      type: 'Email',
      icon: Mail,
      value: accountManager.email,
      action: () => window.open(`mailto:${accountManager.email}`)
    },
    {
      type: 'Phone',
      icon: Phone,
      value: accountManager.phone,
      action: () => window.open(`tel:${accountManager.phone}`)
    },
    {
      type: 'Video Call',
      icon: Video,
      value: 'Schedule meeting',
      action: () => {}
    },
    {
      type: 'Chat',
      icon: MessageSquare,
      value: 'Start conversation',
      action: () => {}
    }
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <UserCheck className="h-5 w-5 text-primary" />
          Your Account Manager
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Manager Profile */}
        <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <img
            src={accountManager.photo}
            alt={accountManager.name}
            className="w-12 h-12 rounded-full object-cover"
          />
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-semibold text-foreground">{accountManager.name}</h3>
              <Badge variant={accountManager.availability === 'Online' ? 'default' : 'secondary'}>
                {accountManager.availability}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-2">{accountManager.title}</p>
            <div className="flex flex-wrap gap-1">
              {accountManager.specialties.map((specialty, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {specialty}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Contact */}
        <div className="space-y-2">
          <h4 className="font-medium text-sm">Quick Contact</h4>
          <div className="grid grid-cols-2 gap-2">
            {contactMethods.map((method, index) => (
              <button
                key={index}
                onClick={method.action}
                className="p-3 text-left rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-2 mb-1">
                  <method.icon className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">{method.type}</span>
                </div>
                <p className="text-xs text-muted-foreground truncate">
                  {method.value}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Schedule Meeting */}
        <div className="p-3 rounded-lg bg-muted/30">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-sm font-medium">Schedule a Meeting</p>
              <p className="text-xs text-muted-foreground">
                Next available: {accountManager.nextAvailableSlot}
              </p>
            </div>
            <Calendar className="h-5 w-5 text-primary" />
          </div>
          <Button size="sm" className="w-full">
            Book Meeting
          </Button>
        </div>

        {/* Timezone Info */}
        <div className="text-center pt-2 border-t">
          <p className="text-xs text-muted-foreground">
            Manager timezone: {accountManager.timezone}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};