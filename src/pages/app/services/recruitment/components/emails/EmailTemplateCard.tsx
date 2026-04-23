import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Mail, MoreHorizontal, Edit, Trash2, Copy, Sparkles } from 'lucide-react';
import { EmailTemplate } from '@/hooks/recruitment/useRecruitmentEmails';
import { cn } from '@/lib/utils';

interface EmailTemplateCardProps {
  template: EmailTemplate;
  onEdit: (template: EmailTemplate) => void;
  onDelete: (id: string) => void;
  onDuplicate: (template: EmailTemplate) => void;
  onUse: (template: EmailTemplate) => void;
}

const EmailTemplateCard: React.FC<EmailTemplateCardProps> = ({
  template,
  onEdit,
  onDelete,
  onDuplicate,
  onUse
}) => {
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'interview':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'offer':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'rejection':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'follow_up':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getPreview = (content: string) => {
    // Strip HTML and truncate
    const text = content.replace(/<[^>]*>/g, '').replace(/\{\{.*?\}\}/g, '...');
    return text.length > 120 ? text.substring(0, 120) + '...' : text;
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-full bg-primary/10 text-primary">
              <Mail className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base">{template.template_name}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className={getCategoryColor(template.template_category)}>
                  {template.template_category.replace('_', ' ')}
                </Badge>
                {template.ai_generated && (
                  <Badge variant="outline" className="text-xs">
                    <Sparkles className="h-3 w-3 mr-1" />
                    AI Generated
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(template)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDuplicate(template)}>
                <Copy className="mr-2 h-4 w-4" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete(template.id)}
                className="text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          {getPreview(template.template_content)}
        </p>
        <div className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            Used {template.usage_count || 0} times
            {template.effectiveness_score && (
              <span className="ml-2">
                • {Math.round(template.effectiveness_score * 100)}% effective
              </span>
            )}
          </div>
          <Button size="sm" onClick={() => onUse(template)}>
            Use Template
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmailTemplateCard;
