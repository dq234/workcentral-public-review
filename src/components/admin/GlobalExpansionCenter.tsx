import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { 
  Globe, 
  Languages, 
  DollarSign, 
  Shield, 
  Users, 
  Building2,
  Handshake,
  MapPin,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';

const GlobalExpansionCenter = () => {
  const [enabledRegions, setEnabledRegions] = useState({
    'north_america': true,
    'europe': false,
    'asia_pacific': false,
    'middle_east': false,
    'africa': true,
    'south_america': false
  });

  const regions = [
    {
      id: 'north_america',
      name: 'North America',
      countries: ['United States', 'Canada', 'Mexico'],
      status: 'active',
      compliance: 95,
      localization: 100,
      partnerships: 3
    },
    {
      id: 'europe',
      name: 'Europe',
      countries: ['United Kingdom', 'Germany', 'France', 'Netherlands'],
      status: 'planning',
      compliance: 45,
      localization: 30,
      partnerships: 1
    },
    {
      id: 'asia_pacific',
      name: 'Asia Pacific',
      countries: ['Singapore', 'Australia', 'Japan', 'India'],
      status: 'planning',
      compliance: 25,
      localization: 15,
      partnerships: 0
    },
    {
      id: 'middle_east',
      name: 'Middle East',
      countries: ['UAE', 'Saudi Arabia', 'Qatar'],
      status: 'research',
      compliance: 10,
      localization: 5,
      partnerships: 0
    },
    {
      id: 'africa',
      name: 'Africa',
      countries: ['Nigeria', 'South Africa', 'Ghana', 'Kenya'],
      status: 'active',
      compliance: 80,
      localization: 85,
      partnerships: 2
    },
    {
      id: 'south_america',
      name: 'South America',
      countries: ['Brazil', 'Argentina', 'Chile'],
      status: 'research',
      compliance: 5,
      localization: 10,
      partnerships: 0
    }
  ];

  const languages = [
    { code: 'en', name: 'English', progress: 100, native: true },
    { code: 'fr', name: 'French', progress: 85, native: false },
    { code: 'es', name: 'Spanish', progress: 70, native: false },
    { code: 'pt', name: 'Portuguese', progress: 60, native: false },
    { code: 'ar', name: 'Arabic', progress: 30, native: false, rtl: true },
    { code: 'zh', name: 'Chinese (Simplified)', progress: 25, native: false },
    { code: 'ja', name: 'Japanese', progress: 15, native: false },
    { code: 'de', name: 'German', progress: 40, native: false },
    { code: 'hi', name: 'Hindi', progress: 20, native: false },
    { code: 'sw', name: 'Swahili', progress: 55, native: false }
  ];

  const currencies = [
    { code: 'USD', name: 'US Dollar', symbol: '$', status: 'active', region: 'North America' },
    { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', status: 'active', region: 'Africa' },
    { code: 'EUR', name: 'Euro', symbol: '€', status: 'development', region: 'Europe' },
    { code: 'GBP', name: 'British Pound', symbol: '£', status: 'development', region: 'Europe' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥', status: 'planned', region: 'Asia Pacific' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', status: 'planned', region: 'Asia Pacific' },
    { code: 'SAR', name: 'Saudi Riyal', symbol: 'SR', status: 'research', region: 'Middle East' },
    { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', status: 'research', region: 'South America' }
  ];

  const complianceStandards = [
    {
      name: 'GDPR (Europe)',
      description: 'General Data Protection Regulation',
      status: 'development',
      progress: 65,
      priority: 'high'
    },
    {
      name: 'NDPR (Nigeria)',
      description: 'Nigeria Data Protection Regulation',
      status: 'active',
      progress: 95,
      priority: 'high'
    },
    {
      name: 'CCPA (California)',
      description: 'California Consumer Privacy Act',
      status: 'active',
      progress: 90,
      priority: 'medium'
    },
    {
      name: 'SOX (US)',
      description: 'Sarbanes-Oxley Act',
      status: 'active',
      progress: 85,
      priority: 'medium'
    },
    {
      name: 'PIPEDA (Canada)',
      description: 'Personal Information Protection',
      status: 'development',
      progress: 40,
      priority: 'medium'
    }
  ];

  const partnerships = [
    {
      name: 'TechPartner Africa',
      type: 'Channel Partner',
      region: 'Africa',
      status: 'active',
      revenue: '$125k',
      clients: 15
    },
    {
      name: 'BusinessConnect NA',
      type: 'Implementation Partner',
      region: 'North America',
      status: 'active',
      revenue: '$230k',
      clients: 28
    },
    {
      name: 'EuroSoft Solutions',
      type: 'Technology Integration',
      region: 'Europe',
      status: 'negotiation',
      revenue: '$0',
      clients: 0
    },
    {
      name: 'APAC Business Hub',
      type: 'Channel Partner',
      region: 'Asia Pacific',
      status: 'planning',
      revenue: '$0',
      clients: 0
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'development': return 'bg-blue-500';
      case 'planning': return 'bg-yellow-500';
      case 'research': return 'bg-gray-500';
      case 'negotiation': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Active';
      case 'development': return 'In Development';
      case 'planning': return 'Planning';
      case 'research': return 'Research';
      case 'negotiation': return 'Negotiating';
      default: return 'Unknown';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'medium': return <Clock className="h-4 w-4 text-yellow-500" />;
      default: return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Globe className="h-8 w-8 text-primary" />
            Global Expansion Center
          </h1>
          <p className="text-muted-foreground">
            International growth and localization management
          </p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          Global Expansion
        </Badge>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Regions</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {regions.filter(r => r.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              of {regions.length} planned
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Languages Supported</CardTitle>
            <Languages className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {languages.filter(l => l.progress >= 80).length}
            </div>
            <p className="text-xs text-muted-foreground">
              {languages.length} total in development
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Partnerships</CardTitle>
            <Handshake className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {partnerships.filter(p => p.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              +1 in negotiation
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(complianceStandards.reduce((acc, c) => acc + c.progress, 0) / complianceStandards.length)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Average across regions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="regions" className="space-y-6">
        <TabsList>
          <TabsTrigger value="regions">Regional Expansion</TabsTrigger>
          <TabsTrigger value="localization">Localization</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="partnerships">Partnerships</TabsTrigger>
        </TabsList>

        <TabsContent value="regions" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {regions.map((region) => (
              <Card key={region.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{region.name}</CardTitle>
                    <Badge 
                      variant="secondary" 
                      className={`${getStatusColor(region.status)} text-white`}
                    >
                      {getStatusText(region.status)}
                    </Badge>
                  </div>
                  <CardDescription>
                    {region.countries.slice(0, 2).join(', ')}
                    {region.countries.length > 2 && ` +${region.countries.length - 2} more`}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Compliance</span>
                      <span>{region.compliance}%</span>
                    </div>
                    <Progress value={region.compliance} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Localization</span>
                      <span>{region.localization}%</span>
                    </div>
                    <Progress value={region.localization} className="h-2" />
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Partnerships</span>
                    <span>{region.partnerships} active</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="localization" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Languages */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Languages className="h-5 w-5 text-primary" />
                  <span>Language Support</span>
                </CardTitle>
                <CardDescription>
                  Multi-language support with RTL capabilities
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {languages.map((lang) => (
                  <div key={lang.code} className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{lang.name}</span>
                        {lang.native && <Badge variant="outline" className="text-xs">Native</Badge>}
                        {lang.rtl && <Badge variant="outline" className="text-xs">RTL</Badge>}
                      </div>
                      <span>{lang.progress}%</span>
                    </div>
                    <Progress value={lang.progress} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Currencies */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <DollarSign className="h-5 w-5 text-primary" />
                  <span>Currency Support</span>
                </CardTitle>
                <CardDescription>
                  Local payment methods and tax compliance
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {currencies.map((currency) => (
                  <div key={currency.code} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">{currency.symbol} {currency.name}</div>
                      <div className="text-sm text-muted-foreground">{currency.region}</div>
                    </div>
                    <Badge 
                      variant="secondary" 
                      className={`${getStatusColor(currency.status)} text-white`}
                    >
                      {getStatusText(currency.status)}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {complianceStandards.map((standard, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <CardTitle className="text-lg">{standard.name}</CardTitle>
                      {getPriorityIcon(standard.priority)}
                    </div>
                    <Badge 
                      variant="secondary" 
                      className={`${getStatusColor(standard.status)} text-white`}
                    >
                      {getStatusText(standard.status)}
                    </Badge>
                  </div>
                  <CardDescription>{standard.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Implementation Progress</span>
                      <span>{standard.progress}%</span>
                    </div>
                    <Progress value={standard.progress} className="h-2" />
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Priority</span>
                    <span className="capitalize">{standard.priority}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="partnerships" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {partnerships.map((partner, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{partner.name}</CardTitle>
                    <Badge 
                      variant="secondary" 
                      className={`${getStatusColor(partner.status)} text-white`}
                    >
                      {getStatusText(partner.status)}
                    </Badge>
                  </div>
                  <CardDescription>{partner.type} • {partner.region}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Revenue:</span>
                      <div className="font-medium">{partner.revenue}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Clients:</span>
                      <div className="font-medium">{partner.clients}</div>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full">
                    <Building2 className="h-4 w-4 mr-2" />
                    Manage Partnership
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default GlobalExpansionCenter;