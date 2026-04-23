// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Store, 
  Search, 
  Filter, 
  Star, 
  TrendingUp, 
  Users, 
  DollarSign, 
  Code, 
  Globe,
  Shield,
  Zap,
  BookOpen,
  ExternalLink,
  Plus,
  Heart,
  Download,
  Play,
  CheckCircle
} from 'lucide-react';
import { APIMarketplaceService, APIEndpoint, DeveloperApp, API_CATEGORIES } from '@/lib/api-marketplace';
import { useLanguage } from '@/lib/i18n';
import { formatPrice } from '@/lib/currency';

interface MarketplaceDashboardProps {
  userRole: 'developer' | 'provider' | 'admin';
  userId: string;
  className?: string;
}

export function MarketplaceDashboard({ userRole, userId, className = '' }: MarketplaceDashboardProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('browse');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPricing, setSelectedPricing] = useState('all');
  const [sortBy, setSortBy] = useState('popularity');
  
  const [apis, setApis] = useState<APIEndpoint[]>([]);
  const [featuredAPIs, setFeaturedAPIs] = useState<APIEndpoint[]>([]);
  const [trendingAPIs, setTrendingAPIs] = useState<APIEndpoint[]>([]);
  const [userApps, setUserApps] = useState<DeveloperApp[]>([]);
  const [marketplaceStats, setMarketplaceStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [selectedAPI, setSelectedAPI] = useState<APIEndpoint | null>(null);
  const [showAPIDetails, setShowAPIDetails] = useState(false);

  useEffect(() => {
    loadMarketplaceData();
  }, []);

  const loadMarketplaceData = async () => {
    setIsLoading(true);
    try {
      const [statsResult, apisResult, appsResult] = await Promise.all([
        APIMarketplaceService.getMarketplaceStats(),
        APIMarketplaceService.getAPIs({ limit: 50 }),
        userRole === 'developer' ? APIMarketplaceService.getDeveloperApps(userId) : Promise.resolve([])
      ]);

      setMarketplaceStats(statsResult);
      setApis(apisResult.apis);
      setFeaturedAPIs(statsResult.featuredAPIs || []);
      setTrendingAPIs(statsResult.trendingAPIs || []);
      setUserApps(appsResult);
    } catch (error) {
      console.error('Failed to load marketplace data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubscribeToAPI = async (apiId: string) => {
    try {
      // Implementation would show subscription flow
      console.log('Subscribing to API:', apiId);
    } catch (error) {
      console.error('Failed to subscribe to API:', error);
    }
  };

  const getPricingBadgeColor = (model: string) => {
    switch (model) {
      case 'free': return 'bg-green-500';
      case 'pay_per_use': return 'bg-blue-500';
      case 'subscription': return 'bg-purple-500';
      case 'tiered': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryIcon = (category: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      workspace: <Users className="w-4 h-4" />,
      business_setup: <Store className="w-4 h-4" />,
      compliance: <Shield className="w-4 h-4" />,
      finance: <DollarSign className="w-4 h-4" />,
      community: <Globe className="w-4 h-4" />,
      analytics: <TrendingUp className="w-4 h-4" />,
      ai: <Zap className="w-4 h-4" />,
      integration: <Code className="w-4 h-4" />
    };
    return iconMap[category] || <Code className="w-4 h-4" />;
  };

  const filteredAPIs = apis.filter(api => {
    const matchesSearch = api.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         api.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         api.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || api.category === selectedCategory;
    const matchesPricing = selectedPricing === 'all' || api.pricing.model === selectedPricing;
    
    return matchesSearch && matchesCategory && matchesPricing;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading marketplace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full max-w-7xl space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Store className="w-8 h-8" />
            API Marketplace
          </h1>
          <p className="text-muted-foreground mt-1">
            Discover, integrate, and monetize APIs in the WorkCentral ecosystem
          </p>
        </div>

        {userRole === 'provider' && (
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Publish API
          </Button>
        )}
      </div>

      {/* Marketplace Stats */}
      {marketplaceStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Code className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{marketplaceStats.totalAPIs?.toLocaleString() || '0'}</p>
                  <p className="text-sm text-muted-foreground">Total APIs</p>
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
                  <p className="text-2xl font-bold">{marketplaceStats.totalDevelopers?.toLocaleString() || '0'}</p>
                  <p className="text-sm text-muted-foreground">Active Developers</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Store className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{marketplaceStats.totalProviders?.toLocaleString() || '0'}</p>
                  <p className="text-sm text-muted-foreground">API Providers</p>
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
                  <p className="text-2xl font-bold">{formatPrice(marketplaceStats.totalRevenue || 0, 'USD')}</p>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="browse">Browse APIs</TabsTrigger>
          <TabsTrigger value="featured">Featured</TabsTrigger>
          <TabsTrigger value="trending">Trending</TabsTrigger>
          <TabsTrigger value="my-apps">My Apps</TabsTrigger>
        </TabsList>

        {/* Browse APIs Tab */}
        <TabsContent value="browse" className="space-y-6">
          {/* Search and Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[300px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search APIs, categories, providers..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
                
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {Object.entries(API_CATEGORIES).map(([key, category]) => (
                      <SelectItem key={key} value={key}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedPricing} onValueChange={setSelectedPricing}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="All Pricing" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Pricing Models</SelectItem>
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="pay_per_use">Pay Per Use</SelectItem>
                    <SelectItem value="subscription">Subscription</SelectItem>
                    <SelectItem value="tiered">Tiered</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Sort By" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="popularity">Most Popular</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="price_low">Price: Low to High</SelectItem>
                    <SelectItem value="price_high">Price: High to Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* APIs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAPIs.map((api) => (
              <Card key={api.id} className="hover:shadow-lg transition-all duration-200 cursor-pointer">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* API Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          {getCategoryIcon(api.category)}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg line-clamp-1">{api.name}</h3>
                          <p className="text-sm text-muted-foreground">v{api.version}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">4.8</span>
                      </div>
                    </div>

                    {/* API Description */}
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {api.description}
                    </p>

                    {/* Provider and Status */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {api.provider.name}
                        </Badge>
                        {api.provider.verified && (
                          <CheckCircle className="w-3 h-3 text-green-500" />
                        )}
                      </div>
                      <Badge 
                        variant={api.status === 'active' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {api.status}
                      </Badge>
                    </div>

                    {/* Pricing */}
                    <div className="flex items-center justify-between">
                      <div>
                        <Badge className={`text-white text-xs ${getPricingBadgeColor(api.pricing.model)}`}>
                          {api.pricing.model}
                        </Badge>
                        {api.pricing.model === 'free' ? (
                          <p className="text-sm text-green-600 font-medium mt-1">Free</p>
                        ) : api.pricing.tiers && api.pricing.tiers[0] ? (
                          <p className="text-sm font-medium mt-1">
                            From {formatPrice(api.pricing.tiers[0].price, api.pricing.tiers[0].currency as any)}
                          </p>
                        ) : null}
                      </div>
                      
                      <div className="text-xs text-muted-foreground text-right">
                        <div>{api.metrics.monthlyActiveUsers.toLocaleString()} users</div>
                        <div>{api.metrics.totalCalls.toLocaleString()} calls</div>
                      </div>
                    </div>

                    {/* Tags */}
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

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => {
                          setSelectedAPI(api);
                          setShowAPIDetails(true);
                        }}
                      >
                        <BookOpen className="w-4 h-4 mr-1" />
                        Details
                      </Button>
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleSubscribeToAPI(api.id)}
                      >
                        <Play className="w-4 h-4 mr-1" />
                        Try API
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Featured APIs Tab */}
        <TabsContent value="featured" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredAPIs.map((api) => (
              <Card key={api.id} className="border-2 border-primary/20 hover:shadow-xl transition-all duration-200">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-primary text-primary-foreground">Featured</Badge>
                      <Badge variant="outline" className="text-xs">
                        <Star className="w-3 h-3 mr-1 fill-current" />
                        Editor's Choice
                      </Badge>
                    </div>
                    
                    <div>
                      <h3 className="font-semibold text-xl">{api.name}</h3>
                      <p className="text-muted-foreground mt-1">{api.description}</p>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{api.metrics.monthlyActiveUsers.toLocaleString()} users</span>
                      <span>{api.metrics.uptime}% uptime</span>
                      <span>{api.metrics.averageResponseTime}ms avg</span>
                    </div>

                    <Button className="w-full" onClick={() => handleSubscribeToAPI(api.id)}>
                      Get Started
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Trending APIs Tab */}
        <TabsContent value="trending" className="space-y-6">
          <div className="space-y-4">
            {trendingAPIs.map((api, index) => (
              <Card key={api.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center text-white font-bold">
                          #{index + 1}
                        </div>
                        <TrendingUp className="w-5 h-5 text-green-500" />
                      </div>
                      
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg">{api.name}</h4>
                        <p className="text-muted-foreground">{api.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <span>{api.metrics.monthlyActiveUsers.toLocaleString()} users</span>
                          <span>+{Math.floor(Math.random() * 50)}% this month</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <BookOpen className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm" onClick={() => handleSubscribeToAPI(api.id)}>
                        Try Now
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* My Apps Tab */}
        <TabsContent value="my-apps" className="space-y-6">
          {userRole === 'developer' && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">My Applications</h2>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create New App
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {userApps.map((app) => (
                  <Card key={app.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold">{app.name}</h4>
                            <p className="text-sm text-muted-foreground">{app.description}</p>
                          </div>
                          <Badge variant={app.status === 'live' ? 'default' : 'secondary'}>
                            {app.status}
                          </Badge>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span>API Keys:</span>
                            <span>{app.apiKeys.length}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span>Subscriptions:</span>
                            <span>{app.subscriptions.length}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span>Status:</span>
                            <Badge variant="outline" className="text-xs">{app.type}</Badge>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="flex-1">
                            Manage
                          </Button>
                          <Button variant="outline" size="sm" className="flex-1">
                            Analytics
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* API Details Modal */}
      <Dialog open={showAPIDetails} onOpenChange={setShowAPIDetails}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>API Details</DialogTitle>
          </DialogHeader>
          
          {selectedAPI && (
            <div className="space-y-6">
              {/* API Overview */}
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  {getCategoryIcon(selectedAPI.category)}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold">{selectedAPI.name}</h2>
                  <p className="text-muted-foreground">{selectedAPI.description}</p>
                  <div className="flex items-center gap-4 mt-2">
                    <Badge>{selectedAPI.provider.name}</Badge>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span>4.8 (234 reviews)</span>
                    </div>
                    <Badge variant="outline">v{selectedAPI.version}</Badge>
                  </div>
                </div>
              </div>

              {/* API Metrics */}
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <p className="text-2xl font-bold">{selectedAPI.metrics.monthlyActiveUsers.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Monthly Users</p>
                </div>
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <p className="text-2xl font-bold">{selectedAPI.metrics.uptime}%</p>
                  <p className="text-sm text-muted-foreground">Uptime</p>
                </div>
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <p className="text-2xl font-bold">{selectedAPI.metrics.averageResponseTime}ms</p>
                  <p className="text-sm text-muted-foreground">Response Time</p>
                </div>
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <p className="text-2xl font-bold">{selectedAPI.metrics.successRate}%</p>
                  <p className="text-sm text-muted-foreground">Success Rate</p>
                </div>
              </div>

              {/* Pricing Tiers */}
              {selectedAPI.pricing.tiers && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Pricing Tiers</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {selectedAPI.pricing.tiers.map((tier, index) => (
                      <Card key={index} className="border-2 hover:border-primary/50 transition-colors">
                        <CardContent className="p-4">
                          <div className="text-center space-y-3">
                            <h4 className="font-semibold">{tier.name}</h4>
                            <div>
                              <span className="text-2xl font-bold">{formatPrice(tier.price, tier.currency as any)}</span>
                              <span className="text-muted-foreground">/{tier.period}</span>
                            </div>
                            <div className="space-y-1 text-sm text-muted-foreground">
                              <p>{tier.requests.toLocaleString()} requests</p>
                              <ul className="space-y-1">
                                {tier.features.map((feature, idx) => (
                                  <li key={idx} className="flex items-center gap-1">
                                    <CheckCircle className="w-3 h-3 text-green-500" />
                                    {feature}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <Button className="w-full" onClick={() => handleSubscribeToAPI(selectedAPI.id)}>
                              Subscribe
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Documentation Links */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Documentation & Resources</h3>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm">
                    <BookOpen className="w-4 h-4 mr-2" />
                    API Documentation
                  </Button>
                  <Button variant="outline" size="sm">
                    <Code className="w-4 h-4 mr-2" />
                    Code Examples
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    SDK Download
                  </Button>
                  <Button variant="outline" size="sm">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Postman Collection
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default MarketplaceDashboard;