
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Check, Users, Zap } from 'lucide-react';
import { useCompanySubscription } from '@/hooks/useCompanySubscription';
import { toast } from 'sonner';

export const CompanySubscriptionPlans: React.FC = () => {
  const { plans, createSubscription } = useCompanySubscription();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [seatCount, setSeatCount] = useState<number>(1);
  const [loading, setLoading] = useState(false);

  const handleSelectPlan = async (planId: string) => {
    if (!seatCount || seatCount < 1) {
      toast.error('Please enter a valid number of seats');
      return;
    }

    const plan = plans.find(p => p.id === planId);
    if (!plan) return;

    if (plan.max_seats && seatCount > plan.max_seats) {
      toast.error(`Maximum ${plan.max_seats} seats allowed for this plan`);
      return;
    }

    setLoading(true);
    try {
      const result = await createSubscription(planId, seatCount);
      if (result.success) {
        toast.success('Subscription created successfully!');
      } else {
        toast.error(result.error || 'Failed to create subscription');
      }
    } catch (error) {
      console.error('Error creating subscription:', error);
      toast.error('Failed to create subscription');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalPrice = (plan: any, seats: number): number => {
    const effectiveSeats = Math.max(seats - (plan.included_seats || 0), 0);
    return plan.base_price + (plan.price_per_seat * effectiveSeats);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Choose Your Company Plan</CardTitle>
          <CardDescription>
            Select a subscription plan that fits your company's needs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <Label htmlFor="seats">Number of Seats Needed</Label>
            <Input
              id="seats"
              type="number"
              min="1"
              value={seatCount}
              onChange={(e) => setSeatCount(parseInt(e.target.value) || 1)}
              className="mt-1 max-w-xs"
            />
            <p className="text-sm text-muted-foreground mt-1">
              This will determine your monthly cost
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((plan) => {
              const totalPrice = calculateTotalPrice(plan, seatCount);
              const isPopular = plan.name.toLowerCase().includes('professional');

              return (
                <Card 
                  key={plan.id} 
                  className={`relative cursor-pointer transition-all hover:shadow-lg ${
                    selectedPlan === plan.id ? 'ring-2 ring-primary' : ''
                  } ${isPopular ? 'border-primary' : ''}`}
                  onClick={() => setSelectedPlan(plan.id)}
                >
                  {isPopular && (
                    <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                      Most Popular
                    </Badge>
                  )}
                  
                  <CardHeader className="text-center">
                    <CardTitle className="flex items-center justify-center space-x-2">
                      <Users className="h-5 w-5" />
                      <span>{plan.name}</span>
                    </CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                    
                    <div className="space-y-1">
                      <div className="text-3xl font-bold">
                        ₦{(totalPrice / 100).toLocaleString()}
                        <span className="text-lg font-normal text-muted-foreground">/month</span>
                      </div>
                      
                      <div className="text-sm text-muted-foreground space-y-1">
                        <div>Base: ₦{(plan.base_price / 100).toLocaleString()}</div>
                        {seatCount > (plan.included_seats || 0) && (
                          <div>
                            Additional seats: {seatCount - (plan.included_seats || 0)} × 
                            ₦{(plan.price_per_seat / 100).toLocaleString()}
                          </div>
                        )}
                        <div className="font-medium">
                          Includes {plan.included_seats} seats
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <h4 className="font-semibold flex items-center">
                        <Zap className="h-4 w-4 mr-2" />
                        Features
                      </h4>
                      {plan.features.map((feature, index) => (
                        <div key={index} className="flex items-center space-x-2 text-sm">
                          <Check className="h-4 w-4 text-green-600" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-semibold">Service Quotas</h4>
                      {Object.entries(plan.service_quotas).map(([service, quota]) => (
                        <div key={service} className="flex justify-between text-sm">
                          <span className="capitalize">{service.replace('_', ' ')}</span>
                          <span className="font-medium">
                            {quota === -1 ? 'Unlimited' : quota.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>

                    <Button
                      className="w-full"
                      variant={selectedPlan === plan.id ? "default" : "outline"}
                      onClick={() => handleSelectPlan(plan.id)}
                      disabled={loading || (plan.max_seats && seatCount > plan.max_seats)}
                    >
                      {loading ? 'Creating...' : 'Subscribe Now'}
                    </Button>

                    {plan.max_seats && seatCount > plan.max_seats && (
                      <p className="text-xs text-red-600 text-center">
                        Maximum {plan.max_seats} seats for this plan
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
