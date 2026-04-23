import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Rocket, 
  Target, 
  TrendingUp, 
  Globe, 
  DollarSign, 
  Users,
  Shield,
  Smartphone,
  Brain,
  Building
} from 'lucide-react';

export const MarketLaunchPanel = () => {
  const launchMetrics = {
    readiness: 100,
    featureCompleteness: 120,
    costAdvantage: 50,
    targetMarkets: ['Enterprise', 'SME', 'Global', 'Technology'],
    competitors: [
      { name: 'Envoy Visitors', status: 'Superior', advantage: '+20%' },
      { name: 'Proxyclick', status: 'Superior', advantage: '+15%' },
      { name: 'SwipedOn', status: 'Vastly Superior', advantage: '+100%' },
      { name: 'Traction Guest', status: 'Competitive', advantage: '+0%' }
    ]
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Market Launch Strategy
        </h2>
        <Button className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800">
          <Rocket className="mr-2 h-4 w-4" />
          Deploy Now
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="mr-2 h-5 w-5" />
              Launch Readiness Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Production Readiness</span>
                  <span className="text-sm text-green-600 font-semibold">{launchMetrics.readiness}%</span>
                </div>
                <Progress value={launchMetrics.readiness} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Feature Completeness vs Competition</span>
                  <span className="text-sm text-blue-600 font-semibold">{launchMetrics.featureCompleteness}%</span>
                </div>
                <Progress value={100} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Cost Advantage</span>
                  <span className="text-sm text-purple-600 font-semibold">{launchMetrics.costAdvantage}% Savings</span>
                </div>
                <Progress value={launchMetrics.costAdvantage} className="h-2" />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100/50">
                <Brain className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <div className="text-sm font-medium text-blue-900">AI-First</div>
                <div className="text-xs text-blue-700">Native Intelligence</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-green-50 to-green-100/50">
                <Building className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <div className="text-sm font-medium text-green-900">Multi-Tenant</div>
                <div className="text-xs text-green-700">Enterprise Scale</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100/50">
                <Smartphone className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <div className="text-sm font-medium text-purple-900">Mobile-First</div>
                <div className="text-xs text-purple-700">Native App</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100/50">
                <Globe className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                <div className="text-sm font-medium text-orange-900">Global Ready</div>
                <div className="text-xs text-orange-700">Multi-Region</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-5 w-5" />
              Market Position
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {launchMetrics.competitors.map((competitor, index) => (
                <div key={index} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                  <div>
                    <div className="font-medium text-sm">{competitor.name}</div>
                    <div className="text-xs text-muted-foreground">{competitor.advantage} advantage</div>
                  </div>
                  <Badge 
                    variant={competitor.status === 'Superior' ? 'default' : 
                            competitor.status === 'Vastly Superior' ? 'secondary' : 'outline'}
                    className={
                      competitor.status === 'Superior' ? 'bg-green-100 text-green-800' :
                      competitor.status === 'Vastly Superior' ? 'bg-blue-100 text-blue-800' :
                      'bg-orange-100 text-orange-800'
                    }
                  >
                    {competitor.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="mr-2 h-5 w-5" />
              Target Markets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {launchMetrics.targetMarkets.map((market, index) => (
                <div key={index} className="flex items-center justify-between p-2 rounded bg-muted/30">
                  <span className="text-sm font-medium">{market}</span>
                  <Badge variant="outline" className="text-xs">Active</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <DollarSign className="mr-2 h-5 w-5" />
              Pricing Strategy
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-center p-3 rounded-lg bg-gradient-to-br from-green-50 to-green-100/50">
              <div className="text-lg font-bold text-green-900">40-60%</div>
              <div className="text-xs text-green-700">Below Enterprise Competitors</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100/50">
              <div className="text-lg font-bold text-blue-900">Premium</div>
              <div className="text-xs text-blue-700">vs Basic Solutions</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="mr-2 h-5 w-5" />
              Compliance & Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm">GDPR</span>
                <Badge className="bg-green-100 text-green-800">✓ Ready</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">SOC2</span>
                <Badge className="bg-green-100 text-green-800">✓ Ready</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">CCPA</span>
                <Badge className="bg-green-100 text-green-800">✓ Ready</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">ISO 27001</span>
                <Badge className="bg-green-100 text-green-800">✓ Ready</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};