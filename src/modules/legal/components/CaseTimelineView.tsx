import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Clock, CheckCircle, AlertCircle, Calendar, FileText, MessageSquare } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { AddActivityModal } from './AddActivityModal';

interface CaseActivity {
  id: string;
  activity_type: string;
  title: string;
  description?: string;
  due_date?: string;
  completed_at?: string;
  created_at: string;
  assigned_to?: string;
  metadata?: any;
}

interface CaseTimelineViewProps {
  caseId: string;
}

export const CaseTimelineView: React.FC<CaseTimelineViewProps> = ({ caseId }) => {
  const [activities, setActivities] = useState<CaseActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    fetchActivities();
  }, [caseId]);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('legal_case_activities')
        .select('*')
        .eq('case_id', caseId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setActivities(data || []);
    } catch (err) {
      console.error('Error fetching activities:', err);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'hearing':
      case 'court_date':
        return <Calendar className="h-4 w-4" />;
      case 'document':
      case 'filing':
        return <FileText className="h-4 w-4" />;
      case 'communication':
      case 'correspondence':
        return <MessageSquare className="h-4 w-4" />;
      case 'task':
      case 'deadline':
        return <Clock className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getActivityColor = (activity: CaseActivity) => {
    if (activity.completed_at) {
      return 'text-green-600 bg-green-100';
    }
    if (activity.due_date && new Date(activity.due_date) < new Date()) {
      return 'text-red-600 bg-red-100';
    }
    return 'text-blue-600 bg-blue-100';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const markActivityComplete = async (activityId: string) => {
    try {
      const { error } = await supabase
        .from('legal_case_activities')
        .update({ completed_at: new Date().toISOString() })
        .eq('id', activityId);

      if (error) throw error;
      fetchActivities();
    } catch (err) {
      console.error('Error marking activity complete:', err);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading timeline...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Case Timeline</h3>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Activity
        </Button>
      </div>

      {activities.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium">No activities recorded</p>
            <p className="text-muted-foreground">Add your first activity to start tracking case progress</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {activities.map((activity, index) => (
            <Card key={activity.id}>
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-full ${getActivityColor(activity)}`}>
                    {activity.completed_at ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      getActivityIcon(activity.activity_type)
                    )}
                  </div>
                  
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium">{activity.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {activity.description}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge variant="outline" className="text-xs">
                          {activity.activity_type.replace('_', ' ')}
                        </Badge>
                        {!activity.completed_at && activity.due_date && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => markActivityComplete(activity.id)}
                          >
                            Mark Complete
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Created: {formatDate(activity.created_at)}</span>
                      {activity.due_date && (
                        <span className={activity.completed_at ? '' : 'font-medium'}>
                          Due: {formatDate(activity.due_date)}
                        </span>
                      )}
                      {activity.completed_at && (
                        <span className="text-green-600">
                          Completed: {formatDate(activity.completed_at)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AddActivityModal
        open={showAddModal}
        onOpenChange={setShowAddModal}
        caseId={caseId}
        onSuccess={() => {
          fetchActivities();
          setShowAddModal(false);
        }}
      />
    </div>
  );
};