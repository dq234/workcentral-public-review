import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Clock, AlertTriangle, Calendar, Users, Target } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

interface ProgressEvent {
  id: string;
  event_type: string;
  event_title: string;
  event_description: string;
  progress_percentage: number;
  is_visible_to_client: boolean;
  metadata: any;
  created_at: string;
  client_project_id: string;
  created_by: string;
}

interface ProjectProgressTrackingProps {
  projectId: string;
}

export default function ProjectProgressTracking({ projectId }: ProjectProgressTrackingProps) {
  const [progressEvents, setProgressEvents] = useState<ProgressEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentProgress, setCurrentProgress] = useState(0);

  useEffect(() => {
    loadProgressEvents();
  }, [projectId]);

  const loadProgressEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('project_progress_events')
        .select('*')
        .eq('client_project_id', projectId)
        .eq('is_visible_to_client', true)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setProgressEvents(data || []);
      
      // Calculate current progress from latest event
      if (data && data.length > 0) {
        const latestProgress = Math.max(...data.map(event => event.progress_percentage || 0));
        setCurrentProgress(latestProgress);
      }
    } catch (error: any) {
      console.error('Error loading progress events:', error);
      toast.error('Failed to load project progress');
    } finally {
      setLoading(false);
    }
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'milestone_completed':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'candidate_sourced':
        return <Users className="h-5 w-5 text-blue-500" />;
      case 'interview_scheduled':
        return <Calendar className="h-5 w-5 text-orange-500" />;
      case 'status_update':
        return <Target className="h-5 w-5 text-purple-500" />;
      case 'deadline_updated':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getEventTypeLabel = (eventType: string) => {
    return eventType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const milestones = progressEvents.filter(event => event.metadata?.is_milestone);
  const regularEvents = progressEvents.filter(event => !event.metadata?.is_milestone);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Project Progress</CardTitle>
          <CardDescription>Track your recruitment project milestones and updates</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-sm text-muted-foreground">{currentProgress}%</span>
            </div>
            <Progress value={currentProgress} className="h-3" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{milestones.length}</div>
                <div className="text-sm text-muted-foreground">Milestones Reached</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{regularEvents.length}</div>
                <div className="text-sm text-muted-foreground">Progress Updates</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{progressEvents.length}</div>
                <div className="text-sm text-muted-foreground">Total Events</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Milestones */}
      {milestones.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Key Milestones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {milestones.map((milestone) => (
                <div key={milestone.id} className="flex items-start gap-4 p-4 border rounded-lg">
                  <div className="flex-shrink-0">
                    {getEventIcon(milestone.event_type)}
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium">{milestone.event_title}</h4>
                        <p className="text-sm text-muted-foreground">{milestone.event_description}</p>
                      </div>
                      <Badge variant="outline" className="ml-2">
                        {milestone.progress_percentage}%
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{getEventTypeLabel(milestone.event_type)}</span>
                      <span>•</span>
                      <span>{formatDistanceToNow(new Date(milestone.created_at), { addSuffix: true })}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Project Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          {progressEvents.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No progress updates yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {progressEvents.map((event, index) => (
                <div key={event.id} className="relative">
                  {index < progressEvents.length - 1 && (
                    <div className="absolute left-6 top-8 bottom-0 w-px bg-border"></div>
                  )}
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 bg-background border rounded-full p-2">
                      {getEventIcon(event.event_type)}
                    </div>
                    <div className="flex-1 pb-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium">{event.event_title}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{event.event_description}</p>
                          {event.metadata && (
                            <div className="mt-2 text-xs text-muted-foreground">
                              {Object.entries(event.metadata).map(([key, value]) => (
                                <div key={key}>
                                  <strong>{key.replace('_', ' ')}:</strong> {String(value)}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          {event.metadata?.is_milestone && (
                            <Badge variant="default" className="text-xs">
                              Milestone
                            </Badge>
                          )}
                          <Badge variant="outline" className="text-xs">
                            {event.progress_percentage || 0}%
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span>{getEventTypeLabel(event.event_type)}</span>
                        <span>•</span>
                        <span>{formatDistanceToNow(new Date(event.created_at), { addSuffix: true })}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}