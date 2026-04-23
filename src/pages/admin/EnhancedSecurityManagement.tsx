
import React from 'react';
import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Activity, AlertTriangle, Zap, Lock, Settings2, Command, CheckCircle, BarChart3, GraduationCap, Search, AlertCircle, Bot, Brain, TrendingUp } from "lucide-react";
import SecuritySettings from '@/components/admin/security/SecuritySettings';
import SecurityAuditLog from '@/components/admin/security/SecurityAuditLog';
import SecurityMonitoringDashboard from '@/components/admin/security/SecurityMonitoringDashboard';
import ThreatDetectionEngine from '@/components/admin/security/ThreatDetectionEngine';
import SecurityIncidentResponse from '@/components/admin/security/SecurityIncidentResponse';
import AutomatedSecurityResponse from '@/components/admin/security/AutomatedSecurityResponse';
import ComplianceMonitoring from '@/components/admin/security/ComplianceMonitoring';
import ThreatIntelligenceEngine from '@/components/admin/security/ThreatIntelligenceEngine';
import SecurityAnalyticsDashboard from '@/components/admin/security/SecurityAnalyticsDashboard';
import AdvancedThreatDetection from '@/components/admin/security/AdvancedThreatDetection';
import ComplianceAutomation from '@/components/admin/security/ComplianceAutomation';
import SOARPlatform from '@/components/admin/security/SOARPlatform';
import ZeroTrustArchitecture from '@/components/admin/security/ZeroTrustArchitecture';
import SecurityConfigManagement from '@/components/admin/security/SecurityConfigManagement';
import IncidentCommandCenter from '@/components/admin/security/IncidentCommandCenter';
import SecurityOperationsCenter from '@/components/admin/security/SecurityOperationsCenter';
import AdvancedSecurityAnalytics from '@/components/admin/security/AdvancedSecurityAnalytics';
import SecurityTrainingAwareness from '@/components/admin/security/SecurityTrainingAwareness';
import { AccessGate } from '@/components/auth/AccessGate';

// Tab configuration with icons and categories
const securityTabs = [
  // Core Operations
  { value: "soc", label: "SOC", icon: Shield, category: "Core", description: "Security Operations Center" },
  { value: "monitoring", label: "Monitoring", icon: Activity, category: "Core", description: "Real-time security monitoring" },
  { value: "incidents", label: "Incidents", icon: AlertCircle, category: "Core", description: "Incident response management" },
  { value: "command-center", label: "Command", icon: Command, category: "Core", description: "Incident command center" },
  
  // Advanced Detection
  { value: "advanced-threats", label: "Advanced Threats", icon: AlertTriangle, category: "Detection", description: "Advanced threat detection" },
  { value: "threats", label: "Threat Engine", icon: Search, category: "Detection", description: "Threat detection engine" },
  { value: "intelligence", label: "Threat Intel", icon: Brain, category: "Detection", description: "Threat intelligence" },
  
  // Automation & Response
  { value: "automation", label: "Auto Response", icon: Bot, category: "Automation", description: "Automated security response" },
  { value: "soar", label: "SOAR", icon: Zap, category: "Automation", description: "Security orchestration platform" },
  
  // Compliance & Governance
  { value: "compliance-auto", label: "Compliance", icon: CheckCircle, category: "Governance", description: "Compliance automation" },
  { value: "zero-trust", label: "Zero Trust", icon: Lock, category: "Governance", description: "Zero trust architecture" },
  { value: "config-mgmt", label: "Config Mgmt", icon: Settings2, category: "Governance", description: "Security configuration" },
  
  // Analytics & Intelligence
  { value: "advanced-analytics", label: "Analytics", icon: BarChart3, category: "Analytics", description: "Advanced security analytics" },
  { value: "legacy-analytics", label: "Legacy Analytics", icon: TrendingUp, category: "Analytics", description: "Legacy analytics dashboard" },
  { value: "training", label: "Training", icon: GraduationCap, category: "Analytics", description: "Security training & awareness" }
];

const categories = [
  { name: "Core", color: "bg-primary/10 text-primary border-primary/20" },
  { name: "Detection", color: "bg-destructive/10 text-destructive border-destructive/20" },
  { name: "Automation", color: "bg-secondary/10 text-secondary border-secondary/20" },
  { name: "Governance", color: "bg-accent/10 text-accent-foreground border-accent/20" },
  { name: "Analytics", color: "bg-muted text-muted-foreground border-muted/40" }
];

const EnhancedSecurityManagement: React.FC = () => {
  return (
    <AccessGate requiredRoles={['super_admin', 'admin']} moduleId="security">
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6 space-y-8">
        <Helmet>
          <title>Enhanced Security Management | Admin Dashboard</title>
        </Helmet>
        
        {/* Enhanced Header */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10 rounded-2xl blur-xl opacity-50" />
          <Card className="relative border-0 bg-card/80 backdrop-blur-sm shadow-xl">
            <CardHeader className="pb-8">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    Enhanced Security Management
                  </CardTitle>
                  <CardDescription className="text-lg mt-2">
                    Enterprise-grade security operations with real-time monitoring, threat intelligence, and automated response
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                    ● Live
                  </Badge>
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                    SOC 2 Ready
                  </Badge>
                </div>
              </div>
            </CardHeader>
          </Card>
        </div>

        {/* Enhanced Tabs with Category Organization */}
        <Tabs defaultValue="soc" className="space-y-8">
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
                <TabsList className="grid w-full grid-cols-3 md:grid-cols-5 lg:grid-cols-8 gap-1 bg-transparent h-auto p-1">
                  {securityTabs.map((tab) => {
                    const IconComponent = tab.icon;
                    const categoryColor = categories.find(c => c.name === tab.category)?.color || "";
                    
                    return (
                      <TabsTrigger
                        key={tab.value}
                        value={tab.value}
                        className="flex flex-col items-center gap-2 p-4 h-auto text-center data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary/20 hover:bg-muted/50 transition-all duration-200 relative group"
                      >
                        <div className="flex items-center justify-center p-2 rounded-lg bg-muted/20 group-data-[state=active]:bg-primary/10 transition-colors">
                          <IconComponent className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                          <div className="text-xs font-medium leading-tight">{tab.label}</div>
                          <Badge variant="outline" className={`${categoryColor} text-[10px] px-1 py-0 h-auto`}>
                            {tab.category}
                          </Badge>
                        </div>
                      </TabsTrigger>
                    );
                  })}
                </TabsList>
              </CardContent>
            </Card>
          </div>
          
          {/* Enhanced Tab Content with Context Cards */}
          {securityTabs.map((tab) => {
            const IconComponent = tab.icon;
            
            return (
              <TabsContent key={tab.value} value={tab.value} className="space-y-6">
                {/* Context Header for Each Tab */}
                <Card className="border-0 bg-gradient-to-r from-card/80 to-muted/20 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                        <IconComponent className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">{tab.label}</CardTitle>
                        <CardDescription>{tab.description}</CardDescription>
                      </div>
                      <div className="ml-auto">
                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                          {tab.category}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
                
                {/* Content Container with Enhanced Styling */}
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-b from-muted/5 to-transparent rounded-2xl" />
                  <div className="relative rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-6 shadow-sm">
                    {tab.value === "soc" && <SecurityOperationsCenter />}
                    {tab.value === "monitoring" && <SecurityMonitoringDashboard />}
                    {tab.value === "advanced-threats" && <AdvancedThreatDetection />}
                    {tab.value === "soar" && <SOARPlatform />}
                    {tab.value === "zero-trust" && <ZeroTrustArchitecture />}
                    {tab.value === "config-mgmt" && <SecurityConfigManagement />}
                    {tab.value === "command-center" && <IncidentCommandCenter />}
                    {tab.value === "compliance-auto" && <ComplianceAutomation />}
                    {tab.value === "advanced-analytics" && <AdvancedSecurityAnalytics />}
                    {tab.value === "training" && <SecurityTrainingAwareness />}
                    {tab.value === "threats" && <ThreatDetectionEngine />}
                    {tab.value === "incidents" && <SecurityIncidentResponse />}
                    {tab.value === "automation" && <AutomatedSecurityResponse />}
                    {tab.value === "intelligence" && <ThreatIntelligenceEngine />}
                    {tab.value === "legacy-analytics" && <SecurityAnalyticsDashboard />}
                  </div>
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    </AccessGate>
  );
};

export default EnhancedSecurityManagement;
