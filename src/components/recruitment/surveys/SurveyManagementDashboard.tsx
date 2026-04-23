import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTalentSolutionsSurveys } from '@/hooks/recruitment/useTalentSolutionsSurveys';
import { Eye, UserCheck, Briefcase, Mail, Filter, Search, TrendingUp, Clock, Target } from 'lucide-react';
import { SurveyDetailModal } from './SurveyDetailModal';
import { CreateJobFromSurveyModal } from './CreateJobFromSurveyModal';
import { ContactModal } from './ContactModal';
import { FollowUpSystem } from './FollowUpSystem';

export const SurveyManagementDashboard: React.FC = () => {
  const { surveys, loading, updateSurveyStatus, assignSurvey } = useTalentSolutionsSurveys();
  const [selectedSurvey, setSelectedSurvey] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showJobModal, setShowJobModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');

  const statusColors = {
    new: 'bg-blue-100 text-blue-800',
    contacted: 'bg-yellow-100 text-yellow-800',
    in_progress: 'bg-orange-100 text-orange-800',
    job_created: 'bg-green-100 text-green-800',
    closed: 'bg-gray-100 text-gray-800',
  };

  const getLeadScore = (survey: any) => {
    return survey.lead_score?.total_score || 0;
  };

  const getPriorityLevel = (survey: any) => {
    return survey.lead_score?.priority_level || 'cold';
  };

  const filteredSurveys = surveys.filter(survey => {
    const matchesSearch = survey.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         JSON.stringify(survey.survey_data).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || survey.status === statusFilter;
    const matchesSource = sourceFilter === 'all' || survey.conversion_source === sourceFilter;
    
    return matchesSearch && matchesStatus && matchesSource;
  });

  const stats = {
    total: surveys.length,
    new: surveys.filter(s => s.status === 'new').length,
    inProgress: surveys.filter(s => s.status === 'in_progress').length,
    converted: surveys.filter(s => s.status === 'job_created').length,
    conversionRate: surveys.length > 0 ? (surveys.filter(s => s.status === 'job_created').length / surveys.length * 100).toFixed(1) : '0'
  };

  const handleViewDetails = (survey: any) => {
    setSelectedSurvey(survey);
    setShowDetailModal(true);
  };

  const handleCreateJob = (survey: any) => {
    setSelectedSurvey(survey);
    setShowJobModal(true);
  };

  const handleContact = (survey: any) => {
    setSelectedSurvey(survey);
    setShowContactModal(true);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <Tabs defaultValue="overview" className="space-y-6">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="leads">All Leads</TabsTrigger>
        <TabsTrigger value="follow-up">Follow-up</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Surveys</p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
                <TrendingUp className="h-4 w-4 text-muted-foreground ml-auto" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">New Leads</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.new}</p>
                </div>
                <UserCheck className="h-4 w-4 text-blue-600 ml-auto" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                  <p className="text-2xl font-bold text-orange-600">{stats.inProgress}</p>
                </div>
                <Clock className="h-4 w-4 text-orange-600 ml-auto" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Jobs Created</p>
                  <p className="text-2xl font-bold text-green-600">{stats.converted}</p>
                </div>
                <Briefcase className="h-4 w-4 text-green-600 ml-auto" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Conversion Rate</p>
                  <p className="text-2xl font-bold text-green-600">{stats.conversionRate}%</p>
                </div>
                <Target className="h-4 w-4 text-green-600 ml-auto" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent High-Quality Leads</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {surveys
                  .filter(s => s.lead_score?.total_score >= 70)
                  .slice(0, 3)
                  .map(survey => (
                    <div key={survey.id} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                      <div>
                        <p className="font-medium text-sm">{survey.email}</p>
                        <p className="text-xs text-muted-foreground">{survey.survey_data?.companyName}</p>
                      </div>
                      <Badge variant="secondary">
                        {survey.lead_score?.total_score}
                      </Badge>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Urgent Follow-ups</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {surveys
                  .filter(s => s.status === 'new' && s.lead_score?.priority_level === 'hot')
                  .slice(0, 3)
                  .map(survey => (
                    <div key={survey.id} className="flex items-center justify-between p-2 bg-red-50 border border-red-200 rounded">
                      <div>
                        <p className="font-medium text-sm">{survey.email}</p>
                        <p className="text-xs text-muted-foreground">{survey.survey_data?.positionTitle}</p>
                      </div>
                      <Badge variant="destructive">HOT</Badge>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent Conversions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {surveys
                  .filter(s => s.status === 'job_created')
                  .slice(0, 3)
                  .map(survey => (
                    <div key={survey.id} className="flex items-center justify-between p-2 bg-green-50 border border-green-200 rounded">
                      <div>
                        <p className="font-medium text-sm">{survey.email}</p>
                        <p className="text-xs text-muted-foreground">Job Created</p>
                      </div>
                      <Badge variant="default">✓</Badge>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="leads" className="space-y-6">
        {/* Filters */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                <Input
                  placeholder="Search by email or company..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64"
                />
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="job_created">Job Created</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sourceFilter} onValueChange={setSourceFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sources</SelectItem>
                    <SelectItem value="website">Website</SelectItem>
                    <SelectItem value="talent-solutions">Talent Solutions</SelectItem>
                    <SelectItem value="service-page">Service Page</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Survey List */}
        <Card>
          <CardHeader>
            <CardTitle>Survey Submissions ({filteredSurveys.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredSurveys.map((survey) => (
                <div key={survey.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <h3 className="font-semibold">{survey.email}</h3>
                        <Badge className={statusColors[survey.status as keyof typeof statusColors] || statusColors.new}>
                          {survey.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                        <Badge variant="outline">
                          Score: {getLeadScore(survey)}
                        </Badge>
                        <Badge variant={getPriorityLevel(survey) === 'hot' ? 'destructive' : getPriorityLevel(survey) === 'warm' ? 'default' : 'secondary'}>
                          {getPriorityLevel(survey).toUpperCase()}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <p>Company: {survey.survey_data?.companyName || 'Not provided'}</p>
                        <p>Position: {survey.survey_data?.positionTitle || 'Not provided'}</p>
                        <p>Submitted: {new Date(survey.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetails(survey)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleContact(survey)}
                      >
                        <Mail className="h-4 w-4 mr-1" />
                        Contact
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleCreateJob(survey)}
                        disabled={survey.status === 'job_created'}
                      >
                        <Briefcase className="h-4 w-4 mr-1" />
                        Create Job
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              {filteredSurveys.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No survey submissions found matching your criteria.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="follow-up">
        <FollowUpSystem />
      </TabsContent>

      <TabsContent value="analytics">
        <div className="text-center py-12">
          <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">Advanced Analytics</h3>
          <p className="text-muted-foreground">
            Detailed analytics and reporting features are being enhanced.
          </p>
        </div>
      </TabsContent>

      {/* Modals */}
      {showDetailModal && selectedSurvey && (
        <SurveyDetailModal
          survey={selectedSurvey}
          open={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          onStatusUpdate={updateSurveyStatus}
          onAssign={assignSurvey}
        />
      )}

      {showJobModal && selectedSurvey && (
        <CreateJobFromSurveyModal
          survey={selectedSurvey}
          open={showJobModal}
          onClose={() => setShowJobModal(false)}
          onJobCreated={() => {
            updateSurveyStatus(selectedSurvey.id, 'job_created');
            setShowJobModal(false);
          }}
        />
      )}

      {showContactModal && selectedSurvey && (
        <ContactModal
          survey={selectedSurvey}
          open={showContactModal}
          onClose={() => setShowContactModal(false)}
        />
      )}
    </Tabs>
  );
};