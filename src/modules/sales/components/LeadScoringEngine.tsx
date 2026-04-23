import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { 
  Brain,
  Target,
  TrendingUp,
  Settings,
  Plus,
  Edit,
  Trash2,
  RefreshCw,
  BarChart3,
  Users,
  Building,
  Mail,
  Globe
} from 'lucide-react';
import { useSimpleLeadScoring } from '../hooks/useSimpleLeadScoring';
import { useSalesPipeline } from '../hooks/useSalesPipeline';
import { SimpleLeadScoringRule } from '../hooks/useSimpleLeadScoring';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const LeadScoringEngine: React.FC = () => {
  const { 
    scoringRules, 
    loading, 
    createScoringRule, 
    updateScoringRule, 
    deleteScoringRule,
    calculateLeadScore,
    bulkCalculateScores
  } = useSimpleLeadScoring();
  
  const { leads } = useSalesPipeline();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewRuleDialog, setShowNewRuleDialog] = useState(false);
  const [editingRule, setEditingRule] = useState<SimpleLeadScoringRule | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Calculate scoring analytics
  const totalRules = scoringRules.length;
  const activeRules = scoringRules.filter(rule => rule.is_active).length;
  const avgLeadScore = leads.length > 0 ? leads.reduce((sum, lead) => sum + lead.score, 0) / leads.length : 0;
  const highScoreLeads = leads.filter(lead => lead.score >= 80).length;
  const scoredLeads = leads.filter(lead => lead.score > 0).length;

  const handleCreateRule = async (ruleData: any) => {
    try {
      createScoringRule(ruleData);
      setShowNewRuleDialog(false);
      toast({
        title: "Scoring Rule Created",
        description: "New lead scoring rule has been added.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create scoring rule. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateRule = async (id: string, updates: any) => {
    try {
      updateScoringRule(id, updates);
      setEditingRule(null);
      toast({
        title: "Rule Updated",
        description: "Scoring rule has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update scoring rule. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteRule = async (id: string) => {
    try {
      deleteScoringRule(id);
      toast({
        title: "Rule Deleted",
        description: "Scoring rule has been removed.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete scoring rule. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleToggleRule = async (rule: any) => {
    handleUpdateRule(rule.id, { is_active: !rule.is_active });
  };

  const handleBulkCalculate = async () => {
    try {
      setIsCalculating(true);
      const result = await bulkCalculateScores([]);
      toast({
        title: "Scores Calculated",
        description: `Updated scores for ${result.count} leads.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to calculate scores. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCalculating(false);
    }
  };

  const getFactorTypeIcon = (type: string) => {
    const icons: Record<string, any> = {
      'company_size': Building,
      'engagement_level': BarChart3,
      'source': Globe,
      'industry': Building,
      'email_domain': Mail,
      'demographics': Users,
    };
    return icons[type] || Target;
  };

  const getFactorTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'company_size': 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
      'engagement_level': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
      'source': 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300',
      'industry': 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300',
      'email_domain': 'bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-300',
      'demographics': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
    };
    return colors[type] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
  };

  const getRuleTemplates = () => [
    {
      factor_name: 'Enterprise Company Size',
      factor_type: 'company_size',
      weight: 1.5,
      conditions: { value: 'enterprise' },
      points: 30,
      description: 'High points for enterprise-level companies'
    },
    {
      factor_name: 'High Engagement Score',
      factor_type: 'engagement_level',
      weight: 2.0,
      conditions: { min_interactions: 5 },
      points: 25,
      description: 'Reward leads with multiple touchpoints'
    },
    {
      factor_name: 'Premium Email Domain',
      factor_type: 'email_domain',
      weight: 1.0,
      conditions: { domains: ['@microsoft.com', '@google.com', '@apple.com'] },
      points: 20,
      description: 'High-value company email domains'
    },
    {
      factor_name: 'Website Direct Traffic',
      factor_type: 'source',
      weight: 1.2,
      conditions: { value: 'website' },
      points: 15,
      description: 'Direct website visitors show intent'
    },
    {
      factor_name: 'Technology Industry',
      factor_type: 'industry',
      weight: 1.3,
      conditions: { value: 'technology' },
      points: 18,
      description: 'Technology companies are ideal customers'
    }
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <div className="animate-pulse space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-8 bg-muted rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
            Lead Scoring Engine
          </h1>
          <p className="text-muted-foreground">
            AI-powered lead qualification and intelligent scoring algorithms
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleBulkCalculate}
            disabled={isCalculating}
          >
            <RefreshCw className={cn("w-4 h-4 mr-2", isCalculating && "animate-spin")} />
            Recalculate All Scores
          </Button>
          <Dialog open={showNewRuleDialog} onOpenChange={setShowNewRuleDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Scoring Rule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Scoring Rule</DialogTitle>
              </DialogHeader>
              <ScoringRuleForm 
                onSubmit={handleCreateRule} 
                templates={getRuleTemplates()}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Settings className="h-4 w-4 text-muted-foreground" />
              <div className="ml-2">
                <p className="text-xs font-medium text-muted-foreground">Total Rules</p>
                <p className="text-2xl font-bold">{totalRules}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Target className="h-4 w-4 text-muted-foreground" />
              <div className="ml-2">
                <p className="text-xs font-medium text-muted-foreground">Active Rules</p>
                <p className="text-2xl font-bold">{activeRules}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
              <div className="ml-2">
                <p className="text-xs font-medium text-muted-foreground">Avg Score</p>
                <p className="text-2xl font-bold">{avgLeadScore.toFixed(0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <div className="ml-2">
                <p className="text-xs font-medium text-muted-foreground">High Score Leads</p>
                <p className="text-2xl font-bold">{highScoreLeads}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Users className="h-4 w-4 text-muted-foreground" />
              <div className="ml-2">
                <p className="text-xs font-medium text-muted-foreground">Scored Leads</p>
                <p className="text-2xl font-bold">{scoredLeads}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scoring Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="rules">Scoring Rules ({totalRules})</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Score Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Score Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { range: '90-100', label: 'Excellent (90-100)', color: 'bg-green-500' },
                    { range: '80-89', label: 'Good (80-89)', color: 'bg-blue-500' },
                    { range: '60-79', label: 'Fair (60-79)', color: 'bg-yellow-500' },
                    { range: '40-59', label: 'Poor (40-59)', color: 'bg-orange-500' },
                    { range: '0-39', label: 'Very Poor (0-39)', color: 'bg-red-500' },
                  ].map((bucket) => {
                    const [min, max] = bucket.range.split('-').map(Number);
                    const count = leads.filter(lead => lead.score >= min && lead.score <= max).length;
                    const percentage = leads.length > 0 ? (count / leads.length) * 100 : 0;
                    
                    return (
                      <div key={bucket.range} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">{bucket.label}</span>
                          <span className="text-sm text-muted-foreground">
                            {count} leads ({percentage.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                          <div 
                            className={cn("h-2 rounded-full", bucket.color)}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Scoring Rule Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {scoringRules.slice(0, 5).map((rule) => (
                    <div key={rule.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={cn("p-2 rounded-lg", getFactorTypeColor(rule.factor_type))}>
                        {React.createElement(getFactorTypeIcon(rule.factor_type), { className: "w-4 h-4" })}
                        </div>
                        <div>
                          <p className="font-medium">{rule.factor_name}</p>
                          <p className="text-sm text-muted-foreground">
                            {rule.points} points • Weight: {rule.weight}x
                          </p>
                        </div>
                      </div>
                      <Switch 
                        checked={rule.is_active}
                        onCheckedChange={() => handleToggleRule(rule)}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="rules" className="space-y-6">
          {/* Scoring Rules List */}
          <div className="grid grid-cols-1 gap-4">
            {scoringRules.map((rule) => (
              <Card key={rule.id} className={cn(
                "transition-all duration-200",
                rule.is_active ? "border-primary/20" : "opacity-60"
              )}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={cn("p-3 rounded-lg", getFactorTypeColor(rule.factor_type))}>
                        {React.createElement(getFactorTypeIcon(rule.factor_type), { className: "w-5 h-5" })}
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{rule.factor_name}</h3>
                          {!rule.is_active && (
                            <Badge variant="secondary">Inactive</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>Type: {rule.factor_type}</span>
                          <span>Points: {rule.points}</span>
                          <span>Weight: {rule.weight}x</span>
                        </div>
                        <div className="text-sm">
                          <span className="font-medium">Conditions: </span>
                          <code className="bg-muted px-2 py-1 rounded text-xs">
                            {JSON.stringify(rule.conditions)}
                          </code>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch 
                        checked={rule.is_active}
                        onCheckedChange={() => handleToggleRule(rule)}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingRule(rule)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteRule(rule.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {scoringRules.length === 0 && (
              <Card>
                <CardContent className="pt-6 text-center">
                  <Brain className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Scoring Rules Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first scoring rule to start automatically qualifying leads.
                  </p>
                  <Button onClick={() => setShowNewRuleDialog(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Rule
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Analytics Dashboard */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Scoring Effectiveness</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Conversion Rate (Score 80+)</span>
                    <span className="font-bold">
                      {highScoreLeads > 0 ? '85%' : '0%'}
                    </span>
                  </div>
                  <Progress value={highScoreLeads > 0 ? 85 : 0} className="h-2" />
                  
                  <div className="flex justify-between items-center">
                    <span>Conversion Rate (Score 60-79)</span>
                    <span className="font-bold">45%</span>
                  </div>
                  <Progress value={45} className="h-2" />
                  
                  <div className="flex justify-between items-center">
                    <span>Conversion Rate (Score &lt;60)</span>
                    <span className="font-bold">12%</span>
                  </div>
                  <Progress value={12} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Performing Rules</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {scoringRules
                    .filter(rule => rule.is_active)
                    .sort((a, b) => (b.points * b.weight) - (a.points * a.weight))
                    .slice(0, 5)
                    .map((rule, index) => (
                      <div key={rule.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">#{index + 1}</span>
                          <span className="text-sm">{rule.factor_name}</span>
                        </div>
                        <Badge variant="outline">
                          {Math.round(rule.points * rule.weight)} pts
                        </Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Edit Rule Dialog */}
      {editingRule && (
        <Dialog open={!!editingRule} onOpenChange={() => setEditingRule(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Scoring Rule</DialogTitle>
            </DialogHeader>
            <ScoringRuleForm 
              rule={editingRule}
              onSubmit={(data) => handleUpdateRule(editingRule.id, data)}
              templates={getRuleTemplates()}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

// Scoring Rule Form Component
const ScoringRuleForm: React.FC<{
  rule?: SimpleLeadScoringRule;
  onSubmit: (data: any) => void;
  templates: any[];
}> = ({ rule, onSubmit, templates }) => {
  const [formData, setFormData] = useState({
    factor_name: rule?.factor_name || '',
    factor_type: rule?.factor_type || 'company_size',
    weight: rule?.weight || 1.0,
    points: rule?.points || 10,
    conditions: rule?.conditions || {},
    is_active: rule?.is_active ?? true,
  });

  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [conditionsJson, setConditionsJson] = useState(
    JSON.stringify(formData.conditions, null, 2)
  );

  const handleTemplateSelect = (templateIndex: string) => {
    if (templateIndex && templateIndex !== 'custom') {
      const template = templates[parseInt(templateIndex)];
      setFormData({
        ...formData,
        factor_name: template.factor_name,
        factor_type: template.factor_type,
        weight: template.weight,
        points: template.points,
        conditions: template.conditions,
      });
      setConditionsJson(JSON.stringify(template.conditions, null, 2));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const conditions = JSON.parse(conditionsJson);
      onSubmit({
        ...formData,
        conditions,
      });
    } catch (error) {
      console.error('Invalid JSON in conditions:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {!rule && (
        <div>
          <Label htmlFor="template">Use Template (Optional)</Label>
          <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a template or create custom" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="custom">Custom Rule</SelectItem>
              {templates.map((template, index) => (
                <SelectItem key={index} value={index.toString()}>
                  {template.factor_name} ({template.points} pts)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="factor_name">Rule Name *</Label>
          <Input
            id="factor_name"
            value={formData.factor_name}
            onChange={(e) => setFormData(prev => ({ ...prev, factor_name: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="factor_type">Factor Type *</Label>
          <Select 
            value={formData.factor_type} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, factor_type: value }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="company_size">Company Size</SelectItem>
              <SelectItem value="engagement_level">Engagement Level</SelectItem>
              <SelectItem value="source">Lead Source</SelectItem>
              <SelectItem value="industry">Industry</SelectItem>
              <SelectItem value="email_domain">Email Domain</SelectItem>
              <SelectItem value="demographics">Demographics</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="points">Points *</Label>
          <Input
            id="points"
            type="number"
            min="0"
            max="100"
            value={formData.points}
            onChange={(e) => setFormData(prev => ({ ...prev, points: parseInt(e.target.value) || 0 }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="weight">Weight Multiplier *</Label>
          <Input
            id="weight"
            type="number"
            min="0"
            max="5"
            step="0.1"
            value={formData.weight}
            onChange={(e) => setFormData(prev => ({ ...prev, weight: parseFloat(e.target.value) || 1.0 }))}
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor="conditions">Conditions (JSON) *</Label>
        <Textarea
          id="conditions"
          value={conditionsJson}
          onChange={(e) => setConditionsJson(e.target.value)}
          rows={6}
          className="font-mono text-sm"
          placeholder='{"value": "enterprise"}'
        />
        <p className="text-xs text-muted-foreground mt-1">
          Define the conditions that must be met for this rule to apply. Use JSON format.
        </p>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="is_active"
          checked={formData.is_active}
          onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
        />
        <Label htmlFor="is_active">Active Rule</Label>
      </div>

      <Button type="submit" className="w-full">
        {rule ? 'Update Rule' : 'Create Rule'}
      </Button>
    </form>
  );
};

export default LeadScoringEngine;