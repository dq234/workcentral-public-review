import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Loader2, Save, X } from 'lucide-react';
import { EmailTemplate } from '@/hooks/recruitment/useRecruitmentEmails';

interface CreateTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template?: EmailTemplate | null;
  onSave: (data: Partial<EmailTemplate>) => Promise<void>;
}

const VARIABLE_OPTIONS = [
  { value: 'candidate_name', label: 'Candidate Name' },
  { value: 'position_title', label: 'Position Title' },
  { value: 'company_name', label: 'Company Name' },
  { value: 'interview_date', label: 'Interview Date' },
  { value: 'interview_time', label: 'Interview Time' },
  { value: 'interview_location', label: 'Interview Location' },
  { value: 'recruiter_name', label: 'Recruiter Name' },
  { value: 'recruiter_email', label: 'Recruiter Email' }
];

const CreateTemplateDialog: React.FC<CreateTemplateDialogProps> = ({
  open,
  onOpenChange,
  template,
  onSave
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('recruitment');
  const [content, setContent] = useState('');
  const [variables, setVariables] = useState<string[]>([]);

  useEffect(() => {
    if (template) {
      setName(template.template_name);
      setCategory(template.template_category);
      setContent(template.template_content);
      setVariables(template.template_variables || []);
    } else {
      setName('');
      setCategory('recruitment');
      setContent('');
      setVariables(['candidate_name', 'position_title']);
    }
  }, [template, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await onSave({
        template_name: name,
        template_category: category,
        template_content: content,
        template_variables: variables
      });
      onOpenChange(false);
    } finally {
      setIsLoading(false);
    }
  };

  const insertVariable = (variable: string) => {
    setContent(prev => prev + `{{${variable}}}`);
    if (!variables.includes(variable)) {
      setVariables(prev => [...prev, variable]);
    }
  };

  const removeVariable = (variable: string) => {
    setVariables(prev => prev.filter(v => v !== variable));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{template ? 'Edit Template' : 'Create Template'}</DialogTitle>
          <DialogDescription>
            Create a reusable email template with dynamic variables
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Template Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Interview Invitation"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recruitment">Recruitment</SelectItem>
                  <SelectItem value="interview">Interview</SelectItem>
                  <SelectItem value="offer">Offer</SelectItem>
                  <SelectItem value="rejection">Rejection</SelectItem>
                  <SelectItem value="follow_up">Follow Up</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Variables</Label>
            <div className="flex flex-wrap gap-2 p-2 border rounded-md bg-muted/30">
              {VARIABLE_OPTIONS.map((v) => (
                <Badge
                  key={v.value}
                  variant={variables.includes(v.value) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => {
                    if (variables.includes(v.value)) {
                      removeVariable(v.value);
                    } else {
                      insertVariable(v.value);
                    }
                  }}
                >
                  {v.label}
                  {variables.includes(v.value) && (
                    <X className="ml-1 h-3 w-3" />
                  )}
                </Badge>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Click to add variable to content. Use format: {'{{variable_name}}'}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Email Content (HTML)</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="<p>Dear {{candidate_name}},</p>&#10;<p>We are pleased to inform you...</p>"
              rows={10}
              className="font-mono text-sm"
              required
            />
          </div>

          <div className="p-3 bg-muted rounded-md">
            <Label className="text-sm font-medium">Preview</Label>
            <div 
              className="mt-2 text-sm prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ 
                __html: content
                  .replace(/\{\{candidate_name\}\}/g, 'John Doe')
                  .replace(/\{\{position_title\}\}/g, 'Software Engineer')
                  .replace(/\{\{company_name\}\}/g, 'WorkCentral')
                  .replace(/\{\{interview_date\}\}/g, 'January 20, 2026')
                  .replace(/\{\{interview_time\}\}/g, '10:00 AM')
                  .replace(/\{\{.*?\}\}/g, '[variable]')
              }}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <Save className="mr-2 h-4 w-4" />
              {template ? 'Update Template' : 'Create Template'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateTemplateDialog;
