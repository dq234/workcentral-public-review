
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ContactActivity } from '../../types';
import { Calendar, Mail, Phone, Edit, MessageSquare, Clock, Plus, Trash2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useActivities } from '../../hooks/useActivities';
import ActivityForm from './ActivityForm';
import { format } from 'date-fns';
import { useToast } from '@/components/ui/use-toast';

interface ActivityTimelineProps {
  contactId: string;
  contactName?: string;
}

const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ contactId, contactName }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentActivity, setCurrentActivity] = useState<ContactActivity | undefined>();
  const { toast } = useToast();
  
  const {
    activities,
    isLoading,
    addActivityMutation,
    updateActivityMutation,
    completeActivityMutation,
    deleteActivityMutation
  } = useActivities(contactId);
  
  const getActivityIcon = (activityType: string) => {
    switch (activityType) {
      case 'email':
        return <Mail className="h-5 w-5 text-primary" />;
      case 'call':
        return <Phone className="h-5 w-5 text-primary" />;
      case 'meeting':
        return <Calendar className="h-5 w-5 text-primary" />;
      case 'note':
        return <Edit className="h-5 w-5 text-primary" />;
      default:
        return <MessageSquare className="h-5 w-5 text-primary" />;
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'PPp');
  };
  
  const handleAddActivity = () => {
    setCurrentActivity(undefined);
    setIsFormOpen(true);
  };
  
  const handleEditActivity = (activity: ContactActivity) => {
    setCurrentActivity(activity);
    setIsFormOpen(true);
  };
  
  const handleFormSubmit = (data: Partial<ContactActivity>) => {
    if (data.id) {
      // Update existing activity
      updateActivityMutation.mutate(data as ContactActivity, {
        onSuccess: () => {
          setIsFormOpen(false);
          toast({
            title: "Activity updated",
            description: "The activity has been updated successfully.",
          });
        },
        onError: (error) => {
          toast({
            title: "Error",
            description: "Failed to update activity. Please try again.",
            variant: "destructive",
          });
          console.error('Error updating activity:', error);
        }
      });
    } else {
      // Add new activity
      addActivityMutation.mutate(data as Omit<ContactActivity, 'id' | 'created_at' | 'updated_at' | 'user_id'>, {
        onSuccess: () => {
          setIsFormOpen(false);
          toast({
            title: "Activity added",
            description: "The activity has been added successfully.",
          });
        },
        onError: (error) => {
          toast({
            title: "Error",
            description: "Failed to add activity. Please try again.",
            variant: "destructive",
          });
          console.error('Error adding activity:', error);
        }
      });
    }
  };
  
  const handleCompleteActivity = (activityId: string) => {
    completeActivityMutation.mutate(activityId, {
      onSuccess: () => {
        toast({
          title: "Activity completed",
          description: "The activity has been marked as completed.",
        });
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: "Failed to complete activity. Please try again.",
          variant: "destructive",
        });
        console.error('Error completing activity:', error);
      }
    });
  };
  
  const handleDeleteActivity = (activityId: string) => {
    deleteActivityMutation.mutate(activityId, {
      onSuccess: () => {
        toast({
          title: "Activity deleted",
          description: "The activity has been deleted successfully.",
        });
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: "Failed to delete activity. Please try again.",
          variant: "destructive",
        });
        console.error('Error deleting activity:', error);
      }
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>
          {contactName ? `${contactName}'s Activity Timeline` : 'Activity Timeline'}
        </CardTitle>
        <Button size="sm" onClick={handleAddActivity}>
          <Plus className="h-4 w-4 mr-1" /> Add Activity
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center p-4">
            <Clock className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : activities.length > 0 ? (
          <div className="relative space-y-8">
            {/* Timeline vertical line */}
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-muted"></div>
            
            {activities.map((activity) => (
              <div key={activity.id} className="relative flex items-start group">
                {/* Activity Icon */}
                <div className="absolute left-0 rounded-full bg-primary/10 p-2">
                  {getActivityIcon(activity.activity_type)}
                </div>
                
                {/* Activity Content */}
                <div className="ml-12 space-y-1 w-full">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium">{activity.subject}</p>
                      {activity.details && (
                        <p className="text-sm text-muted-foreground">{activity.details}</p>
                      )}
                      <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                        <span>Created: {formatDate(activity.created_at)}</span>
                        {activity.scheduled_at && (
                          <span>Scheduled: {formatDate(activity.scheduled_at)}</span>
                        )}
                        {activity.completed_at && (
                          <span className="text-green-500">Completed: {formatDate(activity.completed_at)}</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {!activity.completed_at && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleCompleteActivity(activity.id)}
                          title="Mark as Completed"
                        >
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleEditActivity(activity)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDeleteActivity(activity.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            <p>No activities recorded yet.</p>
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-2"
              onClick={handleAddActivity}
            >
              <Plus className="h-4 w-4 mr-1" /> Add First Activity
            </Button>
          </div>
        )}
      </CardContent>
      
      {isFormOpen && (
        <ActivityForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleFormSubmit}
          contactId={contactId}
          activity={currentActivity}
          isSubmitting={addActivityMutation.isPending || updateActivityMutation.isPending}
        />
      )}
    </Card>
  );
};

export default ActivityTimeline;
