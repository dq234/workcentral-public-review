import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HeadphonesIcon, Plus, MessageSquare, Phone, Mail } from 'lucide-react';
import { useComprehensiveSupport } from '@/hooks/support/useComprehensiveSupport';

export const SupportCenterPanel: React.FC = () => {
  const { getActiveTickets } = useComprehensiveSupport();
  const activeTickets = getActiveTickets();

  const supportOptions = [
    {
      type: 'Live Chat',
      icon: MessageSquare,
      description: 'Chat with our team',
      available: true
    },
    {
      type: 'Phone Support',
      icon: Phone,
      description: '+234 123 456 7890',
      available: true
    },
    {
      type: 'Email Support',
      icon: Mail,
      description: 'support@workcentral.ng',
      available: true
    }
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <HeadphonesIcon className="h-5 w-5 text-primary" />
          Support Center
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Actions */}
        <div className="space-y-2">
          <Button className="w-full" size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Create New Ticket
          </Button>
          <Button variant="outline" className="w-full" size="sm">
            View All Tickets
          </Button>
        </div>

        {/* Active Tickets */}
        {activeTickets.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium text-sm">Active Tickets</h4>
            {activeTickets.map((ticket, index) => (
              <div key={index} className="p-3 rounded-lg border bg-card">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-sm">{ticket.title}</p>
                    <p className="text-xs text-muted-foreground">#{ticket.id.slice(0, 8)}</p>
                  </div>
                  <Badge 
                    variant={ticket.status === 'in_progress' ? 'default' : 'secondary'}
                  >
                    {ticket.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <Badge variant="outline">{ticket.priority}</Badge>
                  <span className="text-muted-foreground">
                    {new Date(ticket.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Support Options */}
        <div className="space-y-2">
          <h4 className="font-medium text-sm">Contact Support</h4>
          {supportOptions.map((option, index) => (
            <button
              key={index}
              className="w-full p-3 text-left rounded-lg border bg-card hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-primary/10 rounded-full">
                  <option.icon className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">{option.type}</p>
                  <p className="text-xs text-muted-foreground">{option.description}</p>
                </div>
                {option.available && (
                  <Badge variant="secondary" className="ml-auto">
                    Online
                  </Badge>
                )}
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};