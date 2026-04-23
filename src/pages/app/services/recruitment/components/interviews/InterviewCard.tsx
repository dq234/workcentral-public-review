import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  Video,
  Phone,
  MapPin,
  Clock,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Calendar,
  MessageSquare,
  User
} from 'lucide-react';
import { format } from 'date-fns';
import { RecruitmentInterview } from '@/hooks/recruitment/useRecruitmentInterviews';
import { cn } from '@/lib/utils';

interface InterviewCardProps {
  interview: RecruitmentInterview;
  onMarkComplete: (id: string) => void;
  onCancel: (id: string) => void;
  onReschedule: (interview: RecruitmentInterview) => void;
  onAddFeedback: (interview: RecruitmentInterview) => void;
  compact?: boolean;
}

const InterviewCard: React.FC<InterviewCardProps> = ({
  interview,
  onMarkComplete,
  onCancel,
  onReschedule,
  onAddFeedback,
  compact = false
}) => {
  const getTypeIcon = () => {
    switch (interview.interview_type) {
      case 'video':
        return <Video className="h-4 w-4" />;
      case 'phone':
        return <Phone className="h-4 w-4" />;
      case 'in-person':
        return <MapPin className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const getStatusColor = () => {
    switch (interview.status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'rescheduled':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const isUpcoming = new Date(interview.scheduled_date) > new Date() && interview.status === 'scheduled';
  const isPast = new Date(interview.scheduled_date) < new Date();

  if (compact) {
    return (
      <div className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
        <div className="flex items-center gap-3">
          <div className={cn(
            "p-2 rounded-full",
            isUpcoming ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
          )}>
            {getTypeIcon()}
          </div>
          <div>
            <p className="font-medium text-sm">
              {interview.candidate?.first_name} {interview.candidate?.last_name}
            </p>
            <p className="text-xs text-muted-foreground">
              {format(new Date(interview.scheduled_date), 'h:mm a')} • {interview.duration_minutes || 60}min
            </p>
          </div>
        </div>
        <Badge variant="secondary" className={getStatusColor()}>
          {interview.status}
        </Badge>
      </div>
    );
  }

  return (
    <Card className={cn(
      "transition-all hover:shadow-md",
      isPast && interview.status === 'scheduled' && "border-yellow-500/50"
    )}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className={cn(
              "p-2.5 rounded-full",
              isUpcoming ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
            )}>
              {getTypeIcon()}
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold">
                {interview.candidate?.first_name} {interview.candidate?.last_name}
              </h4>
              <p className="text-sm text-muted-foreground">
                {interview.candidate?.current_position || 'Candidate'}
              </p>
              {interview.job && (
                <p className="text-sm text-primary">
                  For: {interview.job.title}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="secondary" className={getStatusColor()}>
              {interview.status}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {interview.status === 'scheduled' && (
                  <>
                    <DropdownMenuItem onClick={() => onMarkComplete(interview.id)}>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Mark Complete
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onReschedule(interview)}>
                      <Calendar className="mr-2 h-4 w-4" />
                      Reschedule
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={() => onCancel(interview.id)}
                      className="text-destructive"
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Cancel Interview
                    </DropdownMenuItem>
                  </>
                )}
                {interview.status === 'completed' && (
                  <DropdownMenuItem onClick={() => onAddFeedback(interview)}>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    {interview.candidate_feedback ? 'Edit Feedback' : 'Add Feedback'}
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4" />
            {format(new Date(interview.scheduled_date), 'MMM d, yyyy')}
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {format(new Date(interview.scheduled_date), 'h:mm a')}
          </div>
          <div className="flex items-center gap-1.5">
            {getTypeIcon()}
            <span className="capitalize">{interview.interview_type}</span>
          </div>
          {interview.duration_minutes && (
            <span>{interview.duration_minutes} min</span>
          )}
        </div>

        {interview.location && (
          <div className="mt-2 text-sm text-muted-foreground flex items-center gap-1.5">
            <MapPin className="h-4 w-4" />
            {interview.location}
          </div>
        )}

        {interview.meeting_link && (
          <div className="mt-3">
            <Button variant="outline" size="sm" asChild>
              <a href={interview.meeting_link} target="_blank" rel="noopener noreferrer">
                <Video className="mr-2 h-4 w-4" />
                Join Meeting
              </a>
            </Button>
          </div>
        )}

        {interview.rating && (
          <div className="mt-3 flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rating:</span>
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={cn(
                    "text-lg",
                    star <= interview.rating! ? "text-yellow-500" : "text-muted"
                  )}
                >
                  ★
                </span>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default InterviewCard;
