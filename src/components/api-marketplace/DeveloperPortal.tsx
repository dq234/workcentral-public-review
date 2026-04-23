// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Code2, 
  Search, 
  Filter, 
  TrendingUp,
  Users,
  DollarSign,
  Zap,
  Shield,
  Star,
  ExternalLink,
  PlayCircle,
  Book,
  Download,
  Globe,
  Building,
  FileText,
  BarChart,
  Brain,
  Link,
  Plus,
  Key,
  Activity
} from 'lucide-react';
import { APIMarketplaceService, APIEndpoint, API_CATEGORIES, API_PRICING_MODELS } from '@/lib/api-marketplace';
import { useLanguage } from '@/lib/i18n';
import { formatPrice } from '@/lib/currency';

interface DeveloperPortalProps {
  developerId: string;
  className?: string;
}

export function DeveloperPortal({ developerId, className = '' }: DeveloperPortalProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('browse');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterPricing, setFilterPricing] = useState('all');
  
  const [apis, setAPIs] = useState<APIEndpoint[]>([]);
  const [myApps, setMyApps] = useState<any[]>([]);
  const [marketplaceStats, setMarketplaceStats] = useState<any>(null);
  const [selectedAPI, setSelectedAPI] = useState<APIEndpoint | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAPIDetails, setShowAPIDetails] = useState(false);

  useEffect(() => {
    loadDeveloperData();
  }, []);

  const loadDeveloperData = async () => {
    setIsLoading(true);
    try {
      const [apisResult, appsResult, statsResult] = await Promise.all([
        APIMarketplaceService.getAPIs({ limit: 100 }),
        APIMarketplaceService.getDeveloperApps(developerId),
        APIMarketplaceService.getMarketplaceStats()
      ]);

      setAPIs(apisResult.apis);
      setMyApps(appsResult);
      setMarketplaceStats(statsResult);
    } catch (error) {
      console.error('Failed to load developer data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    const icons = {
      workspace: Building,
      business_setup: FileText,
      compliance: Shield,
      finance: DollarSign,
      community: Users,
      analytics: BarChart,
      ai: Brain,
      integration: Link
    };
    const IconComponent = icons[category as keyof typeof icons] || Code2;
    return <IconComponent className="w-4 h-4" />;
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      workspace: 'bg-blue-500',
      business_setup: 'bg-green-500',
      compliance: 'bg-red-500',
      finance: 'bg-yellow-500',
      community: 'bg-purple-500',
      analytics: 'bg-indigo-500',
      ai: 'bg-pink-500',
      integration: 'bg-gray-500'
    };
    return colors[category as keyof typeof colors] || 'bg-blue-500';
  };

  const getPricingBadgeColor = (model: string) => {
    switch (model) {
      case 'free': return 'bg-green-100 text-green-800 border-green-200';
      case 'pay_per_use': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'subscription': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'tiered': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'custom': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const filteredAPIs = apis.filter(api => {
    const matchesSearch = api.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         api.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         api.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = filterCategory === 'all' || api.category === filterCategory;
    const matchesPricing = filterPricing === 'all' || api.pricing.model === filterPricing;
    
    return matchesSearch && matchesCategory && matchesPricing;
  });

  const handleSubscribeToAPI = async (apiId: string) => {
    try {
      // Implementation would handle subscription
      console.log('Subscribing to API:', apiId);
    } catch (error) {
      console.error('Failed to subscribe:', error);
    }
  };

  const handleTestAPI = async (api: APIEndpoint) => {
    try {
      const result = await APIMarketplaceService.testAPI(api.id, {});
      console.log('Test result:', result);
    } catch (error) {
      console.error('API test failed:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading developer portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full max-w-7xl space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Developer Portal</h1>
          <p className="text-muted-foreground mt-1">
            Build, integrate, and scale with WorkCentral's API ecosystem
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <Button variant="outline" className="flex items-center gap-2">
            <Book className="w-4 h-4" />
            Documentation
          </Button>
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Create App
          </Button>
        </div>
      </div>

      {/* Developer Stats */}
      {marketplaceStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Code2 className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{marketplaceStats.totalAPIs}</p>
                  <p className="text-sm text-muted-foreground">Available APIs</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{marketplaceStats.totalDevelopers.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Active Developers</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Activity className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{(marketplaceStats.monthlyAPIRequests / 1000000).toFixed(1)}M</p>
                  <p className="text-sm text-muted-foreground">API Calls/Month</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <DollarSign className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">${(marketplaceStats.revenue.monthly / 1000).toFixed(0)}K</p>
                  <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="browse">Browse APIs</TabsTrigger>
          <TabsTrigger value="myapps">My Apps ({myApps.length})</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="partner">Partner Program</TabsTrigger>
        </TabsList>

        {/* Browse APIs Tab */}
        <TabsContent value="browse" className="space-y-6">
          {/* API Categories */}
          <Card>
            <CardHeader>
              <CardTitle>API Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(API_CATEGORIES).map(([key, category]) => (
                  <div key={key} className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`p-2 rounded-lg text-white ${getCategoryColor(key)}`}>
                        {getCategoryIcon(key)}
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm">{category.name}</h4>
                        <p className="text-xs text-muted-foreground line-clamp-2">{category.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Search and Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search APIs, endpoints, use cases..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
                
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {Object.entries(API_CATEGORIES).map(([key, category]) => (
                      <SelectItem key={key} value={key}>{category.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filterPricing} onValueChange={setFilterPricing}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="All Pricing" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Pricing Models</SelectItem>
                    {Object.entries(API_PRICING_MODELS).map(([key, model]) => (
                      <SelectItem key={key} value={key}>{model.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* APIs Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredAPIs.map((api) => (
              <Card key={api.id} className="hover:shadow-lg transition-all duration-200">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* API Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <div className={`p-1.5 rounded text-white ${getCategoryColor(api.category)}`}>
                            {getCategoryIcon(api.category)}
                          </div>
                          <div>
                            <h3 className="font-semibold">{api.name}</h3>
                            <p className="text-xs text-muted-foreground">v{api.version} • by {api.provider.name}</p>
                          </div>
                        </div>
                      </div>
                      {api.provider.verified && (
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <Shield className="w-3 h-3" />
                          Verified
                        </Badge>
                      )}
                    </div>

                    {/* API Description */}
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {api.description}
                    </p>

                    {/* API Metrics */}
                    <div className="grid grid-cols-3 gap-3 text-xs">
                      <div className="text-center">
                        <p className="font-semibold">{(api.metrics.totalCalls / 1000).toFixed(0)}K</p>
                        <p className="text-muted-foreground">Total Calls</p>
                      </div>
                      <div className="text-center">
                        <p className="font-semibold">{api.metrics.averageResponseTime}ms</p>
                        <p className="text-muted-foreground">Avg Response</p>
                      </div>
                      <div className="text-center">
                        <p className="font-semibold">{api.metrics.uptime}%</p>
                        <p className="text-muted-foreground">Uptime</p>
                      </div>
                    </div>

                    {/* Pricing */}
                    <div className="flex items-center justify-between">
                      <div>
                        <Badge className={getPricingBadgeColor(api.pricing.model)}>
                          {API_PRICING_MODELS[api.pricing.model].name}
                        </Badge>
                        {api.pricing.free_tier && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {api.pricing.free_tier.requests} free requests/{api.pricing.free_tier.period}
                          </p>
                        )}
                        {api.pricing.per_request_cost && (
                          <p className="text-xs text-muted-foreground mt-1">
                            ${api.pricing.per_request_cost} per request
                          </p>
                        )}
                      </div>
                      
                      <div className="flex gap-1">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setSelectedAPI(api);
                            setShowAPIDetails(true);
                          }}
                        >
                          <Book className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleTestAPI(api)}
                        >
                          <PlayCircle className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm"
                          onClick={() => handleSubscribeToAPI(api.id)}
                        >
                          Use API
                        </Button>
                      </div>
                    </div>

                    {/* Tags */}
                    {api.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {api.tags.slice(0, 3).map((tag, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {api.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{api.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* My Apps Tab */}
        <TabsContent value="myapps" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">My Applications</h2>
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create New App
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {myApps.map((app) => (
              <Card key={app.id}>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{app.name}</h3>
                        <p className="text-sm text-muted-foreground">{app.description}</p>
                      </div>
                      <Badge 
                        variant={app.status === 'live' ? 'default' : 'secondary'}
                        className={app.status === 'live' ? 'bg-green-500' : ''}
                      >
                        {app.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="font-semibold">{app.analytics.totalRequests.toLocaleString()}</p>
                        <p className="text-muted-foreground">API Calls</p>
                      </div>
                      <div>
                        <p className="font-semibold">{app.subscriptions.length}</p>
                        <p className="text-muted-foreground">Subscriptions</p>
                      </div>
                      <div>
                        <p className="font-semibold">{app.apiKeys.length}</p>
                        <p className="text-muted-foreground">API Keys</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Key className="w-4 h-4 mr-1" />
                        Manage Keys
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <BarChart className="w-4 h-4 mr-1" />
                        Analytics
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>API Usage Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <BarChart className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Analytics dashboard being developed...</p>
                <p className="text-sm">Track your API usage, performance metrics, and revenue</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Billing Tab */}
        <TabsContent value="billing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Billing & Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <DollarSign className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Billing dashboard being developed...</p>
                <p className="text-sm">Manage your subscriptions, usage, and payments</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Partner Program Tab */}
        <TabsContent value="partner" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Partner Program</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="text-lg font-semibold mb-2">Become a WorkCentral API Partner</h3>
                  <p className="text-muted-foreground mb-6">
                    Monetize your APIs and reach thousands of businesses in our ecosystem
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-6 border rounded-lg">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                      <Globe className="w-6 h-6 text-blue-600" />
                    </div>
                    <h4 className="font-semibold mb-2">Global Reach</h4>
                    <p className="text-sm text-muted-foreground">
                      Access our growing network of business customers worldwide
                    </p>
                  </div>

                  <div className="text-center p-6 border rounded-lg">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                      <DollarSign className="w-6 h-6 text-green-600" />
                    </div>
                    <h4 className="font-semibold mb-2">Revenue Sharing</h4>
                    <p className="text-sm text-muted-foreground">
                      Competitive revenue sharing model with transparent pricing
                    </p>
                  </div>

                  <div className="text-center p-6 border rounded-lg">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                      <Shield className="w-6 h-6 text-purple-600" />
                    </div>
                    <h4 className="font-semibold mb-2">Enterprise Support</h4>
                    <p className="text-sm text-muted-foreground">
                      Dedicated support and infrastructure for enterprise partners
                    </p>
                  </div>
                </div>

                <div className="text-center">
                  <Button size="lg" className="flex items-center gap-2">
                    <ExternalLink className="w-4 h-4" />
                    Apply to Partner Program
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* API Details Dialog */}
      <Dialog open={showAPIDetails} onOpenChange={setShowAPIDetails}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedAPI && getCategoryIcon(selectedAPI.category)}
              {selectedAPI?.name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedAPI && (
            <div className="space-y-6">
              {/* API Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <h4 className="font-semibold mb-2">Description</h4>
                  <p className="text-sm text-muted-foreground">{selectedAPI.description}</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <h5 className="font-medium text-sm">Provider</h5>
                    <p className="text-sm text-muted-foreground">{selectedAPI.provider.name}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-sm">Version</h5>
                    <p className="text-sm text-muted-foreground">{selectedAPI.version}</p>
                  </div>
                  <div>
                    <h5 className="font-medium text-sm">Rate Limit</h5>
                    <p className="text-sm text-muted-foreground">
                      {selectedAPI.endpoint.rateLimit.requests}/{selectedAPI.endpoint.rateLimit.period}
                    </p>
                  </div>
                </div>
              </div>

              {/* Endpoint Details */}
              <div>
                <h4 className="font-semibold mb-3">Endpoint</h4>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">{selectedAPI.endpoint.method}</Badge>
                    <code className="text-sm bg-muted px-2 py-1 rounded">{selectedAPI.endpoint.url}</code>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Authentication: {selectedAPI.endpoint.authentication}
                  </p>
                </div>
              </div>

              {/* Pricing */}
              <div>
                <h4 className="font-semibold mb-3">Pricing</h4>
                <div className="space-y-3">
                  <Badge className={getPricingBadgeColor(selectedAPI.pricing.model)}>
                    {API_PRICING_MODELS[selectedAPI.pricing.model].name}
                  </Badge>
                  
                  {selectedAPI.pricing.free_tier && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <h5 className="font-medium text-sm mb-1">Free Tier</h5>
                      <p className="text-sm text-muted-foreground">
                        {selectedAPI.pricing.free_tier.requests} requests per {selectedAPI.pricing.free_tier.period}
                      </p>
                    </div>
                  )}

                  {selectedAPI.pricing.tiers && (
                    <div className="space-y-2">
                      {selectedAPI.pricing.tiers.map((tier, index) => (
                        <div key={index} className="p-3 border rounded-lg">
                          <div className="flex justify-between items-center">
                            <h5 className="font-medium">{tier.name}</h5>
                            <span className="font-semibold">{formatPrice(tier.price, tier.currency as any)}/{tier.period}</span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {tier.requests} requests per {tier.period}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button className="flex-1">
                  Subscribe to API
                </Button>
                <Button variant="outline">
                  <Book className="w-4 h-4 mr-1" />
                  View Docs
                </Button>
                <Button variant="outline">
                  <PlayCircle className="w-4 h-4 mr-1" />
                  Test API
                </Button>
                <Button variant="outline">
                  <Download className="w-4 h-4 mr-1" />
                  SDK
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default DeveloperPortal;