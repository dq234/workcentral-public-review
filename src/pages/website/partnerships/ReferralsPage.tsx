import React from "react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Gift, Share2, TrendingUp, Clock, Users } from "lucide-react";

const ReferralsPage: React.FC = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-primary/10 via-background to-primary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Referral Rewards Program
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Earn cash rewards for every successful referral. Share WorkCentral with your network 
              and get rewarded when they join our community.
            </p>
            <Button size="lg" className="mr-4">
              Start Referring
            </Button>
            <Button variant="outline" size="lg">
              View Rewards
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            How It Works
          </h2>
          
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Share2 className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">1. Share</h3>
                <p className="text-muted-foreground">
                  Share your unique referral link or code with friends, colleagues, and business contacts.
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">2. They Join</h3>
                <p className="text-muted-foreground">
                  Your referral signs up for any WorkCentral service using your referral code.
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Gift className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">3. Get Rewarded</h3>
                <p className="text-muted-foreground">
                  Receive cash rewards directly to your account once the referral's payment is confirmed.
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">4. Keep Earning</h3>
                <p className="text-muted-foreground">
                  Continue earning recurring rewards as your referrals renew their memberships.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* Reward Structure */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Reward Structure
          </h2>
          
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-2xl font-bold text-primary mb-3">Virtual Office</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Basic Plan</span>
                    <span className="font-semibold">₦5,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Standard Plan</span>
                    <span className="font-semibold">₦8,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Premium Plan</span>
                    <span className="font-semibold">₦12,000</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                  + 5% recurring reward on renewals
                </p>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm border-2 border-primary">
                <h3 className="text-2xl font-bold text-primary mb-3">Coworking</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Hot Desk</span>
                    <span className="font-semibold">₦15,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Dedicated Desk</span>
                    <span className="font-semibold">₦25,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Private Office</span>
                    <span className="font-semibold">₦50,000</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                  + 8% recurring reward on renewals
                </p>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <h3 className="text-2xl font-bold text-primary mb-3">Business Setup</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Basic Package</span>
                    <span className="font-semibold">₦20,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Premium Package</span>
                    <span className="font-semibold">₦35,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Enterprise Package</span>
                    <span className="font-semibold">₦60,000</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                  One-time reward for setup services
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* Benefits & Features */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Program Benefits
          </h2>
          
          <div className="max-w-3xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <Clock className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">Quick Payouts</h3>
                <p className="text-muted-foreground">
                  Receive your rewards within 7 business days of successful referral confirmation.
                </p>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <TrendingUp className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">Recurring Rewards</h3>
                <p className="text-muted-foreground">
                  Earn ongoing commissions every time your referrals renew their memberships.
                </p>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <Gift className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">Bonus Incentives</h3>
                <p className="text-muted-foreground">
                  Unlock bonus rewards for reaching monthly referral milestones and special promotions.
                </p>
              </div>
              
              <div className="bg-card p-6 rounded-lg shadow-sm">
                <Share2 className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">Easy Sharing</h3>
                <p className="text-muted-foreground">
                  Access promotional materials, social media content, and tracking tools in your dashboard.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* Terms & Conditions Summary */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Program Terms
          </h2>
          
          <div className="max-w-3xl mx-auto bg-card p-8 rounded-lg shadow-sm">
            <ul className="space-y-3 text-muted-foreground">
              <li>• Rewards are paid only after the referred customer's first successful payment</li>
              <li>• Referrals must be new customers who haven't previously used WorkCentral services</li>
              <li>• Self-referrals and fraudulent activities will result in account suspension</li>
              <li>• Recurring rewards apply to subscription renewals, not one-time services</li>
              <li>• Program terms may be updated with 30 days notice to participants</li>
              <li>• Minimum payout threshold is ₦10,000 before rewards are processed</li>
              <li>• Rewards expire if account is inactive for 12 consecutive months</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ReferralsPage;