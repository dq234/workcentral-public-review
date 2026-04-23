
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Package, Calendar } from 'lucide-react';
import { SmartBookingService, BookingSuggestion } from '@/services/workspace/booking/smartBookingService';
import { ServiceType } from '@/types/booking';

interface SmartSuggestionsProps {
  serviceId: string;
  serviceType: ServiceType;
  preferredDate?: string;
  preferredTime?: string;
  onSuggestionSelect: (suggestion: BookingSuggestion) => void;
}

export const SmartSuggestions: React.FC<SmartSuggestionsProps> = ({
  serviceId,
  serviceType,
  preferredDate,
  preferredTime,
  onSuggestionSelect
}) => {
  const [suggestions, setSuggestions] = useState<BookingSuggestion[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadSuggestions = async () => {
      setLoading(true);
      try {
        const suggestions: BookingSuggestion[] = [];

        // Get similar time suggestions if preferred time is unavailable
        if (preferredDate && preferredTime) {
          const timeSlots = await SmartBookingService.getSimilarTimeSlots(
            serviceId, 
            serviceType, 
            preferredDate, 
            preferredTime
          );
          suggestions.push(...timeSlots);
        }

        // Get bundle recommendations
        const bundles = await SmartBookingService.getBundleRecommendations(serviceType, serviceId);
        suggestions.push(...bundles);

        setSuggestions(suggestions);
      } catch (error) {
        console.error('Error loading suggestions:', error);
      } finally {
        setLoading(false);
      }
    };

    if (serviceId && serviceType) {
      loadSuggestions();
    }
  }, [serviceId, serviceType, preferredDate, preferredTime]);

  if (loading || suggestions.length === 0) {
    return null;
  }

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'similar_time': return <Clock className="w-4 h-4" />;
      case 'bundle': return <Package className="w-4 h-4" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Smart Suggestions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {suggestions.map((suggestion, index) => (
          <div
            key={index}
            className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  {getSuggestionIcon(suggestion.type)}
                  <h4 className="font-medium">{suggestion.title}</h4>
                  <Badge variant="secondary">{suggestion.type.replace('_', ' ')}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {suggestion.description}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onSuggestionSelect(suggestion)}
              >
                View Options
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
