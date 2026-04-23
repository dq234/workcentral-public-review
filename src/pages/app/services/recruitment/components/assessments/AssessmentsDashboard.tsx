import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Plus, 
  Search, 
  FileText, 
  Clock, 
  CheckCircle, 
  BarChart3,
  RefreshCw,
  Percent,
  Target
} from 'lucide-react';
import { useRecruitmentAssessments, RecruitmentAssessment } from '@/hooks/recruitment/useRecruitmentAssessments';
import AssessmentCard from './AssessmentCard';
import AssignAssessmentDialog from './AssignAssessmentDialog';
import GradeAssessmentDialog from './GradeAssessmentDialog';
import { useToast } from '@/hooks/use-toast';

const AssessmentsDashboard: React.FC = () => {
  const { 
    assessments, 
    isLoading, 
    templates,
    createAssessment,
    gradeAssessment,
    cancelAssessment,
    getStats,
    refresh 
  } = useRecruitmentAssessments();
  
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('all');
  
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [gradeDialogOpen, setGradeDialogOpen] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState<RecruitmentAssessment | null>(null);

  const stats = getStats();

  const filteredAssessments = assessments.filter(assessment => {
    const matchesSearch = !searchQuery || 
      assessment.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      assessment.candidate?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      assessment.candidate?.last_name?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || assessment.status === statusFilter;
    const matchesType = typeFilter === 'all' || assessment.assessment_type === typeFilter;
    
    // Tab filtering
    let matchesTab = true;
    if (activeTab === 'needs-grading') {
      matchesTab = assessment.status === 'completed';
    } else if (activeTab === 'pending') {
      matchesTab = ['pending', 'in_progress'].includes(assessment.status);
    } else if (activeTab === 'graded') {
      matchesTab = assessment.status === 'graded';
    }
    
    return matchesSearch && matchesStatus && matchesType && matchesTab;
  });

  const handleView = (assessment: RecruitmentAssessment) => {
    setSelectedAssessment(assessment);
    setGradeDialogOpen(true);
  };

  const handleGrade = (assessment: RecruitmentAssessment) => {
    setSelectedAssessment(assessment);
    setGradeDialogOpen(true);
  };

  const handleSendReminder = async (assessment: RecruitmentAssessment) => {
    toast({
      title: 'Reminder Sent',
      description: `Reminder sent to ${assessment.candidate?.first_name} ${assessment.candidate?.last_name}`
    });
  };

  const handleCancel = async (assessment: RecruitmentAssessment) => {
    await cancelAssessment(assessment.id);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Candidate Assessments</h2>
          <p className="text-muted-foreground">
            Manage and grade candidate assessments
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={refresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setAssignDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Assign Assessment
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-muted-foreground">Pending</span>
            </div>
            <p className="text-2xl font-bold mt-1">{stats.pending}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-500" />
              <span className="text-sm text-muted-foreground">In Progress</span>
            </div>
            <p className="text-2xl font-bold mt-1">{stats.inProgress}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm text-muted-foreground">Completed</span>
            </div>
            <p className="text-2xl font-bold mt-1">{stats.completed}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-purple-500" />
              <span className="text-sm text-muted-foreground">Graded</span>
            </div>
            <p className="text-2xl font-bold mt-1">{stats.graded}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Percent className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">Pass Rate</span>
            </div>
            <p className="text-2xl font-bold mt-1">{stats.passRate}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">Avg Score</span>
            </div>
            <p className="text-2xl font-bold mt-1">{stats.avgScore}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search assessments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="graded">Graded</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="technical">Technical</SelectItem>
            <SelectItem value="behavioral">Behavioral</SelectItem>
            <SelectItem value="skills">Skills</SelectItem>
            <SelectItem value="cognitive">Cognitive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabs & Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All ({assessments.length})</TabsTrigger>
          <TabsTrigger value="needs-grading">
            Needs Grading ({assessments.filter(a => a.status === 'completed').length})
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({assessments.filter(a => ['pending', 'in_progress'].includes(a.status)).length})
          </TabsTrigger>
          <TabsTrigger value="graded">
            Graded ({assessments.filter(a => a.status === 'graded').length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {filteredAssessments.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Assessments Found</h3>
                <p className="text-muted-foreground text-center mb-4">
                  {activeTab === 'needs-grading' 
                    ? 'No assessments waiting to be graded.'
                    : 'Start by assigning an assessment to a candidate.'}
                </p>
                <Button onClick={() => setAssignDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Assign First Assessment
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAssessments.map(assessment => (
                <AssessmentCard
                  key={assessment.id}
                  assessment={assessment}
                  onView={handleView}
                  onGrade={handleGrade}
                  onSendReminder={handleSendReminder}
                  onCancel={handleCancel}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <AssignAssessmentDialog
        open={assignDialogOpen}
        onOpenChange={setAssignDialogOpen}
        onAssign={createAssessment}
      />
      
      <GradeAssessmentDialog
        assessment={selectedAssessment}
        open={gradeDialogOpen}
        onOpenChange={setGradeDialogOpen}
        onGrade={gradeAssessment}
      />
    </div>
  );
};

export default AssessmentsDashboard;
