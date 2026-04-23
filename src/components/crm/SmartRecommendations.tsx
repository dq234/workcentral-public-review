import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, TrendingUp, Users, Calendar, Phone, Mail } from 'lucide-react';

interface SmartRecommendationsProps {
  dealData: any[];
  contactData: any[];
}

const SmartRecommendations: React.FC<SmartRecommendationsProps> = ({ dealData, contactData }) => {
  const recommendations = [
    {
      id: 1,
      type: 'deal_acceleration',
      priority: 'high',
      title: 'Accelerate High-Value Deals',
      description: 'Focus on 3 deals worth $45K+ that have been stalled for 2+ weeks',
      action: 'Schedule executive calls',
      impact: '+$45,000 potential revenue',
      icon: TrendingUp,
      color: 'text-green-600',
      deals: dealData.filter(d => d.deal_value > 15000 && d.stage === 'negotiation').slice(0, 3)
    },
    {
      id: 2,
      type: 'lead_nurturing',
      priority: 'medium',
      title: 'Nurture Warm Leads',
      description: '12 contacts with high engagement but no recent follow-up',
      action: 'Send personalized emails',
      impact: '65% conversion probability',
      icon: Users,
      color: 'text-blue-600',
      contacts: contactData.filter(c => c.lead_score >= 60 && c.lead_score < 80).slice(0, 12)
    },
    {
      id: 3,
      type: 'follow_up',
      priority: 'high',
      title: 'Overdue Follow-ups',
      description: '8 prospects need immediate follow-up within 24 hours',
      action: 'Schedule calls today',
      impact: 'Prevent deal decay',
      icon: Calendar,
      color: 'text-red-600',
      contacts: contactData.filter(c => c.next_contact && new Date(c.next_contact) < new Date()).slice(0, 8)
    },
    {
      id: 4,
      type: 'cross_sell',
      priority: 'medium',
      title: 'Cross-sell Opportunities',
      description: 'Existing clients showing signs of expansion readiness',
      action: 'Present add-on services',
      impact: '+30% account value',
      icon: Lightbulb,
      color: 'text-purple-600',
      deals: dealData.filter(d => d.won && d.client_name).slice(0, 5)
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="h-5 w-5 text-yellow-500" />
        <h3 className="text-lg font-semibold">AI-Powered Recommendations</h3>
      </div>

      {recommendations.map((rec) => (
        <Card key={rec.id} className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <rec.icon className={`h-5 w-5 ${rec.color}`} />
                <CardTitle className="text-base">{rec.title}</CardTitle>
              </div>
              <Badge className={getPriorityColor(rec.priority)}>
                {rec.priority} priority
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>
            
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="text-sm font-medium">{rec.action}</div>
                <div className="text-xs text-green-600 font-medium">{rec.impact}</div>
              </div>
              
              <div className="flex gap-2">
                {rec.type === 'follow_up' && (
                  <>
                    <Button size="sm" variant="outline" className="h-8">
                      <Phone className="h-3 w-3 mr-1" />
                      Call
                    </Button>
                    <Button size="sm" variant="outline" className="h-8">
                      <Mail className="h-3 w-3 mr-1" />
                      Email
                    </Button>
                  </>
                )}
                <Button size="sm" className="h-8">
                  Take Action
                </Button>
              </div>
            </div>

            {/* Show affected records */}
            {rec.deals && rec.deals.length > 0 && (
              <div className="mt-3 pt-3 border-t">
                <div className="text-xs text-muted-foreground mb-1">Affected Deals:</div>
                <div className="flex flex-wrap gap-1">
                  {rec.deals.slice(0, 3).map((deal, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {deal.deal_name} - ${deal.deal_value?.toLocaleString()}
                    </Badge>
                  ))}
                  {rec.deals.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{rec.deals.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {rec.contacts && rec.contacts.length > 0 && (
              <div className="mt-3 pt-3 border-t">
                <div className="text-xs text-muted-foreground mb-1">Affected Contacts:</div>
                <div className="flex flex-wrap gap-1">
                  {rec.contacts.slice(0, 4).map((contact, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {contact.first_name} {contact.last_name}
                    </Badge>
                  ))}
                  {rec.contacts.length > 4 && (
                    <Badge variant="secondary" className="text-xs">
                      +{rec.contacts.length - 4} more
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default SmartRecommendations;