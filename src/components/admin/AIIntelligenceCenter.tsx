import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';
import { copy } from '@/lib/ux/copy';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain, 
  TrendingUp, 
  Target, 
  Zap, 
  BarChart3, 
  Users, 
  DollarSign, 
  Shield,
  Search,
  MessageSquare,
  Settings,
  Play,
  Pause,
  RefreshCw
} from 'lucide-react';

const AIIntelligenceCenter = () => {
  const [activeModels, setActiveModels] = useState({
    churn_prediction: true,
    pricing_optimization: false,
    resource_allocation: true,
    fraud_detection: true
  });

  const aiFeatures = [
    {
      id: 'predictive_analytics',
      name: 'Predictive Analytics',
      description: 'Forecast business trends and user behavior patterns',
      icon: TrendingUp,
      status: 'active',
      accuracy: 87,
      predictions: 1247,
      category: 'Analytics'
    },
    {
      id: 'smart_recommendations',
      name: 'Smart Recommendations',
      description: 'Automated service suggestions and optimization tips',
      icon: Target,
      status: 'active',
      accuracy: 92,
      predictions: 856,
      category: 'Recommendations'
    },
    {
      id: 'nlp_search',
      name: 'NLP Search & Analysis',
      description: 'AI-powered search and document analysis',
      icon: Search,
      status: 'development',
      accuracy: 0,
      predictions: 0,
      category: 'NLP'
    },
    {
      id: 'workflow_automation',
      name: 'Intelligent Workflow Automation',
      description: 'Smart task routing and auto-responses',
      icon: Zap,
      status: 'development',
      accuracy: 0,
      predictions: 0,
      category: 'Automation'
    }
  ];

  const mlModels = [
    {
      id: 'churn_prediction',
      name: 'Customer Churn Prediction',
      description: 'Identify customers at risk of leaving',
      icon: Users,
      accuracy: 84.5,
      lastTrained: '2024-01-10',
      status: 'active',
      predictions: 156
    },
    {
      id: 'pricing_optimization',
      name: 'Dynamic Pricing Optimization',
      description: 'Optimize pricing based on demand and competition',
      icon: DollarSign,
      accuracy: 91.2,
      lastTrained: '2024-01-08',
      status: 'inactive',
      predictions: 0
    },
    {
      id: 'resource_allocation',
      name: 'Resource Allocation Algorithms',
      description: 'Optimize resource distribution and scheduling',
      icon: BarChart3,
      accuracy: 88.7,
      lastTrained: '2024-01-12',
      status: 'active',
      predictions: 89
    },
    {
      id: 'fraud_detection',
      name: 'Fraud Detection System',
      description: 'Detect and prevent fraudulent activities',
      icon: Shield,
      accuracy: 96.3,
      lastTrained: '2024-01-11',
      status: 'active',
      predictions: 23
    }
  ];

  const businessIntelligence = [
    {
      name: 'Advanced Analytics Dashboard',
      description: 'Real-time insights with predictive overlays',
      status: 'active',
      users: 45
    },
    {
      name: 'Custom Report Builder',
      description: 'AI-assisted report generation',
      status: 'development',
      users: 0
    },
    {
      name: 'Automated Insights',
      description: 'Daily AI-generated business insights',
      status: 'active',
      users: 78
    }
  ];

  const toggleModel = (modelId: string) => {
    setActiveModels(prev => ({
      ...prev,
      [modelId]: !prev[modelId]
    }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'development': return 'bg-yellow-500';
      case 'inactive': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Active';
      case 'development': return 'In Development';
      case 'inactive': return 'Inactive';
      default: return 'Unknown';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Brain className="h-8 w-8 text-primary" />
            AI Intelligence Center
          </h1>
          <p className="text-muted-foreground">
            Smart automation and predictive analytics for WorkCentral
          </p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          AI/ML Suite
        </Badge>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active AI Features</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {aiFeatures.filter(f => f.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              +2 in development
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ML Models Running</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Object.values(activeModels).filter(Boolean).length}
            </div>
            <p className="text-xs text-muted-foreground">
              of {mlModels.length} available
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Predictions Today</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2,371</div>
            <p className="text-xs text-muted-foreground">
              +23% from yesterday
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Accuracy</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">89.7%</div>
            <p className="text-xs text-muted-foreground">
              Across all models
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="features" className="space-y-6">
        <TabsList>
          <TabsTrigger value="features">AI Features</TabsTrigger>
          <TabsTrigger value="models">ML Models</TabsTrigger>
          <TabsTrigger value="bi">Business Intelligence</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
        </TabsList>

        <TabsContent value="features" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {aiFeatures.map((feature) => {
              const IconComponent = feature.icon;
              return (
                <Card key={feature.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <IconComponent className="h-5 w-5 text-primary" />
                        <CardTitle className="text-lg">{feature.name}</CardTitle>
                      </div>
                      <Badge 
                        variant="secondary" 
                        className={`${getStatusColor(feature.status)} text-white`}
                      >
                        {getStatusText(feature.status)}
                      </Badge>
                    </div>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Accuracy</span>
                        <span>{feature.accuracy}%</span>
                      </div>
                      <Progress value={feature.accuracy} className="h-2" />
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Category: {feature.category}</span>
                      <span>{feature.predictions} predictions</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="models" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mlModels.map((model) => {
              const IconComponent = model.icon;
              const isActive = activeModels[model.id as keyof typeof activeModels];
              
              return (
                <Card key={model.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <IconComponent className="h-5 w-5 text-primary" />
                        <CardTitle className="text-lg">{model.name}</CardTitle>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleModel(model.id)}
                        className="flex items-center space-x-1"
                      >
                        {isActive ? (
                          <>
                            <Pause className="h-3 w-3" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3 w-3" />
                            <span>Start</span>
                          </>
                        )}
                      </Button>
                    </div>
                    <CardDescription>{model.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Accuracy</span>
                        <span>{model.accuracy}%</span>
                      </div>
                      <Progress value={model.accuracy} className="h-2" />
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Last Trained:</span>
                        <div className="font-medium">{model.lastTrained}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Predictions:</span>
                        <div className="font-medium">{model.predictions}</div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Retrain
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="bi" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {businessIntelligence.map((item, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">{item.name}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <Badge 
                      variant="secondary" 
                      className={`${getStatusColor(item.status)} text-white`}
                    >
                      {getStatusText(item.status)}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {item.users} users
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="automation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-primary" />
                <span>Intelligent Workflow Automation</span>
              </CardTitle>
              <CardDescription>
                Configure smart task routing and auto-responses
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <GovernedDisclosure icon={MessageSquare} moduleName="Intelligent Workflow Automation" variant="earlyAccess" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AIIntelligenceCenter;