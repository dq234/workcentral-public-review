import React, { useState } from 'react';
import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Database, Globe, Server, Shield, BarChart3, Brain, Zap, Monitor } from 'lucide-react';
import SystemPerformanceOverview from './SystemPerformanceOverview';
import DatabasePerformanceMonitor from './DatabasePerformanceMonitor';
import APIPerformanceMonitor from './APIPerformanceMonitor';
import ResourceUtilizationMonitor from './ResourceUtilizationMonitor';
import ServicesMonitor from './ServicesMonitor';
import RealTimeActivityDashboard from '../analytics/RealTimeActivityDashboard';
import BusinessIntelligenceHub from '../analytics/BusinessIntelligenceHub';
import AdvancedSecurityAnalytics from '../security/AdvancedSecurityAnalytics';
import SystemHealthMonitor from './SystemHealthMonitor';

// Performance monitoring sections with enhanced organization
const performanceSections = [
  { 
    value: "realtime", 
    label: "Real-Time", 
    icon: Activity, 
    category: "Core",
    description: "Live system activity and real-time monitoring"
  },
  { 
    value: "system-health", 
    label: "System Health", 
    icon: Monitor, 
    category: "Core",
    description: "Overall system health and status monitoring"
  },
  { 
    value: "database", 
    label: "Database", 
    icon: Database, 
    category: "Infrastructure",
    description: "Database performance and query optimization"
  },
  { 
    value: "api", 
    label: "API Performance", 
    icon: Globe, 
    category: "Infrastructure",
    description: "API response times and endpoint monitoring"
  },
  { 
    value: "resources", 
    label: "Resources", 
    icon: Server, 
    category: "Infrastructure",
    description: "CPU, memory, and disk utilization monitoring"
  },
  { 
    value: "services", 
    label: "Services", 
    icon: Zap, 
    category: "Operations",
    description: "Service health and microservice monitoring"
  },
  { 
    value: "business-intelligence", 
    label: "Business Intelligence", 
    icon: Brain, 
    category: "Analytics",
    description: "Business metrics and intelligence insights"
  },
  { 
    value: "security-analytics", 
    label: "Security Analytics", 
    icon: Shield, 
    category: "Analytics",
    description: "Security monitoring and threat analytics"
  }
];

const categories = [
  { name: "Core", color: "bg-primary/10 text-primary border-primary/20" },
  { name: "Infrastructure", color: "bg-secondary/10 text-secondary border-secondary/20" },
  { name: "Operations", color: "bg-destructive/10 text-destructive border-destructive/20" },
  { name: "Analytics", color: "bg-accent/10 text-accent-foreground border-accent/20" }
];

const PerformanceMonitoringCenter: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6 space-y-8">
      <Helmet>
        <title>Performance Monitoring Center | Super Admin</title>
        <meta name="description" content="Comprehensive real-time monitoring of system performance, database health, API metrics, and resource utilization" />
      </Helmet>
      
      {/* Enhanced Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-blue-500/10 rounded-2xl blur-xl opacity-50" />
        <Card className="relative border-0 bg-card/80 backdrop-blur-sm shadow-xl">
          <CardHeader className="pb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                <Activity className="h-8 w-8 text-blue-600" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Performance Monitoring Center
                </CardTitle>
                <CardDescription className="text-lg mt-2">
                  Comprehensive real-time monitoring of system performance, database health, API metrics, and resource utilization
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                  ● All Systems Operational
                </Badge>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                  Real-time Monitoring
                </Badge>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Enhanced Performance Monitoring Tabs */}
      <Tabs defaultValue="realtime" className="space-y-8">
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
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-1 bg-transparent h-auto p-1">
                {performanceSections.map((section) => {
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
        {performanceSections.map((section) => {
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
                  {section.value === "realtime" && <RealTimeActivityDashboard />}
                  {section.value === "system-health" && <SystemHealthMonitor />}
                  {section.value === "database" && <DatabasePerformanceMonitor />}
                  {section.value === "api" && <APIPerformanceMonitor />}
                  {section.value === "resources" && <ResourceUtilizationMonitor />}
                  {section.value === "services" && <ServicesMonitor />}
                  {section.value === "business-intelligence" && <BusinessIntelligenceHub />}
                  {section.value === "security-analytics" && <AdvancedSecurityAnalytics />}
                </div>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
};

export default PerformanceMonitoringCenter;