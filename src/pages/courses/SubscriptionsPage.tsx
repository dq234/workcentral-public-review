import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SubscriptionPlans } from '@/components/courses/SubscriptionPlans';
import { Trophy, Users, Clock, Star } from 'lucide-react';

export const SubscriptionsPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Course Subscriptions</h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Choose the perfect plan to unlock unlimited learning opportunities and accelerate your career growth
        </p>
      </div>

      {/* Benefits */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <Card className="text-center border-muted/30">
          <CardContent className="p-6">
            <Trophy className="h-8 w-8 text-primary mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Premium Content</h3>
            <p className="text-sm text-muted-foreground">
              Access to high-quality courses from industry experts
            </p>
          </CardContent>
        </Card>
        
        <Card className="text-center border-muted/30">
          <CardContent className="p-6">
            <Users className="h-8 w-8 text-primary mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Community Access</h3>
            <p className="text-sm text-muted-foreground">
              Join a community of learners and get support
            </p>
          </CardContent>
        </Card>
        
        <Card className="text-center border-muted/30">
          <CardContent className="p-6">
            <Clock className="h-8 w-8 text-primary mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Flexible Learning</h3>
            <p className="text-sm text-muted-foreground">
              Learn at your own pace with lifetime access
            </p>
          </CardContent>
        </Card>
        
        <Card className="text-center border-muted/30">
          <CardContent className="p-6">
            <Star className="h-8 w-8 text-primary mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Certificates</h3>
            <p className="text-sm text-muted-foreground">
              Earn certificates to showcase your skills
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Subscription Plans */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-center mb-8">Choose Your Plan</h2>
        <SubscriptionPlans />
      </div>

      {/* FAQ */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Frequently Asked Questions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h4 className="font-semibold mb-2">Can I cancel my subscription anytime?</h4>
            <p className="text-muted-foreground">
              Yes, you can cancel your subscription at any time. You'll continue to have access until the end of your current billing period.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-2">What happens if I upgrade or downgrade my plan?</h4>
            <p className="text-muted-foreground">
              Plan changes take effect immediately. If you upgrade, you'll be charged the prorated amount. If you downgrade, the change will take effect at your next billing cycle.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-2">Do you offer student discounts?</h4>
            <p className="text-muted-foreground">
              Yes! We offer special pricing for students. Contact our support team with your student ID for more information.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-2">What payment methods do you accept?</h4>
            <p className="text-muted-foreground">
              We accept payments through Paystack, Flutterwave, and Stripe, supporting all major credit cards and local payment methods.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};