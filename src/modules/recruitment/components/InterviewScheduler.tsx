
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toInterview, Interview } from '../types/enhanced';

const InterviewScheduler: React.FC = () => {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    candidateId: '',
    jobPostingId: '',
    scheduledAt: new Date(),
    duration: 60,
    interviewType: 'video' as 'phone' | 'video' | 'in-person',
    meetingLink: '',
    notes: ''
  });

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      // Use canonical 'jobs' table
      const { data, error } = await supabase
        .from('interviews')
        .select(`
          *,
          candidates (*),
          jobs (*)
        `)
        .order('scheduled_at', { ascending: true });

      if (error) throw error;

      // Transform interviews with proper type conversion - map jobs to job_postings for UI compatibility
      const transformedInterviews = data?.map(interview => {
        return toInterview({
          ...interview,
          feedback: typeof interview.feedback === 'string' 
            ? JSON.parse(interview.feedback) 
            : (interview.feedback || {}),
          job_postings: interview.jobs // Map canonical 'jobs' to 'job_postings' for UI
        });
      }) || [];

      setInterviews(transformedInterviews);
    } catch (error) {
      console.error('Error fetching interviews:', error);
      toast.error('Failed to load interviews');
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleInterview = async () => {
    try {
      const { error } = await supabase
        .from('interviews')
        .insert({
          candidate_id: formData.candidateId,
          job_posting_id: formData.jobPostingId,
          scheduled_at: formData.scheduledAt.toISOString(),
          duration_minutes: formData.duration,
          interview_type: formData.interviewType,
          meeting_link: formData.meetingLink,
          status: 'scheduled',
          feedback: {}
        });

      if (error) throw error;

      toast.success('Interview scheduled successfully');
      fetchInterviews();
      
      // Reset form
      setFormData({
        candidateId: '',
        jobPostingId: '',
        scheduledAt: new Date(),
        duration: 60,
        interviewType: 'video',
        meetingLink: '',
        notes: ''
      });
    } catch (error) {
      console.error('Error scheduling interview:', error);
      toast.error('Failed to schedule interview');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold">Interview Scheduler</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Schedule New Interview */}
        <Card>
          <CardHeader>
            <CardTitle>Schedule New Interview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="candidate">Candidate</Label>
              <Select value={formData.candidateId} onValueChange={(value) => setFormData(prev => ({ ...prev, candidateId: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select candidate" />
                </SelectTrigger>
                <SelectContent>
                  {/* This would be populated with actual candidates */}
                  <SelectItem value="candidate1">John Doe</SelectItem>
                  <SelectItem value="candidate2">Jane Smith</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="job">Job Position</Label>
              <Select value={formData.jobPostingId} onValueChange={(value) => setFormData(prev => ({ ...prev, jobPostingId: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select job position" />
                </SelectTrigger>
                <SelectContent>
                  {/* This would be populated with actual job postings */}
                  <SelectItem value="job1">Senior Developer</SelectItem>
                  <SelectItem value="job2">Product Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Interview Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.scheduledAt && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.scheduledAt ? format(formData.scheduledAt, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.scheduledAt}
                    onSelect={(date) => date && setFormData(prev => ({ ...prev, scheduledAt: date }))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label htmlFor="type">Interview Type</Label>
              <Select value={formData.interviewType} onValueChange={(value: 'phone' | 'video' | 'in-person') => setFormData(prev => ({ ...prev, interviewType: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="phone">Phone</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="in-person">In-Person</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
              />
            </div>

            {formData.interviewType === 'video' && (
              <div>
                <Label htmlFor="meeting-link">Meeting Link</Label>
                <Input
                  id="meeting-link"
                  placeholder="https://zoom.us/j/..."
                  value={formData.meetingLink}
                  onChange={(e) => setFormData(prev => ({ ...prev, meetingLink: e.target.value }))}
                />
              </div>
            )}

            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="Additional notes for the interview..."
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              />
            </div>

            <Button onClick={handleScheduleInterview} className="w-full">
              Schedule Interview
            </Button>
          </CardContent>
        </Card>

        {/* Upcoming Interviews */}
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Interviews</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {interviews.slice(0, 5).map((interview) => (
                <div key={interview.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">
                        {interview.candidates?.first_name} {interview.candidates?.last_name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {interview.job_postings?.title}
                      </p>
                    </div>
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {interview.interview_type}
                    </span>
                  </div>
                  
                  <div className="text-sm text-muted-foreground">
                    <p>📅 {format(new Date(interview.scheduled_at), 'PPP p')}</p>
                    <p>⏱️ {interview.duration_minutes} minutes</p>
                    {interview.meeting_link && (
                      <p>🔗 <a href={interview.meeting_link} className="text-blue-600 hover:underline">Join Meeting</a></p>
                    )}
                  </div>
                  
                  <div className="flex gap-2 mt-3">
                    <Button variant="outline" size="sm">Edit</Button>
                    <Button variant="outline" size="sm">Cancel</Button>
                  </div>
                </div>
              ))}
              
              {interviews.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  No interviews scheduled yet
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default InterviewScheduler;
