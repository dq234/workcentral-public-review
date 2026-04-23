import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Zap, Star } from 'lucide-react';
import { useIndividualToolSubscriptions } from '@/hooks/useIndividualToolSubscriptions';

interface ToolSubscriptionCardProps {
  tool: {
    id: string;
    name: string;
    description: string;
    price: number;
    icon: React.ReactElement;
    features: string[];
    popular?: boolean;
    competitorPrice?: number;
    savings?: string;
  };
}

export const ToolSubscriptionCard: React.FC<ToolSubscriptionCardProps> = ({ tool }) => {
  const { subscribeToTool, isToolSubscribed, loading } = useIndividualToolSubscriptions();
  const [subscribing, setSubscribing] = useState(false);
  const isSubscribed = isToolSubscribed(tool.id);

  const handleSubscribe = async (provider: 'paystack' | 'flutterwave') => {
    setSubscribing(true);
    try {
      await subscribeToTool(tool.id, 'basic', 'monthly', provider);
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <Card className={`relative h-full ${tool.popular ? 'border-primary shadow-lg' : ''}`}>
      {tool.popular && (
        <Badge className="absolute -top-2 left-4 bg-primary">
          <Star className="w-3 h-3 mr-1" />
          Most Popular
        </Badge>
      )}
      
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit">
          {React.cloneElement(tool.icon, { className: "w-8 h-8 text-primary" })}
        </div>
        <CardTitle className="text-xl">{tool.name}</CardTitle>
        <CardDescription>{tool.description}</CardDescription>
        
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span className="text-3xl font-bold text-primary">₦{tool.price.toLocaleString()}</span>
            <span className="text-muted-foreground">/month</span>
          </div>
          
          {tool.competitorPrice && (
            <div className="text-sm">
              <span className="line-through text-muted-foreground">₦{tool.competitorPrice.toLocaleString()}</span>
              <Badge variant="secondary" className="ml-2">{tool.savings}</Badge>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <ul className="space-y-2">
          {tool.features.map((feature, index) => (
            <li key={index} className="flex items-center gap-2 text-sm">
              <Check className="w-4 h-4 text-primary" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        <div className="space-y-2">
          {isSubscribed ? (
            <Button disabled className="w-full">
              <Zap className="w-4 h-4 mr-2" />
              Subscribed
            </Button>
          ) : (
            <>
              <Button 
                onClick={() => handleSubscribe('paystack')}
                disabled={subscribing || loading}
                className="w-full"
              >
                Subscribe with Paystack
              </Button>
              <Button 
                onClick={() => handleSubscribe('flutterwave')}
                disabled={subscribing || loading}
                variant="outline"
                className="w-full"
              >
                Subscribe with Flutterwave
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};