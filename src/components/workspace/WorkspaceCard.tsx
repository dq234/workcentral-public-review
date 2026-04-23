
import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, MapPin, Users, Calendar, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface WorkspaceCardProps {
  id: string;
  title: string;
  location: string;
  address?: string;
  price: {
    amount: number;
    period: string;
  };
  capacity?: string;
  features?: string[];
  imageUrl?: string;
  available?: boolean;
  availableFrom?: string;
  size?: string;
  rating?: number;
  onSelect?: (id: string) => void;
  buttonText?: string;
  type?: 'office' | 'training' | 'virtual' | 'cowork';
  formatPrice?: (price: number) => string;
}

const WorkspaceCard: React.FC<WorkspaceCardProps> = ({
  id,
  title,
  location,
  address,
  price,
  capacity,
  features = [],
  imageUrl,
  available = true,
  availableFrom,
  size,
  rating,
  onSelect,
  buttonText = "Book Now",
  type = 'office',
  formatPrice = (price) => `₦${price.toLocaleString()}`
}) => {
  // Handle fallback image
  const imageSrc = imageUrl || `/assets/workspaces/${type}-placeholder.jpg`;
  
  return (
    <Card className="overflow-hidden h-full flex flex-col hover:shadow-lg transition-shadow">
      <div className="relative h-48 overflow-hidden">
        <img 
          src={imageSrc} 
          alt={title}
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = '/assets/workspaces/placeholder.jpg';
          }} 
        />
        {rating && (
          <div className="absolute top-2 right-2 bg-white/90 text-primary font-medium px-2 py-1 rounded-md text-sm">
            {rating} ★
          </div>
        )}
        {!available && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white font-medium text-lg">
              {availableFrom ? `Available from ${availableFrom}` : 'Currently Unavailable'}
            </span>
          </div>
        )}
      </div>
      
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="text-xl">{title}</CardTitle>
          {available && (
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              Available
            </Badge>
          )}
        </div>
        <CardDescription className="flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" /> {location}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="grid gap-3 flex-grow">
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground flex items-center">
            <Users className="h-3.5 w-3.5 mr-1" />
            {capacity || 'Flexible capacity'}
          </div>
          {size && (
            <div className="text-sm text-muted-foreground">
              {size}
            </div>
          )}
        </div>
        
        <div className="space-y-1.5">
          {features.slice(0, 3).map((feature, i) => (
            <div key={i} className="flex items-start text-sm">
              <CheckCircle className="h-3.5 w-3.5 text-primary mt-0.5 mr-2 flex-shrink-0" />
              <span>{feature}</span>
            </div>
          ))}
          {features.length > 3 && (
            <div className="text-xs text-muted-foreground pl-5.5">
              +{features.length - 3} more features
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="flex items-center justify-between pt-2 border-t">
        <div>
          <div className="font-bold text-lg">{formatPrice(price.amount)}</div>
          <div className="text-xs text-muted-foreground">per {price.period}</div>
        </div>
        
        <Button 
          onClick={() => onSelect && onSelect(id)} 
          className="gap-1"
          disabled={!available}
        >
          {buttonText} <ArrowRight className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
};

export default WorkspaceCard;
