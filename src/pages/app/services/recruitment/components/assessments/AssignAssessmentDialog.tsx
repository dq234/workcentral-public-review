import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, FileText, Code, Users, Brain, Lightbulb } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { AssessmentTemplate, defaultAssessmentTemplates } from '@/hooks/recruitment/useRecruitmentAssessments';

// Helper to fetch data without TypeScript deep instantiation issues
const fetchFromSupabase = async (table: string, select: string, filters: Record<string, any> = {}) => {
  const { supabase } = await import('@/integrations/supabase/client');
  let query = (supabase as any).from(table).select(select);
  Object.entries(filters).forEach(([key, value]) => {
    query = query.eq(key, value);
  });
  return query;
};

interface Application {
  id: string;
  candidate: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  job: {
    id: string;
    title: string;
  };
}

interface AssignAssessmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAssign: (
    applicationId: string,
    template: AssessmentTemplate,
    dueDate?: string,
    candidateInfo?: { id: string; first_name: string; last_name: string; email: string },
    jobInfo?: { id: string; title: string }
  ) => Promise<any>;
}

const typeIcons: Record<string, React.ComponentType<{className?: string}>> = {
  technical: Code,
  behavioral: Users,
  skills: Lightbulb,
  cognitive: Brain
};

const AssignAssessmentDialog: React.FC<AssignAssessmentDialogProps> = ({
  open,
  onOpenChange,
  onAssign
}) => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApplicationId, setSelectedApplicationId] = useState<string>('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [dueDate, setDueDate] = useState<Date>();
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      fetchApplications();
    }
  }, [open]);

  const fetchApplications = async () => {
    setIsLoading(true);
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      // Fetch applications using dynamic import to avoid type issues
      const appsResponse = await fetchFromSupabase(
        'recruitment_applications', 
        'id, candidate_id, job_posting_id, status',
        { user_id: userData.user.id }
      );

      const appsData = (appsResponse.data || []) as any[];
      
      const validApps = appsData.filter((app) => 
        ['screening', 'interview', 'assessment'].includes(app.status || '')
      );

      // Build applications list with candidate and job info
      const appsList: Application[] = [];
      
      for (const app of validApps) {
        const candidateResponse = await fetchFromSupabase(
          'recruitment_candidates',
          'id, first_name, last_name, email',
          { id: app.candidate_id }
        );
          
        const jobResponse = await fetchFromSupabase(
          'recruitment_job_postings',
          'id, title',
          { id: app.job_posting_id }
        );

        const candidate = candidateResponse.data?.[0];
        const job = jobResponse.data?.[0];

        if (candidate && job) {
          appsList.push({
            id: app.id,
            candidate,
            job
          });
        }
      }

      setApplications(appsList);
    } catch (err) {
      console.error('Error fetching applications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedApplicationId || !selectedTemplateId || !dueDate) return;

    const application = applications.find(a => a.id === selectedApplicationId);
    const template = defaultAssessmentTemplates.find(t => t.id === selectedTemplateId);
    
    if (!application || !template) return;

    setIsSubmitting(true);
    try {
      await onAssign(
        selectedApplicationId,
        template,
        dueDate.toISOString(),
        application.candidate,
        application.job
      );
      onOpenChange(false);
      resetForm();
    } catch (err) {
      console.error('Error assigning assessment:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSelectedApplicationId('');
    setSelectedTemplateId('');
    setDueDate(undefined);
  };

  const selectedTemplate = defaultAssessmentTemplates.find(t => t.id === selectedTemplateId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Assign Assessment</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Application Selection */}
          <div className="space-y-2">
            <Label>Select Candidate</Label>
            <Select value={selectedApplicationId} onValueChange={setSelectedApplicationId}>
              <SelectTrigger>
                <SelectValue placeholder={isLoading ? "Loading..." : "Choose a candidate"} />
              </SelectTrigger>
              <SelectContent>
                {applications.map(app => (
                  <SelectItem key={app.id} value={app.id}>
                    <div className="flex flex-col">
                      <span>{app.candidate.first_name} {app.candidate.last_name}</span>
                      <span className="text-xs text-muted-foreground">{app.job.title}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Template Selection */}
          <div className="space-y-2">
            <Label>Assessment Template</Label>
            <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose an assessment type" />
              </SelectTrigger>
              <SelectContent>
                {defaultAssessmentTemplates.map(template => {
                  const Icon = typeIcons[template.type] || FileText;
                  return (
                    <SelectItem key={template.id} value={template.id}>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        <span>{template.name}</span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            {selectedTemplate && (
              <p className="text-sm text-muted-foreground">
                {selectedTemplate.description} • {selectedTemplate.questions.length} questions • {selectedTemplate.time_limit_minutes} min
              </p>
            )}
          </div>

          {/* Due Date */}
          <div className="space-y-2">
            <Label>Due Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !dueDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dueDate ? format(dueDate, "PPP") : "Select due date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dueDate}
                  onSelect={setDueDate}
                  disabled={(date) => date < new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={!selectedApplicationId || !selectedTemplateId || !dueDate || isSubmitting}
          >
            {isSubmitting ? 'Assigning...' : 'Assign Assessment'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AssignAssessmentDialog;
