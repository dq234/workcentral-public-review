
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Video, Phone, MapPin, Plus, Edit, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface Interview {
  id: string;
  candidateName: string;
  jobTitle: string;
  type: 'video' | 'phone' | 'in-person';
  date: string;
  time: string;
  duration: number;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  interviewer: string;
  location?: string;
  meetingLink?: string;
  notes?: string;
}

const InterviewScheduler: React.FC = () => {
  const { toast } = useToast();
  const [interviews, setInterviews] = useState<Interview[]>([
    {
      id: '1',
      candidateName: 'John Doe',
      jobTitle: 'Frontend Developer',
      type: 'video',
      date: '2024-01-15',
      time: '10:00',
      duration: 60,
      status: 'scheduled',
      interviewer: 'Sarah Johnson',
      meetingLink: 'https://meet.google.com/abc-defg-hij',
      notes: 'Technical interview focusing on React and TypeScript'
    },
    {
      id: '2',
      candidateName: 'Jane Smith',
      jobTitle: 'Backend Developer',
      type: 'in-person',
      date: '2024-01-16',
      time: '14:00',
      duration: 45,
      status: 'scheduled',
      interviewer: 'Mike Wilson',
      location: 'Conference Room A',
      notes: 'Initial screening interview'
    }
  ]);

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    candidateName: '',
    jobTitle: '',
    type: 'video' as Interview['type'],
    date: '',
    time: '',
    duration: 60,
    interviewer: '',
    location: '',
    meetingLink: '',
    notes: ''
  });

  const handleCreateInterview = () => {
    const newInterview: Interview = {
      id: Date.now().toString(),
      ...formData,
      status: 'scheduled'
    };

    setInterviews(prev => [...prev, newInterview]);
    setIsCreateDialogOpen(false);
    setFormData({
      candidateName: '',
      jobTitle: '',
      type: 'video',
      date: '',
      time: '',
      duration: 60,
      interviewer: '',
      location: '',
      meetingLink: '',
      notes: ''
    });

    toast({
      title: "Interview Scheduled",
      description: `Interview with ${formData.candidateName} has been scheduled successfully.`,
    });
  };

  const handleStatusUpdate = (id: string, newStatus: Interview['status']) => {
    setInterviews(prev => 
      prev.map(interview => 
        interview.id === id ? { ...interview, status: newStatus } : interview
      )
    );

    toast({
      title: "Interview Updated",
      description: `Interview status updated to ${newStatus}.`,
    });
  };

  const handleDeleteInterview = (id: string) => {
    setInterviews(prev => prev.filter(interview => interview.id !== id));
    toast({
      title: "Interview Deleted",
      description: "Interview has been deleted successfully.",
    });
  };

  const getStatusColor = (status: Interview['status']) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'rescheduled': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: Interview['type']) => {
    switch (type) {
      case 'video': return <Video className="h-4 w-4" />;
      case 'phone': return <Phone className="h-4 w-4" />;
      case 'in-person': return <MapPin className="h-4 w-4" />;
      default: return <Calendar className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Interview Scheduler</h2>
          <p className="text-muted-foreground">
            Schedule and manage candidate interviews
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Schedule Interview
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Schedule New Interview</DialogTitle>
              <DialogDescription>
                Create a new interview appointment with a candidate
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="candidateName">Candidate Name</Label>
                <Input
                  id="candidateName"
                  value={formData.candidateName}
                  onChange={(e) => setFormData(prev => ({ ...prev, candidateName: e.target.value }))}
                  placeholder="Enter candidate name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="jobTitle">Job Title</Label>
                <Input
                  id="jobTitle"
                  value={formData.jobTitle}
                  onChange={(e) => setFormData(prev => ({ ...prev, jobTitle: e.target.value }))}
                  placeholder="Enter job title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Interview Type</Label>
                <Select value={formData.type} onValueChange={(value: Interview['type']) => setFormData(prev => ({ ...prev, type: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">Video Call</SelectItem>
                    <SelectItem value="phone">Phone Call</SelectItem>
                    <SelectItem value="in-person">In Person</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="interviewer">Interviewer</Label>
                <Input
                  id="interviewer"
                  value={formData.interviewer}
                  onChange={(e) => setFormData(prev => ({ ...prev, interviewer: e.target.value }))}
                  placeholder="Enter interviewer name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Time</Label>
                <Input
                  id="time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                  placeholder="60"
                />
              </div>
              {formData.type === 'video' && (
                <div className="space-y-2">
                  <Label htmlFor="meetingLink">Meeting Link</Label>
                  <Input
                    id="meetingLink"
                    value={formData.meetingLink}
                    onChange={(e) => setFormData(prev => ({ ...prev, meetingLink: e.target.value }))}
                    placeholder="https://meet.google.com/..."
                  />
                </div>
              )}
              {formData.type === 'in-person' && (
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="Conference Room A"
                  />
                </div>
              )}
              <div className="col-span-2 space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Add any notes about the interview..."
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateInterview}>
                Schedule Interview
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {interviews.map((interview) => (
          <Card key={interview.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                    {getTypeIcon(interview.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-semibold text-lg">{interview.candidateName}</h3>
                      <Badge variant="outline">{interview.jobTitle}</Badge>
                      <Badge className={getStatusColor(interview.status)}>
                        {interview.status}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(interview.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{interview.time} ({interview.duration} min)</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span>Interviewer: {interview.interviewer}</span>
                        </div>
                      </div>
                      {interview.location && (
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-4 w-4" />
                          <span>{interview.location}</span>
                        </div>
                      )}
                      {interview.meetingLink && (
                        <div className="flex items-center space-x-1">
                          <Video className="h-4 w-4" />
                          <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            Join Meeting
                          </a>
                        </div>
                      )}
                      {interview.notes && (
                        <div className="mt-2">
                          <p className="text-sm">{interview.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {interview.status === 'scheduled' && (
                    <>
                      <Select value={interview.status} onValueChange={(value: Interview['status']) => handleStatusUpdate(interview.id, value)}>
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="scheduled">Scheduled</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                          <SelectItem value="rescheduled">Rescheduled</SelectItem>
                        </SelectContent>
                      </Select>
                    </>
                  )}
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDeleteInterview(interview.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {interviews.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No interviews scheduled</h3>
            <p className="text-muted-foreground mb-6">
              Get started by scheduling your first interview
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Schedule Interview
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default InterviewScheduler;
