
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Star, Clock, MapPin, DollarSign } from 'lucide-react';
import { ServiceRecommendation } from '@/types/sales';

interface ServiceRecommendationCardProps {
  recommendation: ServiceRecommendation;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  className?: string;
}

export const ServiceRecommendationCard: React.FC<ServiceRecommendationCardProps> = ({
  recommendation,
  onAccept,
  onReject,
  className
}) => {
  const metadata = recommendation.metadata || {};
  const score = recommendation.confidence_score || 0;
  const serviceDetails = metadata.details || {};

  const getServiceIcon = (serviceType: string) => {
    switch (serviceType) {
      case 'virtual_office':
        return '🏢';
      case 'meeting_room':
        return '🏛️';
      case 'business_registration':
        return '📋';
      case 'coworking_space':
        return '👥';
      default:
        return '⚡';
    }
  };

  const formatServiceType = (type: string) => {
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <Card className={`border-l-4 border-l-blue-500 bg-gradient-to-r from-blue-50 to-white ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{getServiceIcon(recommendation.service_type)}</span>
            <div>
              <CardTitle className="text-lg text-blue-900">
                {formatServiceType(recommendation.service_type)}
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  {Math.round(score * 100)}% Match
                </Badge>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3 w-3 ${
                        i < Math.round(score * 5) 
                          ? 'text-yellow-400 fill-current' 
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-3">
          <p className="text-sm text-gray-700">{recommendation.description}</p>
          
          <div className="grid grid-cols-2 gap-3 text-xs">
            {serviceDetails.price && (
              <div className="flex items-center gap-1 text-green-700">
                <DollarSign className="h-3 w-3" />
                <span>From ₦{serviceDetails.price.toLocaleString()}</span>
              </div>
            )}
            
            {serviceDetails.location && (
              <div className="flex items-center gap-1 text-blue-700">
                <MapPin className="h-3 w-3" />
                <span>{serviceDetails.location}</span>
              </div>
            )}
            
            {serviceDetails.duration && (
              <div className="flex items-center gap-1 text-purple-700">
                <Clock className="h-3 w-3" />
                <span>{serviceDetails.duration}</span>
              </div>
            )}
          </div>

          {serviceDetails.features && serviceDetails.features.length > 0 && (
            <div>
              <p className="text-xs font-medium text-gray-800 mb-1">Key Features:</p>
              <div className="flex flex-wrap gap-1">
                {serviceDetails.features.slice(0, 3).map((feature: string, index: number) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {feature}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <Button
              size="sm"
              onClick={() => onAccept(recommendation.id)}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              <ArrowRight className="h-3 w-3 mr-1" />
              Learn More
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onReject(recommendation.id)}
              className="text-gray-600 hover:text-gray-800"
            >
              Not Now
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
