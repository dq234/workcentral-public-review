
import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Check, RefreshCcw, X } from "lucide-react";
import { ServiceRecommendationCard } from './ServiceRecommendationCard';
import { ServiceRecommendation } from '@/types/sales';

export interface ServiceRecommendationsProps {
  recommendations: ServiceRecommendation[];
  isLoading: boolean;
  onAccept: (recommendationId: string) => Promise<boolean>;
  onReject: (recommendationId: string) => Promise<boolean>;
  onRefresh: () => Promise<void>;
}

export const ServiceRecommendations: React.FC<ServiceRecommendationsProps> = ({
  recommendations,
  isLoading,
  onAccept,
  onReject,
  onRefresh
}) => {
  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  return (
    <Card className="max-w-md">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Service Recommendations</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 pt-0 pb-2">
        {recommendations.slice(0, 3).map((recommendation) => (
          <ServiceRecommendationCard
            key={recommendation.id}
            recommendation={recommendation}
            onAccept={() => onAccept(recommendation.id)}
            onReject={() => onReject(recommendation.id)}
          />
        ))}
        {recommendations.length > 3 && (
          <p className="text-xs text-muted-foreground">
            +{recommendations.length - 3} more recommendations
          </p>
        )}
      </CardContent>
      <CardFooter className="pt-1">
        <Button 
          variant="outline" 
          size="sm" 
          className="w-full text-xs"
          onClick={onRefresh}
          disabled={isLoading}
        >
          <RefreshCcw className="mr-1 h-3 w-3" />
          Refresh
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ServiceRecommendations;
