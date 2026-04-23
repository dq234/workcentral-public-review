import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Brain, TrendingUp, MessageSquare, Users, Star, AlertTriangle, Inbox } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useCRMActivities } from '@/hooks/crm/useCRMActivities';

interface ContactIntelligencePanelProps {
  contactId: string;
}

const ContactIntelligencePanel: React.FC<ContactIntelligencePanelProps> = ({ contactId }) => {
  // Fetch real activities for this contact
  const { activities, isLoading: activitiesLoading } = useCRMActivities();
  const contactActivities = activities.filter(a => a.client_id === contactId);

  // Derive intelligence from real data
  const totalActivities = contactActivities.length;
  const completedActivities = contactActivities.filter(a => a.completed_at).length;
  const engagementScore = totalActivities > 0 ? Math.round((completedActivities / totalActivities) * 100) : 0;
  
  const activityTypes = contactActivities.map(a => a.activity_type);
  const preferredChannel = activityTypes.length > 0
    ? activityTypes.sort((a, b) => activityTypes.filter(t => t === b).length - activityTypes.filter(t => t === a).length)[0]
    : 'N/A';

  const recentActivities = contactActivities
    .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
    .slice(0, 5);

  const insights: string[] = [];
  if (totalActivities === 0) insights.push('No recorded interactions yet');
  if (totalActivities > 10) insights.push('High engagement — frequent interactions');
  if (engagementScore > 80) insights.push('Excellent completion rate on activities');
  if (preferredChannel !== 'N/A') insights.push(`Most common interaction: ${preferredChannel}`);

  if (activitiesLoading) {
    return <div className="flex items-center justify-center h-48"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Contact Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Engagement</p>
                    <p className="text-2xl font-bold">{engagementScore}%</p>
                  </div>
                  <Star className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Activities</p>
                    <p className="text-2xl font-bold">{totalActivities}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Primary Channel</p>
                    <p className="text-sm capitalize">{preferredChannel}</p>
                  </div>
                  <MessageSquare className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle className="text-lg">Key Insights</CardTitle></CardHeader>
            <CardContent>
              {insights.length === 0 ? (
                <p className="text-sm text-muted-foreground">No insights available yet</p>
              ) : (
                <div className="space-y-2">
                  {insights.map((insight, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                      <p className="text-sm">{insight}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {recentActivities.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-lg">Recent Activity</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recentActivities.map(a => (
                    <div key={a.id} className="flex items-center justify-between text-sm p-2 rounded bg-accent/30">
                      <span>{a.title}</span>
                      <Badge variant="outline" className="text-xs capitalize">{a.activity_type}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ContactIntelligencePanel;
