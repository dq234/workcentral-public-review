import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Brain,
  Target,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Users,
  Building,
  DollarSign,
  Activity,
  Zap,
  Star,
  Eye,
  MessageSquare,
  BarChart3
} from 'lucide-react';
import AIService, { LeadAIScore } from '@/lib/ai/AIService';
import { toast } from 'sonner';

interface EnhancedAILeadScoringProps {
  leadId?: string;
  onScoreUpdate?: (score: LeadAIScore) => void;
  className?: string;
}

export default function EnhancedAILeadScoring({ 
  leadId, 
  onScoreUpdate, 
  className = "" 
}: EnhancedAILeadScoringProps) {
  const [leadData, setLeadData] = useState({
    name: '',
    company: '',
    companySize: '',
    industry: '',
    budget: '',
    timeframe: '',
    engagementScore: 0,
    hasBudget: false,
    decisionMaker: false,
    competitorPresence: '',
    painPoints: '',
    demographics: {
      location: '',
      employees: '',
      revenue: ''
    }
  });
  
  const [aiScore, setAiScore] = useState<LeadAIScore | null>(null);
  const [loading, setLoading] = useState(false);
  const [historicalData] = useState([]);
  const [scoringHistory, setScoringHistory] = useState<any[]>([]);

  useEffect(() => {
    if (leadId) {
      loadLeadData(leadId);
    }
  }, [leadId]);

  const loadLeadData = async (id: string) => {
    // Mock lead data loading
    setLeadData({
      name: 'Sarah Johnson',
      company: 'TechCorp Solutions',
      companySize: 'enterprise',
      industry: 'technology',
      budget: '500000',
      timeframe: '3_months',
      engagementScore: 85,
      hasBudget: true,
      decisionMaker: true,
      competitorPresence: 'medium',
      painPoints: 'Manual processes, scalability issues',
      demographics: {
        location: 'San Francisco, CA',
        employees: '500+',
        revenue: '$50M+'
      }
    });
  };

  const calculateLeadScore = async () => {
    try {
      setLoading(true);
      
      const enhancedLeadData = {
        ...leadData,
        id: leadId || 'temp_lead',
        // Add behavioral scoring factors
        websiteVisits: Math.floor(Math.random() * 20) + 5,
        emailEngagement: Math.random() * 100,
        contentDownloads: Math.floor(Math.random() * 10),
        socialEngagement: Math.random() * 100,
        referralSource: 'website',
        lastActivity: new Date().toISOString()
      };

      const score = await AIService.enhancedLeadScoring(enhancedLeadData, historicalData);
      setAiScore(score);
      
      // Add to scoring history
      const historyEntry = {
        timestamp: new Date().toISOString(),
        score: score.totalScore,
        confidence: score.confidenceLevel,
        factors: score.scoringFactors.length
      };
      setScoringHistory(prev => [historyEntry, ...prev.slice(0, 9)]);

      if (onScoreUpdate) {
        onScoreUpdate(score);
      }

      toast.success(`Lead scored: ${score.totalScore}/100 with ${(score.confidenceLevel * 100).toFixed(0)}% confidence`);
    } catch (error) {
      console.error('Lead scoring failed:', error);
      toast.error('Failed to calculate lead score');
    } finally {
      setLoading(false);
    }
  };

  const updateLeadField = (field: string, value: any) => {
    setLeadData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const updateDemographics = (field: string, value: string) => {
    setLeadData(prev => ({
      ...prev,
      demographics: {
        ...prev.demographics,
        [field]: value
      }
    }));
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return { label: 'Hot Lead', variant: 'default' as const };
    if (score >= 60) return { label: 'Warm Lead', variant: 'secondary' as const };
    if (score >= 40) return { label: 'Cool Lead', variant: 'outline' as const };
    return { label: 'Cold Lead', variant: 'destructive' as const };
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Brain className="w-6 h-6 mr-2 text-blue-600" />
            AI Lead Scoring Engine
          </h2>
          <p className="text-gray-600 mt-1">Advanced machine learning lead qualification</p>
        </div>
        <Button onClick={calculateLeadScore} disabled={loading} size="lg">
          <Target className="w-4 h-4 mr-2" />
          {loading ? 'Analyzing...' : 'Calculate AI Score'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lead Input Form */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Lead Information</CardTitle>
              <CardDescription>Enter or update lead details for AI analysis</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Lead Name</Label>
                  <Input
                    id="name"
                    value={leadData.name}
                    onChange={(e) => updateLeadField('name', e.target.value)}
                    placeholder="Full name"
                  />
                </div>
                <div>
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    value={leadData.company}
                    onChange={(e) => updateLeadField('company', e.target.value)}
                    placeholder="Company name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Company Size</Label>
                  <Select value={leadData.companySize} onValueChange={(value) => updateLeadField('companySize', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="startup">Startup (1-10)</SelectItem>
                      <SelectItem value="small">Small (11-50)</SelectItem>
                      <SelectItem value="mid-market">Mid-market (51-500)</SelectItem>
                      <SelectItem value="enterprise">Enterprise (500+)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Industry</Label>
                  <Select value={leadData.industry} onValueChange={(value) => updateLeadField('industry', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select industry" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="technology">Technology</SelectItem>
                      <SelectItem value="finance">Finance</SelectItem>
                      <SelectItem value="healthcare">Healthcare</SelectItem>
                      <SelectItem value="manufacturing">Manufacturing</SelectItem>
                      <SelectItem value="retail">Retail</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Budget Range</Label>
                <Input
                  value={leadData.budget}
                  onChange={(e) => updateLeadField('budget', e.target.value)}
                  placeholder="Expected budget"
                />
              </div>

              <div>
                <Label>Decision Timeline</Label>
                <Select value={leadData.timeframe} onValueChange={(value) => updateLeadField('timeframe', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select timeframe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediate">Immediate (&lt; 1 month)</SelectItem>
                    <SelectItem value="3_months">Short-term (1-3 months)</SelectItem>
                    <SelectItem value="6_months">Medium-term (3-6 months)</SelectItem>
                    <SelectItem value="12_months">Long-term (6+ months)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Engagement Score</Label>
                <div className="flex items-center space-x-3">
                  <Progress value={leadData.engagementScore} className="flex-1" />
                  <span className="text-sm font-medium w-12">{leadData.engagementScore}%</span>
                </div>
                <Input
                  type="range"
                  min="0"
                  max="100"
                  value={leadData.engagementScore}
                  onChange={(e) => updateLeadField('engagementScore', parseInt(e.target.value))}
                  className="mt-2"
                />
              </div>

              <div className="flex items-center space-x-6">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={leadData.hasBudget}
                    onChange={(e) => updateLeadField('hasBudget', e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm">Has Budget</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={leadData.decisionMaker}
                    onChange={(e) => updateLeadField('decisionMaker', e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm">Decision Maker</span>
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Scoring History */}
          {scoringHistory.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="w-5 h-5 mr-2" />
                  Scoring History
                </CardTitle>
                <CardDescription>Track lead score changes over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {scoringHistory.slice(0, 5).map((entry, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div className="text-sm text-gray-600">
                        {new Date(entry.timestamp).toLocaleString()}
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-sm font-medium px-2 py-1 rounded ${getScoreColor(entry.score)}`}>
                          {entry.score}
                        </span>
                        <span className="text-xs text-gray-500">
                          {(entry.confidence * 100).toFixed(0)}% conf
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* AI Score Results */}
        <div className="space-y-6">
          {aiScore && (
            <>
              {/* Score Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center">
                      <Star className="w-5 h-5 mr-2 text-yellow-500" />
                      AI Lead Score
                    </span>
                    <Badge {...getScoreBadge(aiScore.totalScore)}>
                      {getScoreBadge(aiScore.totalScore).label}
                    </Badge>
                  </CardTitle>
                  <CardDescription>
                    Machine learning analysis with {(aiScore.confidenceLevel * 100).toFixed(0)}% confidence
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center space-y-4">
                    <div className="relative">
                      <div className={`text-6xl font-bold ${getScoreColor(aiScore.totalScore).split(' ')[0]}`}>
                        {aiScore.totalScore}
                      </div>
                      <div className="text-sm text-gray-500">out of 100</div>
                    </div>
                    <Progress value={aiScore.totalScore} className="w-full h-3" />
                    
                    <div className="grid grid-cols-2 gap-4 mt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {(aiScore.conversionProbability * 100).toFixed(0)}%
                        </div>
                        <div className="text-sm text-gray-600">Conversion Probability</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {(aiScore.confidenceLevel * 100).toFixed(0)}%
                        </div>
                        <div className="text-sm text-gray-600">AI Confidence</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Scoring Factors */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2" />
                    Scoring Factors
                  </CardTitle>
                  <CardDescription>Key factors contributing to the lead score</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {aiScore.scoringFactors.map((factor, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{factor.factor}</span>
                          <span className="text-sm font-bold text-blue-600">+{factor.impact}</span>
                        </div>
                        <Progress value={factor.impact} className="h-2" />
                        <p className="text-xs text-gray-600">{factor.reasoning}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Buying Signals */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Zap className="w-5 h-5 mr-2 text-orange-500" />
                    Buying Signals
                  </CardTitle>
                  <CardDescription>AI-detected purchase intent indicators</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {aiScore.buyingSignals.map((signal, index) => (
                      <div key={index} className="flex items-center space-x-2 p-2 bg-green-50 rounded">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-sm">{signal}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recommended Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Target className="w-5 h-5 mr-2 text-purple-500" />
                    Recommended Actions
                  </CardTitle>
                  <CardDescription>AI-suggested next steps for this lead</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {aiScore.recommendedActions.map((action, index) => (
                      <Alert key={index} className="border-blue-200">
                        <AlertCircle className="h-4 w-4 text-blue-600" />
                        <AlertDescription className="text-sm">
                          {action}
                        </AlertDescription>
                      </Alert>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Competitor Analysis */}
              {aiScore.competitorAnalysis && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Users className="w-5 h-5 mr-2 text-red-500" />
                      Competitive Landscape
                    </CardTitle>
                    <CardDescription>AI analysis of competitive factors</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <span className="text-sm font-medium">Identified Competitors:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {aiScore.competitorAnalysis.competitorsIdentified.map((comp, index) => (
                            <Badge key={index} variant="outline">{comp}</Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Threat Level:</span>
                        <Badge 
                          variant={aiScore.competitorAnalysis.competitiveThreats === 'high' ? 'destructive' : 'secondary'}
                          className="ml-2"
                        >
                          {aiScore.competitorAnalysis.competitiveThreats}
                        </Badge>
                      </div>
                      <Alert>
                        <TrendingUp className="h-4 w-4" />
                        <AlertDescription>
                          <strong>Winning Strategy:</strong> {aiScore.competitorAnalysis.winningStrategy}
                        </AlertDescription>
                      </Alert>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {!aiScore && (
            <Card>
              <CardContent className="p-8 text-center">
                <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Ready for AI Analysis</h3>
                <p className="text-gray-600 mb-4">
                  Fill in the lead details and click "Calculate AI Score" to get comprehensive lead intelligence
                </p>
                <Button onClick={calculateLeadScore} disabled={loading}>
                  <Target className="w-4 h-4 mr-2" />
                  Start AI Analysis
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}