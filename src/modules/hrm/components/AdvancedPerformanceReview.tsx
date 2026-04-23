import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';
import { 
  Target, 
  Users, 
  TrendingUp, 
  Brain, 
  Award, 
  MessageSquare,
  Star,
  Calendar,
  ChevronRight,
  Eye,
  Edit,
  Save
} from 'lucide-react';

interface ReviewData {
  id: string;
  employee: {
    id: string;
    name: string;
    position: string;
    department: string;
    avatar?: string;
  };
  period: string;
  status: 'draft' | 'in_progress' | 'completed';
  reviewType: '360' | 'self' | 'manager' | 'peer';
  overallScore?: number;
  categories: {
    name: string;
    score: number;
    weight: number;
    feedback: string;
  }[];
  goals: {
    id: string;
    title: string;
    progress: number;
    status: 'on_track' | 'at_risk' | 'completed';
  }[];
  feedbackSources: {
    type: 'manager' | 'peer' | 'self' | 'direct_report';
    name: string;
    completed: boolean;
  }[];
  aiInsights: {
    promotionReadiness: number;
    keyStrengths: string[];
    developmentAreas: string[];
    recommendations: string[];
  };
}

const AdvancedPerformanceReview: React.FC = () => {
  const [selectedReview, setSelectedReview] = useState<string>('1');
  const [isEditing, setIsEditing] = useState(false);
  const { employees, performanceReviews, isLoading } = useComprehensiveHR();

  // Use real performance reviews from database
  const reviews: ReviewData[] = (performanceReviews || []).map(review => ({
    id: review.id,
    employee: {
      id: review.employee_id,
      name: 'Employee Name', // Would need employee lookup
      position: 'Position',
      department: 'Department'
    },
    period: review.review_period,
    status: review.status as 'draft' | 'in_progress' | 'completed',
    reviewType: '360' as const,
    overallScore: review.overall_score,
    categories: [
      { name: 'Technical Skills', score: review.goals_score || 0, weight: 30, feedback: review.feedback || '' },
      { name: 'Communication', score: review.communication_score || 0, weight: 20, feedback: review.feedback || '' },
      { name: 'Leadership', score: review.leadership_score || 0, weight: 20, feedback: review.feedback || '' }
    ],
    goals: [],
    feedbackSources: [],
    aiInsights: {
      promotionReadiness: Math.round((review.overall_score || 0) * 20),
      keyStrengths: ['Technical Leadership', 'Problem Solving'],
      developmentAreas: ['Communication', 'Strategic Planning'],
      recommendations: ['Advanced training recommended']
    }
  }));
  
  // Add sample data if no reviews exist
  if (reviews.length === 0) {
    reviews.push({
      id: '1',
      employee: {
        id: '1',
        name: 'Sample Employee',
        position: 'Sample Position',
        department: 'Sample Department'
      },
      period: 'quarterly',
      status: 'in_progress' as const,
      reviewType: '360' as const,
      overallScore: 4.2,
    categories: [
      { name: 'Technical Skills', score: 4.5, weight: 30, feedback: 'Excellent technical capabilities demonstrated.' },
      { name: 'Communication', score: 4.0, weight: 20, feedback: 'Clear communicator with team. Could improve presentation skills.' },
      { name: 'Leadership', score: 3.8, weight: 20, feedback: 'Shows potential in mentoring junior team members.' }
    ],
    goals: [
      { id: '1', title: 'Complete certification', progress: 85, status: 'on_track' },
      { id: '2', title: 'Mentor junior staff', progress: 60, status: 'on_track' }
    ],
    feedbackSources: [
      { type: 'manager', name: 'Manager', completed: true },
      { type: 'peer', name: 'Peer Review', completed: true },
      { type: 'self', name: 'Self Assessment', completed: true }
    ],
    aiInsights: {
      promotionReadiness: 78,
      keyStrengths: ['Technical Leadership', 'Problem Solving', 'Code Quality'],
      developmentAreas: ['Public Speaking', 'Strategic Planning'],
      recommendations: [
        'Consider advanced leadership training program',
        'Assign more cross-functional projects'
      ]
    }
    });
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="ml-3">Loading performance reviews...</p>
        </div>
      </div>
    );
  }

  const currentReview = reviews.find(r => r.id === selectedReview) || reviews[0];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getGoalStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'on_track': return 'bg-blue-100 text-blue-800';
      case 'at_risk': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`h-4 w-4 ${
          index < Math.floor(rating) 
            ? 'fill-yellow-400 text-yellow-400' 
            : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">360° Performance Review</h2>
          <p className="text-muted-foreground">Comprehensive performance evaluation with multi-source feedback</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
            {isEditing ? <Save className="h-4 w-4 mr-2" /> : <Edit className="h-4 w-4 mr-2" />}
            {isEditing ? 'Save' : 'Edit'}
          </Button>
          <Button>
            <Eye className="h-4 w-4 mr-2" />
            Preview Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Employee Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Employee Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <div className="font-medium">{currentReview.employee.name}</div>
                <div className="text-sm text-muted-foreground">{currentReview.employee.position}</div>
                <div className="text-xs text-muted-foreground">{currentReview.employee.department}</div>
              </div>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">Review Period:</span>
                <span className="text-sm font-medium">{currentReview.period}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Status:</span>
                <Badge className={getStatusColor(currentReview.status)}>
                  {currentReview.status.replace('_', ' ')}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Review Type:</span>
                <Badge variant="outline">{currentReview.reviewType.toUpperCase()}</Badge>
              </div>
            </div>

            {currentReview.overallScore && (
              <>
                <Separator />
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{currentReview.overallScore}</div>
                  <div className="flex justify-center mb-1">{renderStars(currentReview.overallScore)}</div>
                  <div className="text-sm text-muted-foreground">Overall Score</div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* AI Promotion Readiness */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              AI Promotion Readiness
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">{currentReview.aiInsights.promotionReadiness}%</div>
              <div className="text-sm text-muted-foreground">Promotion Ready Score</div>
              <Progress value={currentReview.aiInsights.promotionReadiness} className="mt-2" />
            </div>

            <Separator />

            <div>
              <div className="text-sm font-medium mb-2">Key Strengths</div>
              <div className="space-y-1">
                {currentReview.aiInsights.keyStrengths.map((strength, index) => (
                  <Badge key={index} variant="outline" className="mr-1 mb-1">
                    {strength}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <div className="text-sm font-medium mb-2">Development Areas</div>
              <div className="space-y-1">
                {currentReview.aiInsights.developmentAreas.map((area, index) => (
                  <Badge key={index} variant="secondary" className="mr-1 mb-1">
                    {area}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Goals Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Goal Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentReview.goals.map((goal) => (
              <div key={goal.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium">{goal.title}</div>
                  <Badge className={getGoalStatusColor(goal.status)}>
                    {goal.status.replace('_', ' ')}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span>Progress</span>
                  <span>{goal.progress}%</span>
                </div>
                <Progress value={goal.progress} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="evaluation" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="evaluation">Evaluation</TabsTrigger>
          <TabsTrigger value="feedback">360° Feedback</TabsTrigger>
          <TabsTrigger value="goals">Goals & OKRs</TabsTrigger>
          <TabsTrigger value="development">Development Plan</TabsTrigger>
        </TabsList>

        <TabsContent value="evaluation">
          <Card>
            <CardHeader>
              <CardTitle>Performance Evaluation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {currentReview.categories.map((category, index) => (
                <div key={index} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{category.name}</div>
                      <div className="text-sm text-muted-foreground">Weight: {category.weight}%</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-lg">{category.score}</div>
                      <div className="flex">{renderStars(category.score)}</div>
                    </div>
                  </div>
                  {isEditing ? (
                    <Textarea 
                      value={category.feedback}
                      placeholder="Enter feedback for this category..."
                      className="min-h-[60px]"
                    />
                  ) : (
                    <div className="text-sm bg-muted p-3 rounded-md">
                      {category.feedback}
                    </div>
                  )}
                  {index < currentReview.categories.length - 1 && <Separator />}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="feedback">
          <Card>
            <CardHeader>
              <CardTitle>360° Feedback Sources</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {currentReview.feedbackSources.map((source, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      source.completed ? 'bg-green-100' : 'bg-gray-100'
                    }`}>
                      <MessageSquare className={`h-5 w-5 ${
                        source.completed ? 'text-green-600' : 'text-gray-400'
                      }`} />
                    </div>
                    <div>
                      <div className="font-medium">{source.name}</div>
                      <div className="text-sm text-muted-foreground capitalize">
                        {source.type.replace('_', ' ')} Feedback
                      </div>
                    </div>
                  </div>
                  <Badge className={source.completed ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                    {source.completed ? 'Completed' : 'Pending'}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="goals">
          <Card>
            <CardHeader>
              <CardTitle>Goals & OKRs Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {currentReview.goals.map((goal) => (
                <div key={goal.id} className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{goal.title}</div>
                    <Badge className={getGoalStatusColor(goal.status)}>
                      {goal.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Progress</span>
                      <span>{goal.progress}%</span>
                    </div>
                    <Progress value={goal.progress} className="h-2" />
                  </div>
                  {isEditing && (
                    <Textarea 
                      placeholder="Add notes or updates for this goal..."
                      className="min-h-[60px]"
                    />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="development">
          <Card>
            <CardHeader>
              <CardTitle>AI-Powered Development Recommendations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-medium mb-3">Recommended Actions</h4>
                <div className="space-y-2">
                  {currentReview.aiInsights.recommendations.map((rec, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                      <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center mt-0.5">
                        <TrendingUp className="h-3 w-3 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm">{rec}</div>
                      </div>
                      <Button size="sm" variant="outline">
                        Assign
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {isEditing && (
                <div>
                  <Label htmlFor="development-plan">Custom Development Plan</Label>
                  <Textarea 
                    id="development-plan"
                    placeholder="Enter additional development goals and action items..."
                    className="min-h-[100px] mt-2"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdvancedPerformanceReview;