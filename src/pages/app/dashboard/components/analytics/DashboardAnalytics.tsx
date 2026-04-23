
import React from 'react';
import ServiceUsageChart from './ServiceUsageChart';
import ActivityTimeline from './ActivityTimeline';
import BillingInformation from './BillingInformation';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { formatDate } from '../../utils';
import { BarChart3, ClockIcon, CreditCard } from 'lucide-react';

interface DashboardAnalyticsProps {
  serviceData: {
    name: string;
    count: number;
  }[];
  activities: any[];
  billingInfo: {
    nextPayment?: {
      amount: number;
      date: string;
      service: string;
    };
    recentInvoices: any[];
  };
}

const DashboardAnalytics: React.FC<DashboardAnalyticsProps> = ({ 
  serviceData, 
  activities, 
  billingInfo 
}) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Analytics & Insights</h3>
        <Tabs defaultValue="usage" className="w-auto">
          <TabsList className="bg-muted/60">
            <TabsTrigger value="usage" className="text-xs px-3 py-1.5 data-[state=active]:bg-background">
              <BarChart3 className="h-3.5 w-3.5 mr-1" />
              Usage
            </TabsTrigger>
            <TabsTrigger value="activity" className="text-xs px-3 py-1.5 data-[state=active]:bg-background">
              <ClockIcon className="h-3.5 w-3.5 mr-1" />
              Activity
            </TabsTrigger>
            <TabsTrigger value="billing" className="text-xs px-3 py-1.5 data-[state=active]:bg-background">
              <CreditCard className="h-3.5 w-3.5 mr-1" />
              Billing
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ServiceUsageChart data={serviceData} />
        <ActivityTimeline activities={activities} />
        <BillingInformation 
          nextPayment={billingInfo.nextPayment} 
          recentInvoices={billingInfo.recentInvoices} 
        />
      </div>
      
      {/* Insights Card */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-100 dark:border-blue-800">
        <CardHeader className="pb-2">
          <CardTitle className="text-base text-blue-800 dark:text-blue-300">Business Insights</CardTitle>
          <CardDescription className="text-blue-700/70 dark:text-blue-400/70">
            Based on your usage patterns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-white/80 dark:bg-gray-800/50 p-3 rounded-md border border-blue-100 dark:border-blue-800">
              <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-1">Service Optimization</h4>
              <p className="text-sm text-blue-700/70 dark:text-blue-400/70">
                Consider adding a Virtual Office subscription to complement your existing Digital Tools.
              </p>
            </div>
            
            <div className="bg-white/80 dark:bg-gray-800/50 p-3 rounded-md border border-blue-100 dark:border-blue-800">
              <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-1">Cost Efficiency</h4>
              <p className="text-sm text-blue-700/70 dark:text-blue-400/70">
                Bundling your services could save you up to 15% on your monthly costs.
              </p>
            </div>
            
            <div className="bg-white/80 dark:bg-gray-800/50 p-3 rounded-md border border-blue-100 dark:border-blue-800">
              <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-1">Growth Opportunity</h4>
              <p className="text-sm text-blue-700/70 dark:text-blue-400/70">
                Based on your current business stage, consider exploring our recruitment services.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardAnalytics;
