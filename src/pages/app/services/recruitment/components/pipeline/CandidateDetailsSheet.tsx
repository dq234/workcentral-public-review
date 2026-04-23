import React from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Mail, 
  Phone, 
  Briefcase, 
  GraduationCap, 
  ExternalLink,
  Linkedin,
  FileText,
  Calendar,
  Star
} from 'lucide-react';
import { PipelineCandidate, PIPELINE_STAGES } from '@/hooks/recruitment/usePipelineCandidates';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface CandidateDetailsSheetProps {
  candidate: PipelineCandidate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CandidateDetailsSheet: React.FC<CandidateDetailsSheetProps> = ({
  candidate,
  open,
  onOpenChange
}) => {
  if (!candidate) return null;

  const initials = `${candidate.first_name?.[0] || ''}${candidate.last_name?.[0] || ''}`.toUpperCase();
  const stage = PIPELINE_STAGES.find(s => s.id === candidate.status);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <div className="flex items-start gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-lg bg-primary/10 text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <SheetTitle className="text-xl">
                {candidate.first_name} {candidate.last_name}
              </SheetTitle>
              <SheetDescription className="flex items-center gap-2 mt-1">
                {candidate.current_position && (
                  <span>{candidate.current_position}</span>
                )}
                {candidate.current_company && (
                  <>
                    <span>@</span>
                    <span>{candidate.current_company}</span>
                  </>
                )}
              </SheetDescription>
              {stage && (
                <Badge className={cn('mt-2', stage.bgColor, stage.color, stage.borderColor)}>
                  {stage.title}
                </Badge>
              )}
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-200px)] mt-6 pr-4">
          <div className="space-y-6">
            {/* Contact Information */}
            <section>
              <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wider">
                Contact
              </h3>
              <div className="space-y-3">
                <a 
                  href={`mailto:${candidate.email}`}
                  className="flex items-center gap-3 text-sm hover:text-primary transition-colors"
                >
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  {candidate.email}
                </a>
                {candidate.phone && (
                  <a 
                    href={`tel:${candidate.phone}`}
                    className="flex items-center gap-3 text-sm hover:text-primary transition-colors"
                  >
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    {candidate.phone}
                  </a>
                )}
                {candidate.linkedin_url && (
                  <a 
                    href={candidate.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm hover:text-primary transition-colors"
                  >
                    <Linkedin className="h-4 w-4 text-muted-foreground" />
                    LinkedIn Profile
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </section>

            <Separator />

            {/* Experience */}
            <section>
              <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wider">
                Experience
              </h3>
              <div className="space-y-3">
                {candidate.experience_years !== undefined && (
                  <div className="flex items-center gap-3 text-sm">
                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                    {candidate.experience_years} years of experience
                  </div>
                )}
                {candidate.current_position && (
                  <div className="flex items-center gap-3 text-sm">
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    Currently: {candidate.current_position}
                    {candidate.current_company && ` at ${candidate.current_company}`}
                  </div>
                )}
              </div>
            </section>

            <Separator />

            {/* Skills */}
            {candidate.skills && candidate.skills.length > 0 && (
              <>
                <section>
                  <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wider">
                    Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {candidate.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </section>
                <Separator />
              </>
            )}

            {/* Application Details */}
            {candidate.job_title && (
              <>
                <section>
                  <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wider">
                    Application
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      Applied for: {candidate.job_title}
                    </div>
                    {candidate.application_date && (
                      <div className="flex items-center gap-3 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        Applied: {format(new Date(candidate.application_date), 'MMM d, yyyy')}
                      </div>
                    )}
                    {candidate.match_score !== undefined && (
                      <div className="flex items-center gap-3 text-sm">
                        <Star className="h-4 w-4 text-muted-foreground" />
                        Match Score: {candidate.match_score}%
                      </div>
                    )}
                  </div>
                </section>
                <Separator />
              </>
            )}

            {/* Source */}
            <section>
              <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wider">
                Source
              </h3>
              <Badge variant="outline">
                {candidate.source || 'Direct'}
              </Badge>
            </section>

            {/* Documents */}
            {candidate.resume_url && (
              <>
                <Separator />
                <section>
                  <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wider">
                    Documents
                  </h3>
                  <Button variant="outline" size="sm" asChild>
                    <a href={candidate.resume_url} target="_blank" rel="noopener noreferrer">
                      <FileText className="h-4 w-4 mr-2" />
                      View Resume
                      <ExternalLink className="h-3 w-3 ml-2" />
                    </a>
                  </Button>
                </section>
              </>
            )}

            {/* Timestamps */}
            <Separator />
            <section className="text-xs text-muted-foreground">
              <p>Created: {format(new Date(candidate.created_at), 'MMM d, yyyy HH:mm')}</p>
              <p>Updated: {format(new Date(candidate.updated_at), 'MMM d, yyyy HH:mm')}</p>
            </section>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};

export default CandidateDetailsSheet;
