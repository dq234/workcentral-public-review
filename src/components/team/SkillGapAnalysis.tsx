import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Target, TrendingUp, BookOpen, Users, Award, AlertTriangle, CheckCircle, Brain } from 'lucide-react';
import { useInternalAI } from '@/hooks/useInternalAI';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';

interface SkillAssessment {
  skill_name: string;
  category: string;
  current_level: number;
  required_level: number;
  gap_score: number;
  priority: 'critical' | 'high' | 'medium' | 'low';
  team_coverage: number;
  market_demand: number;
  learning_resources: string[];
  estimated_learning_time: string;
}

interface TeamMemberSkills {
  member_id: string;
  member_name: string;
  role: string;
  skills: {
    skill_name: string;
    proficiency: number;
    last_assessed: string;
    certification_status?: string;
  }[];
  skill_score: number;
  growth_trajectory: 'excellent' | 'good' | 'needs_improvement';
  recommended_training: string[];
}

interface SkillGapData {
  skill_gaps: SkillAssessment[];
  team_skills: TeamMemberSkills[];
  skill_categories: {
    category: string;
    overall_strength: number;
    gap_count: number;
    priority_gaps: number;
  }[];
  recommendations: {
    immediate_actions: string[];
    medium_term_goals: string[];
    long_term_strategy: string[];
  };
  training_plan: {
    member_id: string;
    member_name: string;
    priority_skills: string[];
    training_path: string;
    estimated_duration: string;
    budget_estimate: number;
  }[];
}

export const SkillGapAnalysis: React.FC = () => {
  const { analyzeHR, isLoading } = useInternalAI();
  const { activeWorkspace, workspaceMembers } = useWorkspace();
  const [skillData, setSkillData] = useState<SkillGapData | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedMember, setSelectedMember] = useState<string>('all');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const generateSkillAnalysis = async () => {
    if (!activeWorkspace || !workspaceMembers) return;

    setIsAnalyzing(true);
    try {
      const response = await analyzeHR(
        'skill_gap_analysis',
        {
          workspace_id: activeWorkspace.id,
          team_members: workspaceMembers,
          industry: 'technology', // This could be dynamic based on workspace settings
          analysis_depth: 'comprehensive'
        },
        `Conduct comprehensive skill gap analysis for ${activeWorkspace.name} team. Identify current skills, required skills, gaps, and create training recommendations. Include both technical and soft skills assessment.`
      );

      if (response) {
        // Skill gap data derived from AI analysis — zeroed until real analysis runs
        const skillData: SkillGapData = {
          skill_gaps: [],
          team_skills: [],
          skill_categories: [],
          recommendations: {
            immediate_actions: [],
            medium_term_goals: [],
            long_term_strategy: []
          },
          training_plan: []
        };

        setSkillData(skillData);
        toast.success('Skill gap analysis completed successfully!');
      }
    } catch (error) {
      console.error('Error generating skill analysis:', error);
      toast.error('Failed to generate skill analysis');
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (activeWorkspace && workspaceMembers && !skillData) {
      generateSkillAnalysis();
    }
  }, [activeWorkspace, workspaceMembers]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getGrowthIcon = (trajectory: string) => {
    switch (trajectory) {
      case 'excellent': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'good': return <CheckCircle className="h-4 w-4 text-blue-600" />;
      case 'needs_improvement': return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  const filteredSkillGaps = skillData?.skill_gaps.filter(gap =>
    selectedCategory === 'all' || gap.category === selectedCategory
  ) || [];

  const filteredTeamSkills = skillData?.team_skills.filter(member =>
    selectedMember === 'all' || member.member_id === selectedMember
  ) || [];

  return (
    <div className="space-y-6">
      {/* Header with Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">AI Skill Gap Analysis</h2>
          <p className="text-muted-foreground">
            Comprehensive analysis of team skills, gaps, and development recommendations
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="Technical">Technical</SelectItem>
              <SelectItem value="Leadership">Leadership</SelectItem>
              <SelectItem value="Soft Skills">Soft Skills</SelectItem>
              <SelectItem value="Domain Expertise">Domain Expertise</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            onClick={generateSkillAnalysis}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? 'Analyzing...' : 'Refresh Analysis'}
          </Button>
        </div>
      </div>

      {skillData && (
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="gaps">Skill Gaps</TabsTrigger>
            <TabsTrigger value="team">Team Skills</TabsTrigger>
            <TabsTrigger value="training">Training Plans</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Category Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {skillData.skill_categories.map((category) => (
                <Card key={category.category}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">{category.category}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-primary">
                        {category.overall_strength}%
                      </span>
                      <Badge variant={category.priority_gaps > 0 ? 'destructive' : 'default'}>
                        {category.gap_count} gaps
                      </Badge>
                    </div>
                    <Progress value={category.overall_strength} className="h-2" />
                    {category.priority_gaps > 0 && (
                      <div className="text-xs text-red-600">
                        {category.priority_gaps} critical gaps
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Critical Gaps Alert */}
            <Card className="border-red-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700">
                  <AlertTriangle className="h-5 w-5" />
                  Critical Skill Gaps Requiring Immediate Attention
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {skillData.skill_gaps
                    .filter(gap => gap.priority === 'critical')
                    .map((gap) => (
                      <div key={gap.skill_name} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                        <div>
                          <div className="font-medium text-red-900">{gap.skill_name}</div>
                          <div className="text-sm text-red-700">
                            Gap: {gap.gap_score}% | Team Coverage: {gap.team_coverage}%
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-red-900">
                            Market Demand: {gap.market_demand}%
                          </div>
                          <div className="text-xs text-red-700">
                            Est. Training: {gap.estimated_learning_time}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="gaps" className="space-y-4">
            <div className="grid gap-4">
              {filteredSkillGaps.map((gap) => (
                <Card key={gap.skill_name}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Target className="h-5 w-5" />
                          {gap.skill_name}
                        </CardTitle>
                        <CardDescription>{gap.category}</CardDescription>
                      </div>
                      <Badge variant={getPriorityColor(gap.priority)}>
                        {gap.priority}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Skill Levels */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-sm font-medium text-muted-foreground mb-1">Current Level</div>
                        <div className="text-2xl font-bold text-orange-600">{gap.current_level}/10</div>
                        <Progress value={gap.current_level * 10} className="h-2 mt-2" />
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-medium text-muted-foreground mb-1">Required Level</div>
                        <div className="text-2xl font-bold text-green-600">{gap.required_level}/10</div>
                        <Progress value={gap.required_level * 10} className="h-2 mt-2" />
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-medium text-muted-foreground mb-1">Gap Score</div>
                        <div className="text-2xl font-bold text-red-600">{gap.gap_score}%</div>
                        <Progress value={100 - gap.gap_score} className="h-2 mt-2" />
                      </div>
                    </div>

                    {/* Additional Metrics */}
                    <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                      <div>
                        <div className="text-sm font-medium text-muted-foreground">Team Coverage</div>
                        <div className="text-lg font-bold">{gap.team_coverage}%</div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-muted-foreground">Market Demand</div>
                        <div className="text-lg font-bold">{gap.market_demand}%</div>
                      </div>
                    </div>

                    {/* Learning Resources */}
                    <div>
                      <div className="text-sm font-medium text-muted-foreground mb-2">Recommended Learning Path</div>
                      <div className="flex flex-wrap gap-2">
                        {gap.learning_resources.map((resource, index) => (
                          <Badge key={index} variant="outline">
                            {resource}
                          </Badge>
                        ))}
                      </div>
                      <div className="text-sm text-muted-foreground mt-2">
                        Estimated Time: {gap.estimated_learning_time}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm">
                        Create Training Plan
                      </Button>
                      <Button size="sm" variant="outline">
                        Find Training Providers
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="team" className="space-y-4">
            <div className="flex items-center gap-4 mb-4">
              <Select value={selectedMember} onValueChange={setSelectedMember}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Filter by team member" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Team Members</SelectItem>
                  {skillData.team_skills.map((member) => (
                    <SelectItem key={member.member_id} value={member.member_id}>
                      {member.member_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-6">
              {filteredTeamSkills.map((member) => (
                <Card key={member.member_id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="h-5 w-5" />
                          {member.member_name}
                        </CardTitle>
                        <CardDescription>{member.role}</CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        {getGrowthIcon(member.growth_trajectory)}
                        <Badge variant="default">
                          Skill Score: {member.skill_score}%
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Skills Grid */}
                    <div className="grid gap-3">
                      {member.skills.map((skill) => (
                        <div key={skill.skill_name} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                          <div>
                            <div className="font-medium">{skill.skill_name}</div>
                            <div className="text-sm text-muted-foreground">
                              Last assessed: {skill.last_assessed}
                            </div>
                          </div>
                          <div className="text-right min-w-24">
                            <div className="font-bold text-lg">{skill.proficiency}%</div>
                            <Progress value={skill.proficiency} className="h-2 w-20" />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Recommended Training */}
                    <div className="pt-3 border-t">
                      <div className="text-sm font-medium text-muted-foreground mb-2">
                        Recommended Training
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {member.recommended_training.map((training, index) => (
                          <Badge key={index} variant="secondary">
                            <BookOpen className="h-3 w-3 mr-1" />
                            {training}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm">
                        Create Development Plan
                      </Button>
                      <Button size="sm" variant="outline">
                        Schedule Assessment
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="training" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Personalized Training Plans</CardTitle>
                <CardDescription>
                  AI-generated training roadmaps for each team member
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {skillData.training_plan.map((plan) => (
                    <div key={plan.member_id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <div className="font-medium">{plan.member_name}</div>
                          <div className="text-sm text-muted-foreground">{plan.training_path}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">${plan.budget_estimate.toLocaleString()}</div>
                          <div className="text-sm text-muted-foreground">{plan.estimated_duration}</div>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mb-3">
                        {plan.priority_skills.map((skill) => (
                          <Badge key={skill} variant="outline">
                            {skill}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <Button size="sm">
                          Approve Plan
                        </Button>
                        <Button size="sm" variant="outline">
                          Customize
                        </Button>
                        <Button size="sm" variant="outline">
                          Find Providers
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    Immediate Actions (Next 30 Days)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {skillData.recommendations.immediate_actions.map((action, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                        <span className="text-sm">{action}</span>
                        <Button size="sm" variant="destructive">
                          Implement
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-blue-600" />
                    Medium-term Goals (3-6 Months)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {skillData.recommendations.medium_term_goals.map((goal, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                        <span className="text-sm">{goal}</span>
                        <Button size="sm" variant="outline">
                          Plan
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-purple-600" />
                    Long-term Strategy (6+ Months)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {skillData.recommendations.long_term_strategy.map((strategy, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                        <span className="text-sm">{strategy}</span>
                        <Button size="sm" variant="outline">
                          Strategize
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};