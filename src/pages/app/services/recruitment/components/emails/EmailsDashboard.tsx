import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Mail,
  Plus,
  Search,
  Send,
  FileText,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { useRecruitmentEmails, EmailTemplate } from '@/hooks/recruitment/useRecruitmentEmails';
import EmailTemplateCard from './EmailTemplateCard';
import SendEmailDialog from './SendEmailDialog';
import CreateTemplateDialog from './CreateTemplateDialog';

const EmailsDashboard: React.FC = () => {
  const {
    templates,
    isLoading,
    isSending,
    fetchTemplates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    sendRecruitmentEmail
  } = useRecruitmentEmails();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sendDialogOpen, setSendDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.template_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || template.template_category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleUseTemplate = (template: EmailTemplate) => {
    setSelectedTemplate(template);
    setSendDialogOpen(true);
  };

  const handleEditTemplate = (template: EmailTemplate) => {
    setEditingTemplate(template);
    setCreateDialogOpen(true);
  };

  const handleDuplicateTemplate = async (template: EmailTemplate) => {
    await createTemplate({
      template_name: `${template.template_name} (Copy)`,
      template_category: template.template_category,
      template_content: template.template_content,
      template_variables: template.template_variables,
      ai_generated: false
    });
  };

  const handleSendEmail = async (params: any) => {
    await sendRecruitmentEmail(params);
  };

  const handleSaveTemplate = async (data: Partial<EmailTemplate>) => {
    if (editingTemplate) {
      await updateTemplate(editingTemplate.id, data);
    } else {
      await createTemplate(data);
    }
    setEditingTemplate(null);
  };

  // Default templates if none exist
  const defaultTemplates = [
    {
      name: 'Application Received',
      category: 'recruitment',
      description: 'Confirm receipt of job application'
    },
    {
      name: 'Interview Invitation',
      category: 'interview',
      description: 'Invite candidate to interview'
    },
    {
      name: 'Offer Letter',
      category: 'offer',
      description: 'Extend job offer to candidate'
    },
    {
      name: 'Rejection Notice',
      category: 'rejection',
      description: 'Politely decline candidate'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10 text-primary">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{templates.length}</p>
                <p className="text-sm text-muted-foreground">Templates</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">0</p>
                <p className="text-sm text-muted-foreground">Sent Today</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">0</p>
                <p className="text-sm text-muted-foreground">This Week</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {templates.filter(t => t.ai_generated).length}
                </p>
                <p className="text-sm text-muted-foreground">AI Generated</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-[250px]"
            />
          </div>

          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="recruitment">Recruitment</SelectItem>
              <SelectItem value="interview">Interview</SelectItem>
              <SelectItem value="offer">Offer</SelectItem>
              <SelectItem value="rejection">Rejection</SelectItem>
              <SelectItem value="follow_up">Follow Up</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchTemplates}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button size="sm" onClick={() => setSendDialogOpen(true)}>
            <Send className="h-4 w-4 mr-2" />
            Quick Send
          </Button>
          <Button size="sm" onClick={() => {
            setEditingTemplate(null);
            setCreateDialogOpen(true);
          }}>
            <Plus className="h-4 w-4 mr-2" />
            New Template
          </Button>
        </div>
      </div>

      {/* Templates Grid */}
      {isLoading ? (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="animate-pulse text-muted-foreground">Loading templates...</div>
          </CardContent>
        </Card>
      ) : filteredTemplates.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Mail className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">No templates found</h3>
            <p className="text-muted-foreground text-sm mb-4">
              {searchQuery 
                ? 'Try adjusting your search or filters'
                : 'Create your first email template to get started'}
            </p>
            {!searchQuery && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">Quick start with these templates:</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {defaultTemplates.map((t) => (
                    <Button
                      key={t.name}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() => {
                        createTemplate({
                          template_name: t.name,
                          template_category: t.category,
                          template_content: `<p>Dear {{candidate_name}},</p><p>${t.description}...</p><p>Best regards,<br/>The Recruitment Team</p>`,
                          template_variables: ['candidate_name', 'position_title', 'company_name']
                        });
                      }}
                    >
                      {t.name}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.map(template => (
            <EmailTemplateCard
              key={template.id}
              template={template}
              onEdit={handleEditTemplate}
              onDelete={deleteTemplate}
              onDuplicate={handleDuplicateTemplate}
              onUse={handleUseTemplate}
            />
          ))}
        </div>
      )}

      {/* Dialogs */}
      <SendEmailDialog
        open={sendDialogOpen}
        onOpenChange={setSendDialogOpen}
        template={selectedTemplate}
        onSend={handleSendEmail}
        isSending={isSending}
      />

      <CreateTemplateDialog
        open={createDialogOpen}
        onOpenChange={(open) => {
          setCreateDialogOpen(open);
          if (!open) setEditingTemplate(null);
        }}
        template={editingTemplate}
        onSave={handleSaveTemplate}
      />
    </div>
  );
};

export default EmailsDashboard;
