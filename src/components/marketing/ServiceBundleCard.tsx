import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { Check, ArrowRight, Star } from 'lucide-react';

interface ServiceBundleCardProps {
  title: string;
  description: string;
  originalPrice: string;
  bundlePrice: string;
  savings: string;
  services: string[];
  features: string[];
  ctaText: string;
  ctaLink: string;
  isPopular?: boolean;
  badge?: string;
}

const ServiceBundleCard: React.FC<ServiceBundleCardProps> = ({
  title,
  description,
  originalPrice,
  bundlePrice,
  savings,
  services,
  features,
  ctaText,
  ctaLink,
  isPopular = false,
  badge
}) => {
  return (
    <Card className={`relative h-full transition-all duration-300 hover:shadow-xl ${
      isPopular ? 'border-primary border-2 scale-105 shadow-lg' : 'hover:border-primary/50'
    }`}>
      {isPopular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-primary text-white px-4 py-1 flex items-center gap-1">
            <Star className="h-3 w-3 fill-current" />
            Most Popular
          </Badge>
        </div>
      )}
      
      {badge && !isPopular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge variant="secondary" className="px-3 py-1">
            {badge}
          </Badge>
        </div>
      )}

      <CardHeader className="text-center pb-4">
        <CardTitle className="text-xl font-bold">{title}</CardTitle>
        <CardDescription className="text-sm">{description}</CardDescription>
        
        <div className="mt-4">
          <div className="flex justify-center items-center gap-2 mb-2">
            <span className="text-2xl font-bold text-primary">{bundlePrice}</span>
            <span className="text-sm text-muted-foreground line-through">{originalPrice}</span>
          </div>
          <Badge variant="outline" className="text-green-600 border-green-600">
            Save {savings}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide text-muted-foreground">
            Included Services
          </h4>
          <div className="grid grid-cols-1 gap-2">
            {services.map((service, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-sm font-medium">{service}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide text-muted-foreground">
            Key Features
          </h4>
          <div className="space-y-2">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start gap-2">
                <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4">
          <Button 
            asChild 
            className={`w-full ${isPopular ? 'bg-primary hover:bg-primary/90' : ''}`}
            size="lg"
          >
            <Link to={ctaLink} className="flex items-center justify-center gap-2">
              {ctaText}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ServiceBundleCard;