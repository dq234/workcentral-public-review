// @ts-nocheck
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Store, 
  Code, 
  Users, 
  BarChart3,
  Plug,
  Globe,
  Crown,
  Zap,
  Shield,
  Star,
  TrendingUp,
  Rocket
} from 'lucide-react';
import { MarketplaceDashboard } from '@/components/api-marketplace/MarketplaceDashboard';
import { DeveloperPortal } from '@/components/api-marketplace/DeveloperPortal';
import { APIIntegrationHub } from '@/components/api-marketplace/APIIntegrationHub';
import { APIAnalytics } from '@/components/api-marketplace/APIAnalytics';
import { useStableAuth } from '@/hooks/useStableAuth';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';

export function APIMarketplacePage() {
  const { user } = useStableAuth();
  const { hasAnyRole } = useUnifiedRoleAccess();
  const [activeTab, setActiveTab] = useState('marketplace');

  const userRole = hasAnyRole(['admin']) ? 'admin' : 'developer';

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Store className="w-12 h-12 mx-auto mb-4 text-primary" />
            <h2 className="text-2xl font-bold mb-2">Welcome to API Marketplace</h2>
            <p className="text-muted-foreground mb-6">
              Please sign in to access the WorkCentral API ecosystem
            </p>
            <Button className="w-full">Sign In</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-primary to-primary/70 rounded-2xl">
              <Store className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              API Marketplace
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            The comprehensive enterprise API platform powering global business operations. 
            Discover, integrate, and monetize APIs in the WorkCentral ecosystem.
          </p>
          
          {/* Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-8">
            <div className="flex items-center gap-3 p-4 bg-white/60 backdrop-blur-sm rounded-xl border">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Globe className="w-6 h-6 text-blue-600" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold">Global Ready</h3>
                <p className="text-sm text-muted-foreground">35+ locales, multi-currency</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-4 bg-white/60 backdrop-blur-sm rounded-xl border">
              <div className="p-2 bg-green-100 rounded-lg">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold">Enterprise Security</h3>
                <p className="text-sm text-muted-foreground">SOC 2, GDPR compliant</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-4 bg-white/60 backdrop-blur-sm rounded-xl border">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Rocket className="w-6 h-6 text-purple-600" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold">Scale Ready</h3>
                <p className="text-sm text-muted-foreground">99.9% uptime guarantee</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex justify-center mb-8">
            <TabsList className="grid grid-cols-4 w-full max-w-2xl bg-white/80 backdrop-blur-sm p-2">
              <TabsTrigger 
                value="marketplace" 
                className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white"
              >
                <Store className="w-4 h-4" />
                Marketplace
              </TabsTrigger>
              <TabsTrigger 
                value="developer" 
                className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white"
              >
                <Code className="w-4 h-4" />
                Developer
              </TabsTrigger>
              <TabsTrigger 
                value="integrations" 
                className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white"
              >
                <Plug className="w-4 h-4" />
                Integrations
              </TabsTrigger>
              <TabsTrigger 
                value="analytics" 
                className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white"
              >
                <BarChart3 className="w-4 h-4" />
                Analytics
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Marketplace Tab */}
          <TabsContent value="marketplace" className="space-y-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border p-8">
              <MarketplaceDashboard
                userRole={userRole}
                userId={user.id}
                className="border-none bg-transparent"
              />
            </div>
          </TabsContent>

          {/* Developer Portal Tab */}
          <TabsContent value="developer" className="space-y-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border p-8">
              <DeveloperPortal
                developerId={user.id}
                className="border-none bg-transparent"
              />
            </div>
          </TabsContent>

          {/* Integrations Tab */}
          <TabsContent value="integrations" className="space-y-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border p-8">
              <APIIntegrationHub
                userId={user.id}
                userRole={userRole}
                className="border-none bg-transparent"
              />
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border p-8">
              <APIAnalytics
                userId={user.id}
                userRole={userRole}
                timeRange="7d"
                className="border-none bg-transparent"
              />
            </div>
          </TabsContent>
        </Tabs>

        {/* Enterprise Features Showcase */}
        <div className="mt-16 mb-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">Enterprise API Platform</h2>
            <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
              Built for global enterprises with comprehensive business operations management, 
              multi-market readiness, and enterprise-grade security and compliance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Workspace Management */}
            <Card className="bg-white/80 backdrop-blur-sm border-2 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Workspace APIs</h3>
                    <Badge variant="outline" className="text-xs">8 endpoints</Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Visitor management, access control, space booking, and resource allocation APIs.
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">99.9% uptime</span>
                  <Badge className="bg-green-500 text-white text-xs">Active</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Business Setup */}
            <Card className="bg-white/80 backdrop-blur-sm border-2 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Store className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Business APIs</h3>
                    <Badge variant="outline" className="text-xs">12 endpoints</Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Company formation, compliance tracking, licensing, and regulatory management APIs.
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">150ms avg</span>
                  <Badge className="bg-blue-500 text-white text-xs">Growing</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Financial Management */}
            <Card className="bg-white/80 backdrop-blur-sm border-2 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Finance APIs</h3>
                    <Badge variant="outline" className="text-xs">15 endpoints</Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Multi-currency processing, invoicing, expense management, and financial reporting APIs.
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">25+ currencies</span>
                  <Badge className="bg-yellow-500 text-white text-xs">Premium</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Community Platform */}
            <Card className="bg-white/80 backdrop-blur-sm border-2 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Globe className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Community APIs</h3>
                    <Badge variant="outline" className="text-xs">10 endpoints</Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Networking, events management, collaboration projects, and business opportunities APIs.
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Global ready</span>
                  <Badge className="bg-purple-500 text-white text-xs">New</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Success Metrics */}
        <div className="bg-gradient-to-r from-primary/10 via-purple-50 to-indigo-50 rounded-2xl p-8 mb-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-2">Platform Success Metrics</h2>
            <p className="text-muted-foreground">
              Trusted by enterprises worldwide for mission-critical operations
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">2.4M+</div>
              <div className="text-sm text-muted-foreground">Monthly API Calls</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">99.9%</div>
              <div className="text-sm text-muted-foreground">Uptime Guarantee</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">150ms</div>
              <div className="text-sm text-muted-foreground">Average Response</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">45+</div>
              <div className="text-sm text-muted-foreground">API Endpoints</div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-white/80 backdrop-blur-sm rounded-2xl border p-8">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-4">Ready to Transform Your Business?</h2>
            <p className="text-muted-foreground mb-6">
              Join thousands of businesses using WorkCentral's API marketplace to streamline operations, 
              expand globally, and accelerate growth through powerful integrations.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button size="lg" className="flex items-center gap-2">
                <Rocket className="w-5 h-5" />
                Get Started
              </Button>
              <Button variant="outline" size="lg" className="flex items-center gap-2">
                <Star className="w-5 h-5" />
                View Documentation
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default APIMarketplacePage;