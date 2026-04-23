import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, Zap, RefreshCw } from "lucide-react";
import { salesAnalyticsService } from '@/services/salesAnalyticsService';
import { zohoIntegrationService } from '@/services/zohoIntegrationService';
import { SalesInsights } from '@/types/sales';
import { Button } from '@/components/ui/button';

interface HybridChatManagerProps {
  sessionId: string | null;
  onEscalate?: () => void;
  className?: string;
}

export const HybridChatManager: React.FC<HybridChatManagerProps> = ({
  sessionId,
  onEscalate,
  className = ''
}) => {
  const [insights, setInsights] = useState<SalesInsights>({
    leadQuality: 'low',
    duration: 0,
    userMessageCount: 0,
    interestedServices: [],
    conversionProbability: 0.1
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (sessionId) {
      updateInsights();
    }
  }, [sessionId]);

  const updateInsights = async () => {
    if (!sessionId) return;
    
    try {
      setIsLoading(true);
      const realTimeInsights = await salesAnalyticsService.getRealTimeInsights(sessionId);
      setInsights(realTimeInsights);
    } catch (error) {
      console.error('Error updating insights:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEscalation = async () => {
    if (!sessionId) return;
    
    try {
      const success = await zohoIntegrationService.escalateToHuman(sessionId, {
        reason: 'AI recommended human intervention based on conversation complexity',
        context: insights,
        leadQuality: insights.leadQuality
      });
      
      if (success && onEscalate) {
        onEscalate();
      }
    } catch (error) {
      console.error('Error handling escalation:', error);
    }
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'high': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getConversionColor = (probability: number) => {
    if (probability > 0.6) return 'text-green-600';
    if (probability > 0.3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const shouldShowEscalation = () => {
    return insights.leadQuality === 'high' || 
           insights.duration > 15 || 
           insights.userMessageCount > 8;
  };

  const shouldShowRecommendations = () => {
    return insights.leadQuality !== 'low' && insights.interestedServices.length > 0;
  };

  const shouldShowUrgentAction = () => {
    return insights.leadQuality === 'high' && insights.conversionProbability > 0.7;
  };

  if (isLoading) {
    return (
      <Card className={`max-w-sm ${className}`}>
        <CardContent className="p-4">
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`max-w-sm ${className}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <TrendingUp className="h-4 w-4" />
          Sales Intelligence
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3 pt-0">
        {/* Lead Quality */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Lead Quality</span>
          <Badge className={`text-xs ${getQualityColor(insights.leadQuality)}`}>
            {insights.leadQuality.toUpperCase()}
          </Badge>
        </div>

        {/* Session Stats */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-muted-foreground">Duration</span>
            <div className="font-medium">{insights.duration}m</div>
          </div>
          <div>
            <span className="text-muted-foreground">Messages</span>
            <div className="font-medium">{insights.userMessageCount}</div>
          </div>
        </div>

        {/* Interested Services */}
        {insights.interestedServices.length > 0 && (
          <div>
            <span className="text-xs text-muted-foreground">Interested In</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {insights.interestedServices.map((service, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {service.replace('_', ' ')}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Conversion Probability */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Conversion</span>
          <span className={`text-xs font-medium ${getConversionColor(insights.conversionProbability)}`}>
            {Math.round(insights.conversionProbability * 100)}%
          </span>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-2">
          {shouldShowUrgentAction() && (
            <Button size="sm" className="w-full text-xs bg-green-600 hover:bg-green-700">
              <Zap className="h-3 w-3 mr-1" />
              Hot Lead - Take Action
            </Button>
          )}
          
          {shouldShowEscalation() && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleEscalation}
              className="w-full text-xs"
            >
              <Users className="h-3 w-3 mr-1" />
              Escalate to Human
            </Button>
          )}
          
          {shouldShowRecommendations() && (
            <Button
              size="sm"
              variant="outline"
              onClick={updateInsights}
              className="w-full text-xs"
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              Update Insights
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default HybridChatManager;
