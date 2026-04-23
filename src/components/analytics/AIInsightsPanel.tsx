
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, TrendingDown, AlertCircle, Target, Lightbulb, Users, DollarSign } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface AIInsight {
  id: string;
  type: 'trend' | 'opportunity' | 'warning' | 'recommendation';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  actionable: boolean;
  data?: any;
}

export const AIInsightsPanel: React.FC = () => {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    generateAIInsights();
  }, []);

  const generateAIInsights = async () => {
    setIsLoading(true);
    
    try {
      // Fetch real analytics data
      const { data: analyticsData } = await supabase
        .from('analytics_events')
        .select('*')
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      // Fetch real-time activities
      const { data: activitiesData } = await supabase
        .from('real_time_activities')
        .select('*')
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

      // Fetch AI insights from database
      const { data: existingInsights } = await supabase
        .from('ai_insights')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      // Generate new insights based on data patterns
      const generatedInsights = await analyzeDataPatterns(analyticsData || [], activitiesData || []);
      
      // Combine with existing insights from database
      const allInsights = [
        ...generatedInsights,
        ...(existingInsights || []).map(insight => ({
          id: insight.id,
          type: insight.insight_type as any,
          title: insight.title,
          description: insight.description,
          impact: (insight.priority === 'high' ? 'high' : insight.priority === 'medium' ? 'medium' : 'low') as 'high' | 'medium' | 'low',
          confidence: insight.confidence_score,
          actionable: insight.action_items && Array.isArray(insight.action_items) && insight.action_items.length > 0,
          data: insight.metadata
        }))
      ];

      setInsights(allInsights.slice(0, 6)); // Limit to 6 insights
    } catch (error) {
      console.error('Error generating insights:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeDataPatterns = async (analyticsData: any[], activitiesData: any[]): Promise<AIInsight[]> => {
    const insights: AIInsight[] = [];

    // Analyze user behavior patterns from analytics events
    const chatEvents = analyticsData.filter(event => event.event_type?.startsWith('chat_'));
    const serviceViews = analyticsData.filter(event => event.event_type === 'service_viewed');
    const pageViews = analyticsData.filter(event => event.event_type === 'page_view');
    const userInteractions = analyticsData.filter(event => event.event_type === 'user_interaction');
    
    // Analyze real-time activities
    const recentActivities = activitiesData.slice(0, 50);
    
    // Chat engagement insight
    if (chatEvents.length > 0) {
      const avgChatLength = chatEvents.reduce((acc, event) => 
        acc + (event.event_data?.messageCount || 1), 0) / chatEvents.length;
      
      if (avgChatLength > 5) {
        insights.push({
          id: '1',
          type: 'opportunity',
          title: 'High Chat Engagement',
          description: `Users are having ${avgChatLength.toFixed(1)} messages per session on average. Consider adding more interactive features.`,
          impact: 'medium',
          confidence: 85,
          actionable: true,
          data: { avgChatLength }
        });
      }
    }

    // Service interest patterns
    const serviceInterests = serviceViews.reduce((acc: any, event) => {
      const service = event.event_data?.serviceType || 'unknown';
      acc[service] = (acc[service] || 0) + 1;
      return acc;
    }, {});

    const topService = Object.entries(serviceInterests)
      .sort(([,a], [,b]) => (b as number) - (a as number))[0];

    if (topService) {
      insights.push({
        id: '2',
        type: 'trend',
        title: `${topService[0]} is Trending`,
        description: `${topService[1]} users viewed ${topService[0]} services this month. Consider highlighting this service.`,
        impact: 'high',
        confidence: 90,
        actionable: true,
        data: { service: topService[0], views: topService[1] }
      });
    }

    // Real-time activity analysis
    if (recentActivities.length > 0) {
      const activityTypes = recentActivities.reduce((acc: any, activity) => {
        acc[activity.activity_type] = (acc[activity.activity_type] || 0) + 1;
        return acc;
      }, {});

      const topActivity = Object.entries(activityTypes)
        .sort(([,a], [,b]) => (b as number) - (a as number))[0];

      if (topActivity && (topActivity[1] as number) > 5) {
        insights.push({
          id: 'activity-1',
          type: 'trend',
          title: `High ${topActivity[0].replace('_', ' ')} Activity`,
          description: `${topActivity[1]} ${topActivity[0].replace('_', ' ')} events detected recently. This indicates active user engagement.`,
          impact: 'medium',
          confidence: 85,
          actionable: true,
          data: { activityType: topActivity[0], count: topActivity[1] }
        });
      }
    }

    // Page view insights
    if (pageViews.length > 0) {
      const uniqueUsers = new Set(pageViews.map(e => e.session_id)).size;
      const avgPagesPerUser = pageViews.length / uniqueUsers;
      
      if (avgPagesPerUser > 3) {
        insights.push({
          id: 'page-engagement',
          type: 'opportunity',
          title: 'Strong Page Engagement',
          description: `Users are viewing ${avgPagesPerUser.toFixed(1)} pages on average. Consider adding more interactive content.`,
          impact: 'medium',
          confidence: 80,
          actionable: true,
          data: { avgPagesPerUser, totalViews: pageViews.length, uniqueUsers }
        });
      }
    }

    // Conversion optimization
    const conversionEvents = analyticsData.filter(event => 
      event.event_type === 'service_inquiry' || event.event_type === 'booking_started'
    );

    const conversionRate = conversionEvents.length / (serviceViews.length || 1);
    
    if (conversionRate < 0.1) {
      insights.push({
        id: '3',
        type: 'warning',
        title: 'Low Conversion Rate',
        description: `Only ${(conversionRate * 100).toFixed(1)}% of service views lead to inquiries. Consider improving CTAs or pricing transparency.`,
        impact: 'high',
        confidence: 75,
        actionable: true,
        data: { conversionRate }
      });
    }

    // Geographic analysis (if location data available)
    const locationData = analyticsData.filter(event => event.event_data?.location);
    if (locationData.length > 0) {
      const locations = locationData.reduce((acc: any, event) => {
        const country = event.event_data?.location?.country || 'Unknown';
        acc[country] = (acc[country] || 0) + 1;
        return acc;
      }, {});

      const topLocation = Object.entries(locations)
        .sort(([,a], [,b]) => (b as number) - (a as number))[0];

      if (topLocation) {
        insights.push({
          id: 'geo-1',
          type: 'trend',
          title: `High Activity from ${topLocation[0]}`,
          description: `${topLocation[1]} events from ${topLocation[0]}. Consider localized content or services.`,
          impact: 'medium',
          confidence: 75,
          actionable: true,
          data: { location: topLocation[0], events: topLocation[1] }
        });
      }
    }

    // Performance insights based on activity patterns
    if (userInteractions.length > 0) {
      const interactionRate = userInteractions.length / pageViews.length;
      
      if (interactionRate > 0.5) {
        insights.push({
          id: 'performance-1',
          type: 'opportunity',
          title: 'High User Interaction Rate',
          description: `${(interactionRate * 100).toFixed(1)}% interaction rate indicates excellent UX. Consider expanding interactive features.`,
          impact: 'high',
          confidence: 90,
          actionable: true,
          data: { interactionRate }
        });
      } else if (interactionRate < 0.2) {
        insights.push({
          id: 'performance-2',
          type: 'warning',
          title: 'Low User Interaction Rate',
          description: `Only ${(interactionRate * 100).toFixed(1)}% interaction rate. Users may struggle with navigation or engagement.`,
          impact: 'high',
          confidence: 85,
          actionable: true,
          data: { interactionRate }
        });
      }
    }

    return insights;
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'trend':
        return <TrendingUp className="h-5 w-5 text-green-600" />;
      case 'opportunity':
        return <Target className="h-5 w-5 text-blue-600" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-orange-600" />;
      case 'recommendation':
        return <Lightbulb className="h-5 w-5 text-purple-600" />;
      default:
        return <TrendingUp className="h-5 w-5 text-gray-600" />;
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>AI Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-full"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">AI-Powered Insights</h2>
        <Button onClick={generateAIInsights} variant="outline">
          Refresh Insights
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {insights.map((insight) => (
          <Card key={insight.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getInsightIcon(insight.type)}
                  <CardTitle className="text-lg">{insight.title}</CardTitle>
                </div>
                <Badge className={getImpactColor(insight.impact)}>
                  {insight.impact}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">{insight.description}</p>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Confidence</span>
                  <span>{insight.confidence}%</span>
                </div>
                <Progress value={insight.confidence} className="h-2" />
              </div>

              {insight.actionable && (
                <Button size="sm" className="w-full" variant="outline">
                  Take Action
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {insights.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">
              Not enough data to generate insights yet. 
              <br />
              Check back after more user interactions.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AIInsightsPanel;
