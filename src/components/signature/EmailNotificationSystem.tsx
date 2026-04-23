import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { 
  Mail, 
  Send, 
  Clock, 
  Bell, 
  Users, 
  MessageSquare,
  Settings,
  Calendar,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Eye,
  Edit,
  Plus,
  X
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface EmailTemplate {
  id: string;
  name: string;
  type: 'initial' | 'reminder' | 'completion' | 'expiration' | 'declined' | 'custom';
  subject: string;
  content: string;
  variables: string[];
  isActive: boolean;
  created_at: string;
  updated_at: string;
}

interface NotificationRule {
  id: string;
  name: string;
  trigger: 'document_sent' | 'signature_pending' | 'signature_completed' | 'document_expired' | 'document_declined';
  recipients: string[];
  templateId: string;
  delay: number; // hours
  isActive: boolean;
  conditions?: {
    documentStatus?: string[];
    signerRole?: string[];
  };
}

interface EmailActivity {
  id: string;
  recipientEmail: string;
  recipientName: string;
  subject: string;
  templateType: string;
  status: 'sent' | 'delivered' | 'opened' | 'clicked' | 'failed';
  sentAt: string;
  openedAt?: string;
  clickedAt?: string;
  errorMessage?: string;
}

const EmailNotificationSystem: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'templates' | 'rules' | 'activity'>('templates');
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [showRuleDialog, setShowRuleDialog] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [editingRule, setEditingRule] = useState<NotificationRule | null>(null);

  // Mock data
  const [templates] = useState<EmailTemplate[]>([
    {
      id: '1',
      name: 'Document Signature Request',
      type: 'initial',
      subject: 'Please sign: {{document_title}}',
      content: 'Hello {{signer_name}},\n\nYou have been requested to sign the document "{{document_title}}".\n\nPlease click the link below to review and sign:\n{{signing_link}}\n\nThis request will expire on {{expiration_date}}.\n\nBest regards,\n{{sender_name}}',
      variables: ['document_title', 'signer_name', 'signing_link', 'expiration_date', 'sender_name'],
      isActive: true,
      created_at: '2024-01-01',
      updated_at: '2024-01-15'
    },
    {
      id: '2',
      name: 'Signature Reminder',
      type: 'reminder',
      subject: 'Reminder: Please sign {{document_title}}',
      content: 'Hello {{signer_name}},\n\nThis is a friendly reminder that you have a pending signature request for "{{document_title}}".\n\nPlease sign the document at your earliest convenience:\n{{signing_link}}\n\nThis request will expire on {{expiration_date}}.\n\nThank you,\n{{sender_name}}',
      variables: ['document_title', 'signer_name', 'signing_link', 'expiration_date', 'sender_name'],
      isActive: true,
      created_at: '2024-01-01',
      updated_at: '2024-01-10'
    }
  ]);

  const [rules] = useState<NotificationRule[]>([
    {
      id: '1',
      name: 'Initial Signature Request',
      trigger: 'document_sent',
      recipients: ['signers'],
      templateId: '1',
      delay: 0,
      isActive: true
    },
    {
      id: '2',
      name: 'Daily Reminder',
      trigger: 'signature_pending',
      recipients: ['pending_signers'],
      templateId: '2',
      delay: 24,
      isActive: true,
      conditions: {
        documentStatus: ['sent', 'in_progress']
      }
    }
  ]);

  const [activity] = useState<EmailActivity[]>([
    {
      id: '1',
      recipientEmail: 'john@acme.com',
      recipientName: 'John Smith',
      subject: 'Please sign: Service Agreement',
      templateType: 'initial',
      status: 'opened',
      sentAt: '2024-01-15T10:00:00Z',
      openedAt: '2024-01-15T10:30:00Z'
    },
    {
      id: '2',
      recipientEmail: 'jane@acme.com',
      recipientName: 'Jane Doe',
      subject: 'Reminder: Please sign Service Agreement',
      templateType: 'reminder',
      status: 'sent',
      sentAt: '2024-01-15T14:00:00Z'
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent': return 'bg-blue-500/10 text-blue-700 border-blue-200';
      case 'delivered': return 'bg-green-500/10 text-green-700 border-green-200';
      case 'opened': return 'bg-purple-500/10 text-purple-700 border-purple-200';
      case 'clicked': return 'bg-orange-500/10 text-orange-700 border-orange-200';
      case 'failed': return 'bg-red-500/10 text-red-700 border-red-200';
      default: return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent': return <Send className="h-4 w-4" />;
      case 'delivered': return <CheckCircle className="h-4 w-4" />;
      case 'opened': return <Eye className="h-4 w-4" />;
      case 'clicked': return <MessageSquare className="h-4 w-4" />;
      case 'failed': return <AlertCircle className="h-4 w-4" />;
      default: return <Mail className="h-4 w-4" />;
    }
  };

  const getTemplateTypeColor = (type: string) => {
    switch (type) {
      case 'initial': return 'bg-blue-500/10 text-blue-700 border-blue-200';
      case 'reminder': return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'completion': return 'bg-green-500/10 text-green-700 border-green-200';
      case 'expiration': return 'bg-red-500/10 text-red-700 border-red-200';
      case 'declined': return 'bg-red-500/10 text-red-700 border-red-200';
      case 'custom': return 'bg-purple-500/10 text-purple-700 border-purple-200';
      default: return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Email Notifications</h2>
          <p className="text-muted-foreground">
            Configure email templates, rules, and track delivery
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowRuleDialog(true)}
            className="gap-2"
          >
            <Settings className="h-4 w-4" />
            Add Rule
          </Button>
          <Button
            onClick={() => setShowTemplateDialog(true)}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            New Template
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b">
        <div className="flex space-x-8">
          {[
            { id: 'templates', label: 'Email Templates', icon: Mail },
            { id: 'rules', label: 'Notification Rules', icon: Settings },
            { id: 'activity', label: 'Email Activity', icon: Bell }
          ].map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <IconComponent className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div className="space-y-4">
          {templates.map((template) => (
            <Card key={template.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{template.name}</h3>
                      <Badge 
                        variant="outline" 
                        className={getTemplateTypeColor(template.type)}
                      >
                        {template.type}
                      </Badge>
                      {template.isActive && (
                        <Badge variant="outline" className="text-green-700 border-green-200">
                          Active
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">
                      Subject: {template.subject}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Variables: {template.variables.map(v => `{{${v}}}`).join(', ')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Last updated: {template.updated_at}
                    </p>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        setEditingTemplate(template);
                        setShowTemplateDialog(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Rules Tab */}
      {activeTab === 'rules' && (
        <div className="space-y-4">
          {rules.map((rule) => (
            <Card key={rule.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{rule.name}</h3>
                      {rule.isActive && (
                        <Badge variant="outline" className="text-green-700 border-green-200">
                          Active
                        </Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Trigger:</span>
                        <p className="font-medium">{rule.trigger.replace('_', ' ')}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Recipients:</span>
                        <p className="font-medium">{rule.recipients.join(', ')}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Delay:</span>
                        <p className="font-medium">
                          {rule.delay === 0 ? 'Immediate' : `${rule.delay} hours`}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        setEditingRule(rule);
                        setShowRuleDialog(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Switch 
                      checked={rule.isActive}
                      onCheckedChange={() => {}}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Activity Tab */}
      {activeTab === 'activity' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Email Activity Log</CardTitle>
              <Button variant="outline" size="sm" className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Recipient</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Sent</TableHead>
                  <TableHead>Activity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activity.map((email) => (
                  <TableRow key={email.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{email.recipientName}</p>
                        <p className="text-sm text-muted-foreground">{email.recipientEmail}</p>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <p className="font-medium">{email.subject}</p>
                    </TableCell>
                    
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={getTemplateTypeColor(email.templateType)}
                      >
                        {email.templateType}
                      </Badge>
                    </TableCell>
                    
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={`gap-1 ${getStatusColor(email.status)}`}
                      >
                        {getStatusIcon(email.status)}
                        {email.status}
                      </Badge>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Calendar className="h-3 w-3" />
                        {new Date(email.sentAt).toLocaleDateString()}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="text-sm text-muted-foreground">
                        {email.openedAt && (
                          <div>Opened: {new Date(email.openedAt).toLocaleString()}</div>
                        )}
                        {email.clickedAt && (
                          <div>Clicked: {new Date(email.clickedAt).toLocaleString()}</div>
                        )}
                        {email.errorMessage && (
                          <div className="text-red-600">Error: {email.errorMessage}</div>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Template Dialog */}
      <EmailTemplateDialog
        open={showTemplateDialog}
        onOpenChange={setShowTemplateDialog}
        template={editingTemplate}
        onSave={(template) => {
          // Handle save
          setShowTemplateDialog(false);
          setEditingTemplate(null);
        }}
      />

      {/* Rule Dialog */}
      <NotificationRuleDialog
        open={showRuleDialog}
        onOpenChange={setShowRuleDialog}
        rule={editingRule}
        templates={templates}
        onSave={(rule) => {
          // Handle save
          setShowRuleDialog(false);
          setEditingRule(null);
        }}
      />
    </div>
  );
};

interface EmailTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template?: EmailTemplate | null;
  onSave: (template: EmailTemplate) => void;
}

const EmailTemplateDialog: React.FC<EmailTemplateDialogProps> = ({
  open,
  onOpenChange,
  template,
  onSave
}) => {
  const [formData, setFormData] = useState<Partial<EmailTemplate>>({
    name: '',
    type: 'initial',
    subject: '',
    content: '',
    isActive: true
  });

  React.useEffect(() => {
    if (template) {
      setFormData(template);
    } else {
      setFormData({
        name: '',
        type: 'initial',
        subject: '',
        content: '',
        isActive: true
      });
    }
  }, [template]);

  const handleSave = () => {
    if (formData.name && formData.subject && formData.content) {
      onSave({
        id: template?.id || crypto.randomUUID(),
        name: formData.name!,
        type: formData.type!,
        subject: formData.subject!,
        content: formData.content!,
        variables: extractVariables(formData.content!),
        isActive: formData.isActive!,
        created_at: template?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    }
  };

  const extractVariables = (content: string): string[] => {
    const matches = content.match(/\{\{(\w+)\}\}/g);
    return matches ? matches.map(match => match.slice(2, -2)) : [];
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {template ? 'Edit Email Template' : 'Create Email Template'}
          </DialogTitle>
          <DialogDescription>
            Design email templates for signature workflows
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="template-name">Template Name</Label>
              <Input
                id="template-name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter template name"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="template-type">Type</Label>
              <Select 
                value={formData.type} 
                onValueChange={(value: EmailTemplate['type']) => 
                  setFormData(prev => ({ ...prev, type: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="initial">Initial Request</SelectItem>
                  <SelectItem value="reminder">Reminder</SelectItem>
                  <SelectItem value="completion">Completion</SelectItem>
                  <SelectItem value="expiration">Expiration</SelectItem>
                  <SelectItem value="declined">Declined</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="template-subject">Subject Line</Label>
            <Input
              id="template-subject"
              value={formData.subject}
              onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
              placeholder="Enter email subject"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="template-content">Email Content</Label>
            <Textarea
              id="template-content"
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              placeholder="Enter email content with variables like {{signer_name}}"
              rows={10}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="template-active">Active</Label>
            <Switch
              id="template-active"
              checked={formData.isActive}
              onCheckedChange={(checked) => 
                setFormData(prev => ({ ...prev, isActive: checked }))
              }
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Template
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

interface NotificationRuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rule?: NotificationRule | null;
  templates: EmailTemplate[];
  onSave: (rule: NotificationRule) => void;
}

const NotificationRuleDialog: React.FC<NotificationRuleDialogProps> = ({
  open,
  onOpenChange,
  rule,
  templates,
  onSave
}) => {
  const [formData, setFormData] = useState<Partial<NotificationRule>>({
    name: '',
    trigger: 'document_sent',
    recipients: ['signers'],
    templateId: '',
    delay: 0,
    isActive: true
  });

  React.useEffect(() => {
    if (rule) {
      setFormData(rule);
    } else {
      setFormData({
        name: '',
        trigger: 'document_sent',
        recipients: ['signers'],
        templateId: templates[0]?.id || '',
        delay: 0,
        isActive: true
      });
    }
  }, [rule, templates]);

  const handleSave = () => {
    if (formData.name && formData.templateId) {
      onSave({
        id: rule?.id || crypto.randomUUID(),
        name: formData.name!,
        trigger: formData.trigger!,
        recipients: formData.recipients!,
        templateId: formData.templateId!,
        delay: formData.delay!,
        isActive: formData.isActive!
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {rule ? 'Edit Notification Rule' : 'Create Notification Rule'}
          </DialogTitle>
          <DialogDescription>
            Configure automated email notifications
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="rule-name">Rule Name</Label>
            <Input
              id="rule-name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter rule name"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="rule-trigger">Trigger</Label>
              <Select 
                value={formData.trigger} 
                onValueChange={(value: NotificationRule['trigger']) => 
                  setFormData(prev => ({ ...prev, trigger: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="document_sent">Document Sent</SelectItem>
                  <SelectItem value="signature_pending">Signature Pending</SelectItem>
                  <SelectItem value="signature_completed">Signature Completed</SelectItem>
                  <SelectItem value="document_expired">Document Expired</SelectItem>
                  <SelectItem value="document_declined">Document Declined</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rule-delay">Delay (Hours)</Label>
              <Input
                id="rule-delay"
                type="number"
                value={formData.delay}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  delay: parseInt(e.target.value) || 0 
                }))}
                placeholder="0"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="rule-template">Email Template</Label>
            <Select 
              value={formData.templateId} 
              onValueChange={(value) => 
                setFormData(prev => ({ ...prev, templateId: value }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {templates.map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="rule-active">Active</Label>
            <Switch
              id="rule-active"
              checked={formData.isActive}
              onCheckedChange={(checked) => 
                setFormData(prev => ({ ...prev, isActive: checked }))
              }
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Rule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EmailNotificationSystem;