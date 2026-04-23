
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check, Plus, Clock, AlertCircle } from 'lucide-react';

interface EnhancedServiceCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  subscriptionStatus: 'subscribed' | 'available' | 'pending';
  monthlyPrice?: number;
  features: string[];
  href: string;
  isPopular?: boolean;
  nextBillingDate?: string;
}

export const EnhancedServiceCard: React.FC<EnhancedServiceCardProps> = ({
  title,
  description,
  icon,
  subscriptionStatus,
  monthlyPrice,
  features,
  href,
  isPopular = false,
  nextBillingDate
}) => {
  const getStatusBadge = () => {
    switch (subscriptionStatus) {
      case 'subscribed':
        return (
          <Badge className="bg-green-100 text-green-800 border-green-300">
            <Check className="h-3 w-3 mr-1" />
            Active
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            <Plus className="h-3 w-3 mr-1" />
            Available
          </Badge>
        );
    }
  };

  const getButtonText = () => {
    switch (subscriptionStatus) {
      case 'subscribed':
        return 'Manage Service';
      case 'pending':
        return 'View Status';
      default:
        return 'Subscribe Now';
    }
  };

  const getButtonVariant = () => {
    return subscriptionStatus === 'available' ? 'default' : 'outline';
  };

  return (
    <Card className={`hover:shadow-md transition-shadow relative ${isPopular ? 'ring-2 ring-primary' : ''}`}>
      {isPopular && (
        <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-primary text-primary-foreground">Popular</Badge>
        </div>
      )}
      
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              {icon}
            </div>
            <div>
              <CardTitle className="text-lg">{title}</CardTitle>
              {monthlyPrice && subscriptionStatus === 'available' && (
                <div className="text-sm text-muted-foreground">
                  ₦{monthlyPrice.toLocaleString()}/month
                </div>
              )}
            </div>
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <CardDescription>{description}</CardDescription>
        
        {subscriptionStatus === 'subscribed' && nextBillingDate && (
          <div className="bg-blue-50 p-3 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-blue-700">
              <AlertCircle className="h-4 w-4" />
              Next billing: {new Date(nextBillingDate).toLocaleDateString()}
            </div>
          </div>
        )}
        
        <div className="space-y-2">
          <div className="text-sm font-medium">Features included:</div>
          <ul className="text-sm text-muted-foreground space-y-1">
            {features.slice(0, 3).map((feature, index) => (
              <li key={index} className="flex items-center gap-2">
                <Check className="h-3 w-3 text-green-500" />
                {feature}
              </li>
            ))}
            {features.length > 3 && (
              <li className="text-xs text-muted-foreground">
                +{features.length - 3} more features
              </li>
            )}
          </ul>
        </div>
        
        <Button 
          asChild 
          variant={getButtonVariant()} 
          className="w-full"
        >
          <Link to={href}>{getButtonText()}</Link>
        </Button>
      </CardContent>
    </Card>
  );
};
