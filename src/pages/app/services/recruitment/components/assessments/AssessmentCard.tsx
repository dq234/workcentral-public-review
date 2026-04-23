import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  MoreHorizontal, 
  FileText, 
  CheckCircle, 
  Clock, 
  XCircle,
  Brain,
  Users,
  Code,
  Lightbulb,
  Eye,
  Edit,
  Send,
  Trash2
} from 'lucide-react';
import { RecruitmentAssessment } from '@/hooks/recruitment/useRecruitmentAssessments';
import { format } from 'date-fns';

interface AssessmentCardProps {
  assessment: RecruitmentAssessment;
  onView: (assessment: RecruitmentAssessment) => void;
  onGrade: (assessment: RecruitmentAssessment) => void;
  onSendReminder: (assessment: RecruitmentAssessment) => void;
  onCancel: (assessment: RecruitmentAssessment) => void;
}

const typeIcons = {
  technical: Code,
  behavioral: Users,
  skills: Lightbulb,
  cognitive: Brain
};

const statusConfig = {
  pending: { label: 'Pending', variant: 'secondary' as const, icon: Clock },
  in_progress: { label: 'In Progress', variant: 'default' as const, icon: FileText },
  completed: { label: 'Completed', variant: 'outline' as const, icon: CheckCircle },
  graded: { label: 'Graded', variant: 'default' as const, icon: CheckCircle },
  cancelled: { label: 'Cancelled', variant: 'destructive' as const, icon: XCircle }
};

const AssessmentCard: React.FC<AssessmentCardProps> = ({
  assessment,
  onView,
  onGrade,
  onSendReminder,
  onCancel
}) => {
  const TypeIcon = typeIcons[assessment.assessment_type] || FileText;
  const status = statusConfig[assessment.status] || statusConfig.pending;
  const StatusIcon = status.icon;

  const isOverdue = assessment.due_date && 
    new Date(assessment.due_date) < new Date() && 
    !['completed', 'graded', 'cancelled'].includes(assessment.status);

  const scorePercentage = assessment.score !== undefined 
    ? Math.round((assessment.score / assessment.max_score) * 100) 
    : null;

  return (
    <Card className={`hover:shadow-md transition-shadow ${isOverdue ? 'border-destructive' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <TypeIcon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">{assessment.title}</h3>
              <p className="text-sm text-muted-foreground capitalize">
                {assessment.assessment_type} Assessment
              </p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(assessment)}>
                <Eye className="h-4 w-4 mr-2" />
                View Details
              </DropdownMenuItem>
              {['completed'].includes(assessment.status) && (
                <DropdownMenuItem onClick={() => onGrade(assessment)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Grade Assessment
                </DropdownMenuItem>
              )}
              {['pending', 'in_progress'].includes(assessment.status) && (
                <DropdownMenuItem onClick={() => onSendReminder(assessment)}>
                  <Send className="h-4 w-4 mr-2" />
                  Send Reminder
                </DropdownMenuItem>
              )}
              {!['completed', 'graded', 'cancelled'].includes(assessment.status) && (
                <DropdownMenuItem 
                  onClick={() => onCancel(assessment)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Cancel
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Candidate & Job Info */}
        {(assessment.candidate || assessment.job) && (
          <div className="text-sm">
            {assessment.candidate && (
              <p className="font-medium">
                {assessment.candidate.first_name} {assessment.candidate.last_name}
              </p>
            )}
            {assessment.job && (
              <p className="text-muted-foreground">{assessment.job.title}</p>
            )}
          </div>
        )}

        {/* Status & Score */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant={status.variant} className="flex items-center gap-1">
              <StatusIcon className="h-3 w-3" />
              {status.label}
            </Badge>
            {isOverdue && (
              <Badge variant="destructive">Overdue</Badge>
            )}
          </div>
          {scorePercentage !== null && (
            <div className={`text-sm font-medium ${
              scorePercentage >= 70 ? 'text-green-600' : 
              scorePercentage >= 50 ? 'text-yellow-600' : 'text-red-600'
            }`}>
              Score: {scorePercentage}%
            </div>
          )}
        </div>

        {/* Meta Info */}
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{assessment.questions.length} questions</span>
          {assessment.time_limit_minutes && (
            <span>{assessment.time_limit_minutes} min</span>
          )}
        </div>

        {/* Due Date */}
        {assessment.due_date && (
          <div className="text-sm text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Due: {format(new Date(assessment.due_date), 'MMM d, yyyy')}
          </div>
        )}

        {/* Feedback Preview */}
        {assessment.feedback && (
          <p className="text-sm text-muted-foreground line-clamp-2 italic">
            "{assessment.feedback}"
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default AssessmentCard;
