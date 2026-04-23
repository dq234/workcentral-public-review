
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, TrendingUp, Package } from 'lucide-react';
import { AIRecommendationEngine, AIRecommendation } from '@/services/ai/AIRecommendationEngine';

interface SmartRecommendationsProps {
  userId: string;
  preferences?: any;
  onRecommendationSelect: (recommendation: AIRecommendation) => void;
}

export const SmartRecommendations: React.FC<SmartRecommendationsProps> = ({
  userId,
  preferences,
  onRecommendationSelect
}) => {
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadRecommendations = async () => {
      setLoading(true);
      try {
        const suggestions = await AIRecommendationEngine.getPersonalizedSuggestions(
          userId,
          { preferences }
        );
        setRecommendations(suggestions);
      } catch (error) {
        console.error('Error loading recommendations:', error);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      loadRecommendations();
    }
  }, [userId, preferences]);

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'bundle': return <Package className="w-4 h-4" />;
      case 'alternative': return <TrendingUp className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  if (loading || recommendations.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          AI Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {recommendations.map((recommendation) => (
          <div
            key={recommendation.id}
            className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  {getRecommendationIcon(recommendation.type)}
                  <h4 className="font-medium">{recommendation.title}</h4>
                  <Badge variant="secondary">
                    {Math.round(recommendation.confidence * 100)}% match
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {recommendation.description}
                </p>
                <p className="text-xs text-muted-foreground italic">
                  {recommendation.reason}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onRecommendationSelect(recommendation)}
              >
                Apply
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
