import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Calendar,
  List,
  Search,
  Filter,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  Video
} from 'lucide-react';
import { useRecruitmentInterviews, RecruitmentInterview } from '@/hooks/recruitment/useRecruitmentInterviews';
import InterviewCard from './InterviewCard';
import InterviewCalendar from './InterviewCalendar';
import InterviewFeedbackDialog from './InterviewFeedbackDialog';
import RescheduleDialog from './RescheduleDialog';
import { format } from 'date-fns';

const InterviewsDashboard: React.FC = () => {
  const {
    interviews,
    isLoading,
    filters,
    setFilters,
    fetchInterviews,
    updateInterviewStatus,
    updateInterviewFeedback,
    rescheduleInterview,
    cancelInterview,
    todaysInterviews,
    upcomingInterviews
  } = useRecruitmentInterviews();

  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedbackInterview, setFeedbackInterview] = useState<RecruitmentInterview | null>(null);
  const [rescheduleInterviewData, setRescheduleInterviewData] = useState<RecruitmentInterview | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const filteredInterviews = interviews.filter(interview => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      interview.candidate?.first_name?.toLowerCase().includes(query) ||
      interview.candidate?.last_name?.toLowerCase().includes(query) ||
      interview.candidate?.email?.toLowerCase().includes(query) ||
      interview.job?.title?.toLowerCase().includes(query)
    );
  });

  const scheduledCount = interviews.filter(i => i.status === 'scheduled').length;
  const completedCount = interviews.filter(i => i.status === 'completed').length;
  const cancelledCount = interviews.filter(i => i.status === 'cancelled').length;

  const handleMarkComplete = async (id: string) => {
    await updateInterviewStatus(id, 'completed');
  };

  const handleCancel = async (id: string) => {
    await cancelInterview(id);
  };

  const handleReschedule = async (interviewId: string, newDate: Date, duration?: number) => {
    await rescheduleInterview(interviewId, newDate, duration);
  };

  const handleFeedbackSubmit = async (
    interviewId: string,
    feedback: {
      candidate_feedback?: string;
      rating?: number;
      recommendation?: string;
      interview_notes?: string;
    }
  ) => {
    await updateInterviewFeedback(interviewId, feedback);
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{todaysInterviews.length}</p>
                <p className="text-sm text-muted-foreground">Today</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10 text-primary">
                <Video className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{scheduledCount}</p>
                <p className="text-sm text-muted-foreground">Scheduled</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{completedCount}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
                <XCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{cancelledCount}</p>
                <p className="text-sm text-muted-foreground">Cancelled</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Interviews */}
      {todaysInterviews.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Today's Interviews
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {todaysInterviews.map(interview => (
                <InterviewCard
                  key={interview.id}
                  interview={interview}
                  onMarkComplete={handleMarkComplete}
                  onCancel={handleCancel}
                  onReschedule={setRescheduleInterviewData}
                  onAddFeedback={setFeedbackInterview}
                  compact
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters and View Toggle */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search interviews..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-[250px]"
            />
          </div>

          <Select
            value={filters.status || 'all'}
            onValueChange={(v) => setFilters({ ...filters, status: v === 'all' ? undefined : v })}
          >
            <SelectTrigger className="w-[150px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="rescheduled">Rescheduled</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.type || 'all'}
            onValueChange={(v) => setFilters({ ...filters, type: v === 'all' ? undefined : v })}
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="video">Video</SelectItem>
              <SelectItem value="phone">Phone</SelectItem>
              <SelectItem value="in-person">In-Person</SelectItem>
              <SelectItem value="technical">Technical</SelectItem>
              <SelectItem value="panel">Panel</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchInterviews}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <div className="border rounded-md p-1 flex">
            <Button
              variant={view === 'list' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setView('list')}
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={view === 'calendar' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setView('calendar')}
            >
              <Calendar className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {isLoading ? (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="animate-pulse text-muted-foreground">Loading interviews...</div>
          </CardContent>
        </Card>
      ) : view === 'calendar' ? (
        <InterviewCalendar
          interviews={filteredInterviews}
          onSelectDate={setSelectedDate}
          onSelectInterview={(interview) => {
            if (interview.status === 'completed') {
              setFeedbackInterview(interview);
            }
          }}
        />
      ) : (
        <div className="space-y-4">
          {filteredInterviews.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Video className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">No interviews found</h3>
                <p className="text-muted-foreground text-sm">
                  {searchQuery
                    ? 'Try adjusting your search or filters'
                    : 'Schedule interviews from the Pipeline tab'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredInterviews.map(interview => (
                <InterviewCard
                  key={interview.id}
                  interview={interview}
                  onMarkComplete={handleMarkComplete}
                  onCancel={handleCancel}
                  onReschedule={setRescheduleInterviewData}
                  onAddFeedback={setFeedbackInterview}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Dialogs */}
      <InterviewFeedbackDialog
        interview={feedbackInterview}
        open={!!feedbackInterview}
        onOpenChange={(open) => !open && setFeedbackInterview(null)}
        onSubmit={handleFeedbackSubmit}
      />

      <RescheduleDialog
        interview={rescheduleInterviewData}
        open={!!rescheduleInterviewData}
        onOpenChange={(open) => !open && setRescheduleInterviewData(null)}
        onReschedule={handleReschedule}
      />
    </div>
  );
};

export default InterviewsDashboard;
