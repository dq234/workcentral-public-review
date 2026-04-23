import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, Star, Zap } from 'lucide-react';
import { coursePaymentService } from '@/services/coursePaymentService';
import { SubscriptionPurchaseModal } from './SubscriptionPurchaseModal';

import { SubscriptionPlan } from '@/types/lms';

export const SubscriptionPlans: React.FC = () => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [userSubscriptions, setUserSubscriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [plansData, subscriptionsData] = await Promise.all([
        coursePaymentService.getSubscriptionPlans(),
        coursePaymentService.getUserSubscriptions()
      ]);
      
      const formattedPlans = plansData?.map(plan => ({
        ...plan,
        features: Array.isArray(plan.features) ? plan.features as string[] : 
                 typeof plan.features === 'string' ? [plan.features] : [],
        billing_cycle: plan.billing_cycle as 'monthly' | 'yearly',
        course_access_type: plan.course_access_type as 'all' | 'specific' | 'limited'
      })) || [];
      setPlans(formattedPlans);
      setUserSubscriptions(subscriptionsData);
    } catch (error) {
      console.error('Error loading subscription data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number, currency: string = 'NGN') => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatBillingCycle = (cycle: string) => {
    return cycle.charAt(0).toUpperCase() + cycle.slice(1);
  };

  const getPlanIcon = (planName: string) => {
    if (planName.toLowerCase().includes('basic')) return <Star className="h-5 w-5" />;
    if (planName.toLowerCase().includes('premium')) return <Crown className="h-5 w-5" />;
    return <Zap className="h-5 w-5" />;
  };

  const getPlanVariant = (planName: string) => {
    if (planName.toLowerCase().includes('basic')) return 'secondary';
    if (planName.toLowerCase().includes('premium')) return 'default';
    return 'default';
  };

  const isUserSubscribed = (planId: string) => {
    return userSubscriptions.some(
      sub => sub.subscription_plan_id === planId && 
      sub.status === 'active' && 
      new Date(sub.current_period_end) > new Date()
    );
  };

  const getMostPopularPlan = () => {
    return plans.find(plan => plan.name.toLowerCase().includes('premium'));
  };

  const handleSelectPlan = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setShowPurchaseModal(true);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-4">
              <div className="h-6 bg-muted rounded w-3/4"></div>
              <div className="h-4 bg-muted rounded w-full"></div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-8 bg-muted rounded w-1/2"></div>
              <div className="space-y-2">
                {[1, 2, 3].map((j) => (
                  <div key={j} className="h-4 bg-muted rounded"></div>
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <div className="h-10 bg-muted rounded w-full"></div>
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  const mostPopular = getMostPopularPlan();

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isSubscribed = isUserSubscribed(plan.id);
          const isPopular = mostPopular?.id === plan.id;
          
          return (
            <Card 
              key={plan.id} 
              className={`relative transition-all hover:scale-105 ${
                isPopular ? 'border-primary shadow-lg' : ''
              } ${isSubscribed ? 'ring-2 ring-green-500' : ''}`}
            >
              {isPopular && (
                <Badge 
                  className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground"
                >
                  Most Popular
                </Badge>
              )}
              
              {isSubscribed && (
                <Badge 
                  variant="secondary"
                  className="absolute -top-2 right-4 bg-green-500 text-white"
                >
                  Active
                </Badge>
              )}

              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  {getPlanIcon(plan.name)}
                  {plan.name}
                </CardTitle>
                {plan.description && (
                  <p className="text-muted-foreground text-sm">{plan.description}</p>
                )}
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">
                    {formatCurrency(plan.price, plan.currency)}
                  </div>
                  <div className="text-muted-foreground">
                    per {formatBillingCycle(plan.billing_cycle)}
                  </div>
                  {plan.trial_days > 0 && (
                    <Badge variant="outline" className="mt-2">
                      {plan.trial_days} days free trial
                    </Badge>
                  )}
                </div>

                <div className="space-y-2">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                  
                  {plan.course_access_type === 'limited' && plan.max_courses && (
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                      <span className="text-sm">Up to {plan.max_courses} courses</span>
                    </div>
                  )}
                  
                  {plan.course_access_type === 'all' && (
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                      <span className="text-sm">Unlimited course access</span>
                    </div>
                  )}
                </div>
              </CardContent>

              <CardFooter>
                <Button 
                  className="w-full" 
                  variant={isSubscribed ? 'outline' : getPlanVariant(plan.name) as any}
                  onClick={() => handleSelectPlan(plan)}
                  disabled={isSubscribed}
                >
                  {isSubscribed ? 'Current Plan' : `Subscribe to ${plan.name}`}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {selectedPlan && (
        <SubscriptionPurchaseModal
          isOpen={showPurchaseModal}
          onClose={() => {
            setShowPurchaseModal(false);
            setSelectedPlan(null);
          }}
          plan={selectedPlan}
          onSuccess={loadData}
        />
      )}
    </>
  );
};