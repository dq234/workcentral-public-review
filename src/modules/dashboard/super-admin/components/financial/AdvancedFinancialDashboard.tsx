import React from 'react';
import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, TrendingUp, CreditCard, Users, Target, BarChart3, PieChart, Calculator } from 'lucide-react';
import FinancialOverview from './FinancialOverview';
import RevenueAnalytics from './RevenueAnalytics';
import PaymentAnalytics from './PaymentAnalytics';
import SubscriptionAnalytics from './SubscriptionAnalytics';
import RevenueForecastingAnalytics from './RevenueForecastingAnalytics';
import CostOptimizationAnalytics from './CostOptimizationAnalytics';

// Financial dashboard sections with enhanced organization
const financialSections = [
  { 
    value: "overview", 
    label: "Overview", 
    icon: DollarSign, 
    category: "Core",
    description: "Complete financial overview and key metrics"
  },
  { 
    value: "revenue", 
    label: "Revenue", 
    icon: TrendingUp, 
    category: "Analytics",
    description: "Revenue analytics and growth tracking"
  },
  { 
    value: "payments", 
    label: "Payments", 
    icon: CreditCard, 
    category: "Operations",
    description: "Payment processing and transaction analytics"
  },
  { 
    value: "subscriptions", 
    label: "Subscriptions", 
    icon: Users, 
    category: "Operations",
    description: "Subscription management and analytics"
  },
  { 
    value: "forecasting", 
    label: "Forecasting", 
    icon: Target, 
    category: "Intelligence",
    description: "Revenue forecasting and predictive analytics"
  },
  { 
    value: "optimization", 
    label: "Cost Optimization", 
    icon: Calculator, 
    category: "Intelligence",
    description: "Cost analysis and optimization strategies"
  }
];

const categories = [
  { name: "Core", color: "bg-primary/10 text-primary border-primary/20" },
  { name: "Analytics", color: "bg-secondary/10 text-secondary border-secondary/20" },
  { name: "Operations", color: "bg-destructive/10 text-destructive border-destructive/20" },
  { name: "Intelligence", color: "bg-accent/10 text-accent-foreground border-accent/20" }
];

const AdvancedFinancialDashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6 space-y-8">
      <Helmet>
        <title>Advanced Financial Dashboard | Super Admin</title>
        <meta name="description" content="Comprehensive financial analytics, revenue tracking, and payment monitoring" />
      </Helmet>
      
      {/* Enhanced Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 via-blue-500/10 to-green-500/10 rounded-2xl blur-xl opacity-50" />
        <Card className="relative border-0 bg-card/80 backdrop-blur-sm shadow-xl">
          <CardHeader className="pb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20">
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                  Advanced Financial Dashboard
                </CardTitle>
                <CardDescription className="text-lg mt-2">
                  Comprehensive financial analytics, revenue tracking, payment monitoring, and predictive insights
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                  ● Real-time
                </Badge>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                  Financial Intelligence
                </Badge>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Enhanced Financial Tabs */}
      <Tabs defaultValue="overview" className="space-y-8">
        {/* Category Navigation */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Badge key={category.name} variant="outline" className={`${category.color} px-3 py-1.5 text-sm font-medium`}>
                {category.name}
              </Badge>
            ))}
          </div>
          
          {/* Enhanced Tab Navigation */}
          <Card className="border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-2">
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-1 bg-transparent h-auto p-1">
                {financialSections.map((section) => {
                  const IconComponent = section.icon;
                  const categoryColor = categories.find(c => c.name === section.category)?.color || "";
                  
                  return (
                    <TabsTrigger
                      key={section.value}
                      value={section.value}
                      className="flex flex-col items-center gap-2 p-4 h-auto text-center data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary/20 hover:bg-muted/50 transition-all duration-200 relative group"
                    >
                      <div className="flex items-center justify-center p-2 rounded-lg bg-muted/20 group-data-[state=active]:bg-primary/10 transition-colors">
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-medium leading-tight">{section.label}</div>
                        <Badge variant="outline" className={`${categoryColor} text-[10px] px-1 py-0 h-auto`}>
                          {section.category}
                        </Badge>
                      </div>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Tab Content */}
        {financialSections.map((section) => {
          const IconComponent = section.icon;
          
          return (
            <TabsContent key={section.value} value={section.value} className="space-y-6">
              {/* Context Header for Each Tab */}
              <Card className="border-0 bg-gradient-to-r from-card/80 to-muted/20 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                      <IconComponent className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{section.label}</CardTitle>
                      <CardDescription>{section.description}</CardDescription>
                    </div>
                    <div className="ml-auto">
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                        {section.category}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
              </Card>
              
              {/* Content Container with Enhanced Styling */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-b from-muted/5 to-transparent rounded-2xl" />
                <div className="relative rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-6 shadow-sm">
                  {section.value === "overview" && <FinancialOverview />}
                  {section.value === "revenue" && <RevenueAnalytics />}
                  {section.value === "payments" && <PaymentAnalytics />}
                  {section.value === "subscriptions" && <SubscriptionAnalytics />}
                  {section.value === "forecasting" && <RevenueForecastingAnalytics />}
                  {section.value === "optimization" && <CostOptimizationAnalytics />}
                </div>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
};

export default AdvancedFinancialDashboard;