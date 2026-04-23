import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { 
  MoreHorizontal, 
  Calendar, 
  FileText, 
  Mail, 
  Phone,
  Star,
  ExternalLink,
  MessageSquare
} from 'lucide-react';
import { PipelineCandidate } from '@/hooks/recruitment/usePipelineCandidates';
import { cn } from '@/lib/utils';

interface PipelineCandidateCardProps {
  candidate: PipelineCandidate;
  index: number;
  onScheduleInterview?: (candidate: PipelineCandidate) => void;
  onViewDetails?: (candidate: PipelineCandidate) => void;
  onAddNote?: (candidate: PipelineCandidate) => void;
}

const PipelineCandidateCard: React.FC<PipelineCandidateCardProps> = ({
  candidate,
  index,
  onScheduleInterview,
  onViewDetails,
  onAddNote
}) => {
  const initials = `${candidate.first_name?.[0] || ''}${candidate.last_name?.[0] || ''}`.toUpperCase();
  
  const getMatchScoreColor = (score?: number) => {
    if (!score) return 'bg-muted text-muted-foreground';
    if (score >= 80) return 'bg-emerald-100 text-emerald-700';
    if (score >= 60) return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  return (
    <Draggable draggableId={candidate.id} index={index}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={cn(
            'mb-3 cursor-grab active:cursor-grabbing transition-shadow',
            snapshot.isDragging && 'shadow-lg ring-2 ring-primary/20'
          )}
        >
          <CardContent className="p-3">
            {/* Header */}
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs bg-primary/10 text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <h4 className="font-medium text-sm truncate">
                    {candidate.first_name} {candidate.last_name}
                  </h4>
                  {candidate.current_position && (
                    <p className="text-xs text-muted-foreground truncate">
                      {candidate.current_position}
                      {candidate.current_company && ` @ ${candidate.current_company}`}
                    </p>
                  )}
                </div>
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-6 w-6">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onViewDetails?.(candidate)}>
                    <FileText className="mr-2 h-4 w-4" />
                    View Details
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onScheduleInterview?.(candidate)}>
                    <Calendar className="mr-2 h-4 w-4" />
                    Schedule Interview
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onAddNote?.(candidate)}>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Add Note
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Mail className="mr-2 h-4 w-4" />
                    Send Email
                  </DropdownMenuItem>
                  {candidate.phone && (
                    <DropdownMenuItem>
                      <Phone className="mr-2 h-4 w-4" />
                      Call
                    </DropdownMenuItem>
                  )}
                  {candidate.resume_url && (
                    <DropdownMenuItem asChild>
                      <a href={candidate.resume_url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        View Resume
                      </a>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Job Title if applied */}
            {candidate.job_title && (
              <div className="mb-2">
                <Badge variant="outline" className="text-xs">
                  {candidate.job_title}
                </Badge>
              </div>
            )}

            {/* Skills */}
            {candidate.skills && candidate.skills.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {candidate.skills.slice(0, 3).map((skill, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs py-0">
                    {skill}
                  </Badge>
                ))}
                {candidate.skills.length > 3 && (
                  <Badge variant="secondary" className="text-xs py-0">
                    +{candidate.skills.length - 3}
                  </Badge>
                )}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between pt-2 border-t">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {candidate.experience_years !== undefined && (
                  <span>{candidate.experience_years}y exp</span>
                )}
                {candidate.source && (
                  <Badge variant="outline" className="text-xs py-0">
                    {candidate.source}
                  </Badge>
                )}
              </div>
              
              {candidate.match_score !== undefined && (
                <div className={cn(
                  'flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium',
                  getMatchScoreColor(candidate.match_score)
                )}>
                  <Star className="h-3 w-3" />
                  {candidate.match_score}%
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </Draggable>
  );
};

export default PipelineCandidateCard;
