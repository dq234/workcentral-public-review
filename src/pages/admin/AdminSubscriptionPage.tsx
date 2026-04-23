import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CreditCard, Users, Calendar, TrendingUp, Download } from 'lucide-react';

const AdminSubscriptionPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Organization Subscription | Admin Portal</title>
        <meta name="description" content="Manage your organization's subscription and billing" />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Organization Subscription</h1>
          <p className="text-muted-foreground">Manage your organization's plan, billing, and usage</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Current Plan */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CreditCard className="mr-2 h-5 w-5" />
                Current Plan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <h3 className="text-2xl font-bold">Enterprise</h3>
                <p className="text-3xl font-bold text-primary">$99<span className="text-lg font-normal">/month</span></p>
                <Badge variant="default" className="mt-2">Active</Badge>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Next billing date</span>
                  <span className="font-medium">Jan 15, 2024</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Payment method</span>
                  <span className="font-medium">•••• 4242</span>
                </div>
              </div>
              <Button className="w-full" variant="outline">
                Update Payment Method
              </Button>
            </CardContent>
          </Card>

          {/* Usage Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5" />
                Usage This Month
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Team Members</span>
                    <span>45/100</span>
                  </div>
                  <Progress value={45} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Storage Used</span>
                    <span>12.5/50 GB</span>
                  </div>
                  <Progress value={25} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>API Calls</span>
                    <span>8.2K/25K</span>
                  </div>
                  <Progress value={33} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Team Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="mr-2 h-5 w-5" />
                Team Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold">45</p>
                  <p className="text-xs text-muted-foreground">Total Users</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">12</p>
                  <p className="text-xs text-muted-foreground">Admins</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">33</p>
                  <p className="text-xs text-muted-foreground">Members</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">8</p>
                  <p className="text-xs text-muted-foreground">Guests</p>
                </div>
              </div>
              <Button className="w-full" variant="outline">
                Manage Team
              </Button>
            </CardContent>
          </Card>

          {/* Billing History */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Calendar className="mr-2 h-5 w-5" />
                  Billing History
                </div>
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">December 2024</p>
                    <p className="text-sm text-muted-foreground">Enterprise Plan - 45 users</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">$99.00</p>
                    <Badge variant="default" className="text-xs">Paid</Badge>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">November 2024</p>
                    <p className="text-sm text-muted-foreground">Enterprise Plan - 42 users</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">$99.00</p>
                    <Badge variant="default" className="text-xs">Paid</Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">October 2024</p>
                    <p className="text-sm text-muted-foreground">Enterprise Plan - 40 users</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">$99.00</p>
                    <Badge variant="default" className="text-xs">Paid</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-between">
          <Button variant="outline">Contact Sales</Button>
          <div className="space-x-2">
            <Button variant="outline">Upgrade Plan</Button>
            <Button>Manage Billing</Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminSubscriptionPage;