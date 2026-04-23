import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTalentSolutionsSurveys } from '@/hooks/recruitment/useTalentSolutionsSurveys';
import { SurveyAnalyticsDashboard } from './SurveyAnalyticsDashboard';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Users, 
  Calendar, 
  Mail, 
  Phone,
  MessageSquare,
  Target
} from 'lucide-react';

export const FollowUpSystem: React.FC = () => {
  const { surveys, updateSurveyStatus, addContactHistory } = useTalentSolutionsSurveys();
  const [selectedSurvey, setSelectedSurvey] = useState<any>(null);

  // Calculate follow-up priorities
  const getFollowUpPriority = (survey: any) => {
    const daysOld = Math.floor(
      (new Date().getTime() - new Date(survey.created_at).getTime()) / (1000 * 60 * 60 * 24)
    );
    const leadScore = survey.lead_score?.total_score || 0;
    const hasContact = survey.contact_history && survey.contact_history.length > 0;

    if (leadScore >= 80 && daysOld >= 1 && !hasContact) return 'urgent';
    if (leadScore >= 60 && daysOld >= 2 && !hasContact) return 'high';
    if (daysOld >= 5 && !hasContact) return 'medium';
    return 'low';
  };

  const urgentFollowUps = surveys.filter(survey => getFollowUpPriority(survey) === 'urgent');
  const highPriorityFollowUps = surveys.filter(survey => getFollowUpPriority(survey) === 'high');
  const pendingFollowUps = surveys.filter(survey => 
    survey.status === 'contacted' && 
    (!survey.contact_history || survey.contact_history.length === 0 || 
     new Date().getTime() - new Date(survey.contact_history[survey.contact_history.length - 1]?.timestamp).getTime() > (7 * 24 * 60 * 60 * 1000))
  );

  const handleQuickAction = async (survey: any, action: string) => {
    switch (action) {
      case 'mark_contacted':
        await updateSurveyStatus(survey.id, 'contacted');
        await addContactHistory(survey.id, {
          type: 'email',
          notes: 'Initial contact made via email',
          method: 'email'
        });
        break;
      case 'schedule_follow_up':
        await updateSurveyStatus(survey.id, 'in_progress');
        await addContactHistory(survey.id, {
          type: 'follow_up',
          notes: 'Follow-up scheduled',
          method: 'scheduled'
        });
        break;
      case 'mark_qualified':
        await updateSurveyStatus(survey.id, 'in_progress');
        break;
    }
  };

  const TaskCard: React.FC<{ survey: any; priority: string }> = ({ survey, priority }) => {
    const priorityColors = {
      urgent: 'border-red-200 bg-red-50',
      high: 'border-orange-200 bg-orange-50',
      medium: 'border-yellow-200 bg-yellow-50',
      low: 'border-gray-200 bg-gray-50'
    };

    const priorityBadges = {
      urgent: 'destructive',
      high: 'secondary',
      medium: 'outline',
      low: 'outline'
    };

    return (
      <Card className={priorityColors[priority as keyof typeof priorityColors]}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h4 className="font-medium">{survey.email}</h4>
              <p className="text-sm text-muted-foreground">
                {survey.survey_data?.companyName} - {survey.survey_data?.positionTitle}
              </p>
            </div>
            <Badge variant={priorityBadges[priority as keyof typeof priorityBadges] as any}>
              {priority.toUpperCase()}
            </Badge>
          </div>
          
          <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {Math.floor((new Date().getTime() - new Date(survey.created_at).getTime()) / (1000 * 60 * 60 * 24))}d ago
            </span>
            <span className="flex items-center gap-1">
              <Target className="h-3 w-3" />
              Score: {survey.lead_score?.total_score || 0}
            </span>
            {survey.contact_history && survey.contact_history.length > 0 && (
              <span className="flex items-center gap-1">
                <MessageSquare className="h-3 w-3" />
                {survey.contact_history.length} contacts
              </span>
            )}
          </div>

          <div className="flex gap-2">
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => handleQuickAction(survey, 'mark_contacted')}
              className="text-xs"
            >
              <Mail className="h-3 w-3 mr-1" />
              Contact
            </Button>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => handleQuickAction(survey, 'schedule_follow_up')}
              className="text-xs"
            >
              <Clock className="h-3 w-3 mr-1" />
              Schedule
            </Button>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => handleQuickAction(survey, 'mark_qualified')}
              className="text-xs"
            >
              <CheckCircle className="h-3 w-3 mr-1" />
              Qualify
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <Tabs defaultValue="tasks" className="space-y-6">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="tasks">Follow-up Tasks</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="automation">Automation</TabsTrigger>
      </TabsList>

      <TabsContent value="tasks" className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <AlertCircle className="h-8 w-8 text-red-500 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-red-600">{urgentFollowUps.length}</p>
                  <p className="text-sm text-muted-foreground">Urgent</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-orange-500 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-orange-600">{highPriorityFollowUps.length}</p>
                  <p className="text-sm text-muted-foreground">High Priority</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-500 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-blue-600">{pendingFollowUps.length}</p>
                  <p className="text-sm text-muted-foreground">Pending Follow-up</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <CheckCircle className="h-8 w-8 text-green-500 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    {surveys.filter(s => s.status === 'job_created').length}
                  </p>
                  <p className="text-sm text-muted-foreground">Converted</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Task Lists */}
        <div className="space-y-6">
          {urgentFollowUps.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-red-600 mb-4 flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Urgent Follow-ups ({urgentFollowUps.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {urgentFollowUps.map(survey => (
                  <TaskCard key={survey.id} survey={survey} priority="urgent" />
                ))}
              </div>
            </div>
          )}

          {highPriorityFollowUps.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-orange-600 mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5" />
                High Priority ({highPriorityFollowUps.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {highPriorityFollowUps.map(survey => (
                  <TaskCard key={survey.id} survey={survey} priority="high" />
                ))}
              </div>
            </div>
          )}

          {pendingFollowUps.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-blue-600 mb-4 flex items-center gap-2">
                <Users className="h-5 w-5" />
                Pending Follow-ups ({pendingFollowUps.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingFollowUps.map(survey => (
                  <TaskCard key={survey.id} survey={survey} priority="medium" />
                ))}
              </div>
            </div>
          )}

          {urgentFollowUps.length === 0 && highPriorityFollowUps.length === 0 && pendingFollowUps.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-4" />
                <h3 className="text-lg font-medium mb-2">All caught up!</h3>
                <p className="text-muted-foreground">
                  No urgent follow-ups at the moment. Great job staying on top of your leads!
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </TabsContent>

      <TabsContent value="analytics">
        <SurveyAnalyticsDashboard />
      </TabsContent>

      <TabsContent value="automation" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Automation Rules</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-2">Auto-assign High Priority Leads</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Automatically assign leads with scores above 80 to senior team members
                </p>
                <Badge variant="secondary">Active</Badge>
              </div>
              
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-2">Follow-up Reminders</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Send email reminders for leads not contacted within 24 hours
                </p>
                <Badge variant="secondary">Active</Badge>
              </div>
              
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-2">Lead Scoring Updates</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Automatically recalculate lead scores when new information is added
                </p>
                <Badge variant="secondary">Active</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
};