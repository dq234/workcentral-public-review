// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Brain,
  Zap,
  Target,
  Shield,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  FileText,
  Globe,
  Users,
  Lightbulb,
  Rocket,
  ArrowRight,
  Sparkles,
  Bot,
  ChevronRight,
  Star,
  Gauge
} from 'lucide-react';
import AIService, { BusinessSetupAI, AIInsight } from '@/lib/ai/AIService';
import { BusinessFormationRequest } from '@/types/ai';
import { useLanguage } from '@/lib/i18n';
import { formatPrice } from '@/lib/currency';

interface AIBusinessSetupProps {
  userId: string;
  onSetupComplete?: (result: any) => void;
  className?: string;
}

export function AIBusinessSetup({ userId, onSetupComplete, className = '' }: AIBusinessSetupProps) {
  const { t } = useLanguage();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [formationRequest, setFormationRequest] = useState<BusinessFormationRequest>({
    businessName: '',
    businessType: 'startup',
    industry: '',
    primaryLocation: '',
    operatingLocations: [],
    expectedRevenue: 0,
    employeeCount: 1,
    businessModel: 'b2b',
    targetMarkets: [],
    riskTolerance: 'moderate',
    timeframe: 'within_month'
  });
  
  const [aiAnalysis, setAiAnalysis] = useState<BusinessSetupAI | null>(null);
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
  const [automationProgress, setAutomationProgress] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<any>({});

  useEffect(() => {
    if (analysisComplete && aiAnalysis) {
      generateAIInsights();
    }
  }, [analysisComplete, aiAnalysis]);

  const handleAnalyzeBusiness = async () => {
    setIsAnalyzing(true);
    setAutomationProgress(0);

    try {
      // Simulate AI analysis progress
      const progressInterval = setInterval(() => {
        setAutomationProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + Math.random() * 15;
        });
      }, 500);

      const analysis = await AIService.analyzeBusinessSetup({
        businessType: formationRequest.businessType,
        industry: formationRequest.industry,
        location: formationRequest.primaryLocation,
        expectedRevenue: formationRequest.expectedRevenue,
        employees: formationRequest.employeeCount,
        businessModel: formationRequest.businessModel,
        targetMarkets: formationRequest.targetMarkets
      });

      clearInterval(progressInterval);
      setAutomationProgress(100);
      setAiAnalysis(analysis);
      setAnalysisComplete(true);
    } catch (error) {
      console.error('AI Business Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateAIInsights = async () => {
    if (!aiAnalysis) return;

    const insights: AIInsight[] = [
      {
        id: 'setup_structure',
        type: 'recommendation',
        priority: 'high',
        title: 'Optimal Business Structure Identified',
        description: `AI analysis recommends ${aiAnalysis.suggestedStructure} structure for maximum tax efficiency and growth potential.`,
        impact: `Estimated $${aiAnalysis.taxOptimization.estimatedSavings.toLocaleString()} annual savings`,
        confidence: 92,
        actionRequired: true,
        estimatedValue: {
          financial: aiAnalysis.taxOptimization.estimatedSavings,
          timesSaved: 40,
          riskReduction: 25
        },
        metadata: { structure: aiAnalysis.suggestedStructure },
        createdAt: new Date()
      },
      {
        id: 'jurisdiction_optimization',
        type: 'optimization',
        priority: 'high',
        title: 'Strategic Jurisdiction Recommendation',
        description: `${aiAnalysis.jurisdictionRecommendation.primary} offers optimal regulatory environment for your business model.`,
        impact: aiAnalysis.jurisdictionRecommendation.reasoning,
        confidence: 88,
        actionRequired: true,
        metadata: { jurisdiction: aiAnalysis.jurisdictionRecommendation },
        createdAt: new Date()
      },
      {
        id: 'license_automation',
        type: 'automation',
        priority: 'medium',
        title: 'License Requirements Identified',
        description: `${aiAnalysis.requiredLicenses.length} licenses required. AI can automate ${aiAnalysis.requiredLicenses.filter(l => l.priority === 'required').length} critical applications.`,
        impact: 'Reduce formation time by 60% through automated processing',
        confidence: 95,
        actionRequired: false,
        metadata: { licenses: aiAnalysis.requiredLicenses },
        createdAt: new Date()
      }
    ];

    setAiInsights(insights);
  };

  const handleAutomateFormation = async () => {
    if (!aiAnalysis) return;

    try {
      const automationPlan = await AIService.automateBusinessFormation(aiAnalysis, {
        prioritizeSpeed: formationRequest.timeframe === 'immediate',
        maxCost: formationRequest.expectedRevenue * 0.1,
        riskTolerance: formationRequest.riskTolerance
      });

      if (onSetupComplete) {
        onSetupComplete({
          analysis: aiAnalysis,
          automationPlan,
          insights: aiInsights
        });
      }
    } catch (error) {
      console.error('Business formation automation failed:', error);
    }
  };

  const renderFormationStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Brain className="w-8 h-8 text-primary" />
                <h2 className="text-2xl font-bold">AI-Powered Business Formation</h2>
              </div>
              <p className="text-muted-foreground">
                Let our AI analyze your business requirements and create the optimal formation strategy
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Business Name</label>
                <Input
                  value={formationRequest.businessName}
                  onChange={(e) => setFormationRequest({...formationRequest, businessName: e.target.value})}
                  placeholder="Enter your business name"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Business Type</label>
                <Select 
                  value={formationRequest.businessType} 
                  onValueChange={(value: any) => setFormationRequest({...formationRequest, businessType: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="startup">Startup</SelectItem>
                    <SelectItem value="small_business">Small Business</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                    <SelectItem value="nonprofit">Non-Profit</SelectItem>
                    <SelectItem value="franchise">Franchise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Industry</label>
                <Input
                  value={formationRequest.industry}
                  onChange={(e) => setFormationRequest({...formationRequest, industry: e.target.value})}
                  placeholder="e.g., Technology, Healthcare, Retail"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Primary Location</label>
                <Input
                  value={formationRequest.primaryLocation}
                  onChange={(e) => setFormationRequest({...formationRequest, primaryLocation: e.target.value})}
                  placeholder="City, State/Country"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Expected Annual Revenue</label>
                <Input
                  type="number"
                  value={formationRequest.expectedRevenue}
                  onChange={(e) => setFormationRequest({...formationRequest, expectedRevenue: parseInt(e.target.value) || 0})}
                  placeholder="USD"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Employee Count</label>
                <Input
                  type="number"
                  value={formationRequest.employeeCount}
                  onChange={(e) => setFormationRequest({...formationRequest, employeeCount: parseInt(e.target.value) || 1})}
                  placeholder="Number of employees"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Business Model</label>
                <Select 
                  value={formationRequest.businessModel} 
                  onValueChange={(value: any) => setFormationRequest({...formationRequest, businessModel: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="b2b">B2B (Business to Business)</SelectItem>
                    <SelectItem value="b2c">B2C (Business to Consumer)</SelectItem>
                    <SelectItem value="b2b2c">B2B2C (Business to Business to Consumer)</SelectItem>
                    <SelectItem value="marketplace">Marketplace</SelectItem>
                    <SelectItem value="saas">SaaS (Software as a Service)</SelectItem>
                    <SelectItem value="ecommerce">E-commerce</SelectItem>
                    <SelectItem value="service">Service-based</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Formation Timeline</label>
                <Select 
                  value={formationRequest.timeframe} 
                  onValueChange={(value: any) => setFormationRequest({...formationRequest, timeframe: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediate">Immediate (1-7 days)</SelectItem>
                    <SelectItem value="within_month">Within a Month</SelectItem>
                    <SelectItem value="within_quarter">Within a Quarter</SelectItem>
                    <SelectItem value="within_year">Within a Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button 
              className="w-full" 
              size="lg"
              onClick={() => setCurrentStep(2)}
              disabled={!formationRequest.businessName || !formationRequest.industry}
            >
              Continue to AI Analysis
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Bot className="w-8 h-8 text-primary animate-pulse" />
                <h2 className="text-2xl font-bold">AI Business Analysis</h2>
              </div>
              <p className="text-muted-foreground">
                Our AI is analyzing your business requirements to create the optimal formation strategy
              </p>
            </div>

            {!isAnalyzing && !analysisComplete && (
              <Card className="border-2 border-primary/20">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Ready for AI Analysis</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Business structure optimization</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Jurisdiction analysis</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>License identification</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Tax optimization</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Compliance calendar</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Risk assessment</span>
                      </div>
                    </div>
                    <Button 
                      className="w-full" 
                      size="lg"
                      onClick={handleAnalyzeBusiness}
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Start AI Analysis
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {isAnalyzing && (
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Brain className="w-5 h-5 text-primary animate-pulse" />
                      <h3 className="font-semibold">AI Analysis in Progress</h3>
                    </div>
                    <Progress value={automationProgress} className="w-full" />
                    <div className="text-sm text-muted-foreground">
                      {automationProgress < 30 && "Analyzing business structure options..."}
                      {automationProgress >= 30 && automationProgress < 60 && "Evaluating jurisdictional advantages..."}
                      {automationProgress >= 60 && automationProgress < 90 && "Identifying licensing requirements..."}
                      {automationProgress >= 90 && "Generating optimization recommendations..."}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {analysisComplete && aiAnalysis && (
              <div className="space-y-4">
                <Card className="border-2 border-green-200 bg-green-50">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                      <h3 className="font-semibold text-green-800">AI Analysis Complete!</h3>
                    </div>
                    <p className="text-green-700 mb-4">
                      Our AI has analyzed your business and created an optimized formation strategy.
                    </p>
                    <Button 
                      className="w-full bg-green-600 hover:bg-green-700" 
                      onClick={() => setCurrentStep(3)}
                    >
                      View AI Recommendations
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">AI Formation Recommendations</h2>
              <p className="text-muted-foreground">
                Personalized business formation strategy based on AI analysis
              </p>
            </div>

            {aiAnalysis && (
              <Tabs defaultValue="structure" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="structure">Structure</TabsTrigger>
                  <TabsTrigger value="jurisdiction">Location</TabsTrigger>
                  <TabsTrigger value="licenses">Licenses</TabsTrigger>
                  <TabsTrigger value="timeline">Timeline</TabsTrigger>
                </TabsList>

                <TabsContent value="structure" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5" />
                        Recommended Business Structure
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-lg">{aiAnalysis.suggestedStructure}</h3>
                          <p className="text-muted-foreground">AI Confidence: 92%</p>
                        </div>
                        <Badge className="bg-primary text-white">Recommended</Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                          <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
                          <p className="font-semibold text-green-800">
                            ${aiAnalysis.taxOptimization.estimatedSavings.toLocaleString()}
                          </p>
                          <p className="text-sm text-green-600">Annual Tax Savings</p>
                        </div>
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                          <Shield className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                          <p className="font-semibold text-blue-800">Enhanced</p>
                          <p className="text-sm text-blue-600">Liability Protection</p>
                        </div>
                        <div className="text-center p-4 bg-purple-50 rounded-lg">
                          <TrendingUp className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                          <p className="font-semibold text-purple-800">Optimal</p>
                          <p className="text-sm text-purple-600">Growth Potential</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-medium">Tax Optimization Strategy:</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          {aiAnalysis.taxOptimization.recommendations.map((rec, index) => (
                            <li key={index}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="jurisdiction" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Globe className="w-5 h-5" />
                        Jurisdiction Recommendation
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-lg mb-2">Primary: {aiAnalysis.jurisdictionRecommendation.primary}</h3>
                        <p className="text-muted-foreground">{aiAnalysis.jurisdictionRecommendation.reasoning}</p>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Alternative Jurisdictions:</h4>
                        <div className="space-y-2">
                          {aiAnalysis.jurisdictionRecommendation.alternatives.map((alt, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                              <span>{alt}</span>
                              <Badge variant="outline">Alternative</Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="licenses" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        Required Licenses & Permits
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-64">
                        <div className="space-y-3">
                          {aiAnalysis.requiredLicenses.map((license, index) => (
                            <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                              <div className="flex-1">
                                <h4 className="font-medium">{license.name}</h4>
                                <p className="text-sm text-muted-foreground">{license.authority}</p>
                                <p className="text-sm">Timeframe: {license.timeframe}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold">${license.cost.toLocaleString()}</p>
                                <Badge 
                                  className={
                                    license.priority === 'required' ? 'bg-red-500' :
                                    license.priority === 'recommended' ? 'bg-yellow-500' :
                                    'bg-green-500'
                                  }
                                >
                                  {license.priority}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="timeline" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Clock className="w-5 h-5" />
                        Formation Timeline & Compliance Calendar
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-64">
                        <div className="space-y-3">
                          {aiAnalysis.complianceCalendar.map((item, index) => (
                            <div key={index} className="flex items-center gap-4 p-3 border rounded-lg">
                              <div className="w-2 h-2 bg-primary rounded-full"></div>
                              <div className="flex-1">
                                <h4 className="font-medium">{item.task}</h4>
                                <p className="text-sm text-muted-foreground">{item.authority}</p>
                                <p className="text-sm text-red-600">{item.penalty}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-medium">
                                  {new Date(item.dueDate).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            )}

            <Card className="border-2 border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg">Ready to Automate Formation?</h3>
                    <p className="text-muted-foreground">AI can automate 80% of the formation process</p>
                  </div>
                  <Rocket className="w-8 h-8 text-primary" />
                </div>
                
                <div className="grid grid-cols-3 gap-4 mb-6 text-sm">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <p className="font-medium">60% Faster</p>
                    <p className="text-green-600">Formation Time</p>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <DollarSign className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                    <p className="font-medium">40% Lower</p>
                    <p className="text-blue-600">Formation Cost</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <Shield className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                    <p className="font-medium">99% Accurate</p>
                    <p className="text-purple-600">Compliance</p>
                  </div>
                </div>

                <Button 
                  className="w-full" 
                  size="lg"
                  onClick={handleAutomateFormation}
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Start Automated Formation
                </Button>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`w-full max-w-4xl mx-auto space-y-6 ${className}`}>
      {/* Progress Indicator */}
      <div className="flex items-center justify-center gap-4 mb-8">
        {[1, 2, 3].map((step) => (
          <div key={step} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              currentStep >= step ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
            }`}>
              {step}
            </div>
            {step < 3 && (
              <ChevronRight className={`w-4 h-4 ${
                currentStep > step ? 'text-primary' : 'text-muted-foreground'
              }`} />
            )}
          </div>
        ))}
      </div>

      {/* AI Insights Panel */}
      {aiInsights.length > 0 && (
        <Card className="border-2 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-blue-600" />
              AI Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {aiInsights.slice(0, 2).map((insight) => (
                <div key={insight.id} className="flex items-start gap-3 p-3 bg-white rounded-lg">
                  <div className="p-1 bg-blue-100 rounded">
                    <Star className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">{insight.title}</h4>
                    <p className="text-xs text-muted-foreground">{insight.impact}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {insight.confidence}% confidence
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-8">
          {renderFormationStep()}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button 
          variant="outline" 
          onClick={() => currentStep > 1 && setCurrentStep(currentStep - 1)}
          disabled={currentStep === 1}
        >
          Previous Step
        </Button>
        <div className="text-sm text-muted-foreground">
          Step {currentStep} of 3
        </div>
      </div>
    </div>
  );
}

export default AIBusinessSetup;