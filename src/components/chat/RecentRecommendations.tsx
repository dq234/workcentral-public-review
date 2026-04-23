
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface ServiceRecommendation {
  id: string;
  service_type: string;
  recommendation_data: {
    score: number;
    details?: any;
    [key: string]: any;
  };
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
}

interface RecentRecommendationsProps {
  sessionId: string;
}

export const RecentRecommendations: React.FC<RecentRecommendationsProps> = ({ sessionId }) => {
  const [recentRecommendations, setRecentRecommendations] = useState<ServiceRecommendation[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchRecentRecommendations = async () => {
      if (!sessionId) return;
      
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('ai_service_recommendations')
          .select('*')
          .eq('session_id', sessionId)
          .neq('status', 'pending')
          .order('created_at', { ascending: false })
          .limit(10);

        if (error) {
          console.error('Error fetching recent recommendations:', error);
          return;
        }

        if (data) {
          const transformedData: ServiceRecommendation[] = data.map(item => ({
            id: item.id,
            service_type: item.service_type,
            recommendation_data: typeof item.recommendation_data === 'object' 
              ? item.recommendation_data as any
              : { score: 0, details: item.recommendation_data },
            status: item.status as 'pending' | 'accepted' | 'rejected',
            created_at: item.created_at
          }));
          setRecentRecommendations(transformedData);
        }
      } catch (error) {
        console.error('Error in fetchRecentRecommendations:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecentRecommendations();
  }, [sessionId]);

  if (recentRecommendations.length === 0) {
    return null;
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="w-80 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-600" />
            Recent Activity
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-8 w-8 p-0"
          >
            {isExpanded ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="pt-0 max-h-60 overflow-auto">
          <div className="space-y-2">
            {recentRecommendations.map((recommendation) => (
              <div key={recommendation.id} className="bg-white/60 rounded p-2 text-xs">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium capitalize">
                    {recommendation.service_type.replace('_', ' ')}
                  </span>
                  <Badge 
                    variant="secondary" 
                    className={`text-xs ${getStatusColor(recommendation.status)}`}
                  >
                    {recommendation.status}
                  </Badge>
                </div>
                <p className="text-gray-600 mb-1">
                  Score: {Math.round((recommendation.recommendation_data?.score || 0) * 100)}%
                </p>
                <p className="text-gray-500">
                  {formatTime(recommendation.created_at)}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
};

export default RecentRecommendations;
