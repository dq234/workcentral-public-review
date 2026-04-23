import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Workflow, 
  Search, 
  Filter, 
  Plus, 
  Download, 
  Star, 
  Users, 
  Mail, 
  Calendar, 
  DollarSign,
  UserPlus,
  FileText,
  CheckCircle,
  Zap,
  Clock,
  ArrowRight,
  Tags
} from 'lucide-react';
import { toast } from 'sonner';

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: 'hr' | 'sales' | 'finance' | 'marketing' | 'operations' | 'support';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
  usageCount: number;
  rating: number;
  tags: string[];
  steps: WorkflowStep[];
  triggers: string[];
  outputs: string[];
  prerequisites: string[];
  featured: boolean;
}

interface WorkflowStep {
  id: string;
  name: string;
  type: 'trigger' | 'action' | 'condition' | 'delay' | 'approval';
  description: string;
  config: Record<string, any>;
}

const WorkflowTemplatesLibrary: React.FC = () => {
  const [templates] = useState<WorkflowTemplate[]>([
    {
      id: '1',
      name: 'Employee Onboarding Automation',
      description: 'Complete new hire workflow with document collection, account setup, and training assignments',
      category: 'hr',
      difficulty: 'intermediate',
      estimatedTime: '2-3 hours setup',
      usageCount: 247,
      rating: 4.8,
      tags: ['onboarding', 'hr', 'new-hire', 'automation'],
      featured: true,
      triggers: ['employee_hired', 'contract_signed'],
      outputs: ['accounts_created', 'training_assigned', 'welcome_email_sent'],
      prerequisites: ['HR system integration', 'Email templates'],
      steps: [
        {
          id: '1',
          name: 'Welcome Email',
          type: 'action',
          description: 'Send personalized welcome email to new employee',
          config: { template: 'welcome_template', delay: '0' }
        },
        {
          id: '2',
          name: 'Create User Accounts',
          type: 'action',
          description: 'Automatically create accounts in all company systems',
          config: { systems: ['email', 'hr', 'payroll', 'project_mgmt'] }
        },
        {
          id: '3',
          name: 'Assign Training',
          type: 'action',
          description: 'Enroll in required training courses based on role',
          config: { role_based: true, mandatory_courses: true }
        },
        {
          id: '4',
          name: 'Manager Notification',
          type: 'action',
          description: 'Notify manager about new team member',
          config: { notification_type: 'email', include_checklist: true }
        }
      ]
    },
    {
      id: '2',
      name: 'Lead Qualification & Nurturing',
      description: 'Automated lead scoring, qualification, and follow-up sequence',
      category: 'sales',
      difficulty: 'advanced',
      estimatedTime: '4-5 hours setup',
      usageCount: 189,
      rating: 4.6,
      tags: ['lead-gen', 'sales', 'nurturing', 'scoring'],
      featured: true,
      triggers: ['form_submission', 'email_signup', 'demo_request'],
      outputs: ['lead_scored', 'sales_notified', 'nurture_sequence_started'],
      prerequisites: ['CRM integration', 'Email marketing platform', 'Lead scoring model'],
      steps: [
        {
          id: '1',
          name: 'Lead Scoring',
          type: 'action',
          description: 'Calculate lead score based on criteria',
          config: { scoring_model: 'demographic_behavioral', threshold: 50 }
        },
        {
          id: '2',
          name: 'Qualification Check',
          type: 'condition',
          description: 'Route qualified leads to sales team',
          config: { conditions: ['score > 75', 'company_size > 100'] }
        },
        {
          id: '3',
          name: 'Sales Assignment',
          type: 'action',
          description: 'Assign qualified leads to appropriate sales rep',
          config: { assignment_type: 'round_robin', notify_immediately: true }
        },
        {
          id: '4',
          name: 'Nurture Sequence',
          type: 'action',
          description: 'Start automated email nurture sequence',
          config: { sequence_type: 'educational', duration: '30_days' }
        }
      ]
    },
    {
      id: '3',
      name: 'Invoice Processing & Approval',
      description: 'Streamlined invoice approval workflow with multi-level authorization',
      category: 'finance',
      difficulty: 'intermediate',
      estimatedTime: '1-2 hours setup',
      usageCount: 312,
      rating: 4.9,
      tags: ['invoicing', 'finance', 'approval', 'accounting'],
      featured: false,
      triggers: ['invoice_received', 'expense_submitted'],
      outputs: ['invoice_approved', 'payment_scheduled', 'audit_trail_created'],
      prerequisites: ['Accounting system', 'Approval hierarchy'],
      steps: [
        {
          id: '1',
          name: 'Invoice Validation',
          type: 'action',
          description: 'Validate invoice data and check for duplicates',
          config: { validation_rules: ['po_match', 'vendor_valid', 'amount_reasonable'] }
        },
        {
          id: '2',
          name: 'Approval Routing',
          type: 'condition',
          description: 'Route based on amount and department',
          config: { rules: ['>$1000=manager', '>$5000=director', '>$10000=cfo'] }
        },
        {
          id: '3',
          name: 'Payment Scheduling',
          type: 'action',
          description: 'Schedule payment based on terms',
          config: { payment_terms: 'net_30', early_pay_discount: true }
        }
      ]
    },
    {
      id: '4',
      name: 'Customer Support Ticket Triage',
      description: 'Intelligent ticket routing and auto-resolution for common issues',
      category: 'support',
      difficulty: 'beginner',
      estimatedTime: '30 minutes setup',
      usageCount: 156,
      rating: 4.4,
      tags: ['support', 'tickets', 'triage', 'automation'],
      featured: false,
      triggers: ['ticket_created', 'email_received'],
      outputs: ['ticket_categorized', 'agent_assigned', 'auto_response_sent'],
      prerequisites: ['Help desk system', 'Knowledge base'],
      steps: [
        {
          id: '1',
          name: 'Category Detection',
          type: 'action',
          description: 'Automatically categorize ticket using AI',
          config: { ai_model: 'text_classification', confidence_threshold: 0.8 }
        },
        {
          id: '2',
          name: 'Priority Assignment',
          type: 'action',
          description: 'Set priority based on customer tier and issue type',
          config: { customer_tiers: ['enterprise', 'business', 'standard'] }
        },
        {
          id: '3',
          name: 'Agent Assignment',
          type: 'action',
          description: 'Route to appropriate agent or team',
          config: { routing_type: 'skill_based', load_balancing: true }
        }
      ]
    },
    {
      id: '5',
      name: 'Social Media Campaign Automation',
      description: 'Multi-platform social media posting and engagement tracking',
      category: 'marketing',
      difficulty: 'intermediate',
      estimatedTime: '2 hours setup',
      usageCount: 98,
      rating: 4.2,
      tags: ['social-media', 'marketing', 'campaigns', 'scheduling'],
      featured: false,
      triggers: ['content_approved', 'scheduled_time'],
      outputs: ['posts_published', 'engagement_tracked', 'report_generated'],
      prerequisites: ['Social media accounts', 'Content calendar', 'Brand guidelines'],
      steps: [
        {
          id: '1',
          name: 'Content Optimization',
          type: 'action',
          description: 'Optimize content for each platform',
          config: { platforms: ['twitter', 'linkedin', 'facebook'], auto_hashtags: true }
        },
        {
          id: '2',
          name: 'Multi-Platform Publishing',
          type: 'action',
          description: 'Publish to selected social media platforms',
          config: { simultaneous_posting: true, platform_customization: true }
        },
        {
          id: '3',
          name: 'Engagement Monitoring',
          type: 'action',
          description: 'Track engagement and respond to interactions',
          config: { auto_responses: true, escalation_rules: true }
        }
      ]
    },
    {
      id: '6',
      name: 'Project Completion Workflow',
      description: 'Automated project closure with deliverable review and client notification',
      category: 'operations',
      difficulty: 'intermediate',
      estimatedTime: '1.5 hours setup',
      usageCount: 134,
      rating: 4.7,
      tags: ['project-management', 'operations', 'closure', 'deliverables'],
      featured: false,
      triggers: ['project_marked_complete', 'all_tasks_finished'],
      outputs: ['deliverables_compiled', 'client_notified', 'team_feedback_collected'],
      prerequisites: ['Project management system', 'Document storage', 'Client portal'],
      steps: [
        {
          id: '1',
          name: 'Deliverable Compilation',
          type: 'action',
          description: 'Gather all project deliverables and documents',
          config: { auto_collect: true, quality_check: true }
        },
        {
          id: '2',
          name: 'Client Notification',
          type: 'action',
          description: 'Send project completion notification to client',
          config: { include_summary: true, request_feedback: true }
        },
        {
          id: '3',
          name: 'Team Retrospective',
          type: 'action',
          description: 'Schedule and conduct team retrospective meeting',
          config: { auto_schedule: true, feedback_form: true }
        }
      ]
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false);

  const categories = [
    { value: 'all', label: 'All Categories', count: templates.length },
    { value: 'hr', label: 'Human Resources', count: templates.filter(t => t.category === 'hr').length },
    { value: 'sales', label: 'Sales', count: templates.filter(t => t.category === 'sales').length },
    { value: 'finance', label: 'Finance', count: templates.filter(t => t.category === 'finance').length },
    { value: 'marketing', label: 'Marketing', count: templates.filter(t => t.category === 'marketing').length },
    { value: 'operations', label: 'Operations', count: templates.filter(t => t.category === 'operations').length },
    { value: 'support', label: 'Support', count: templates.filter(t => t.category === 'support').length }
  ];

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || template.difficulty === selectedDifficulty;
    const matchesFeatured = !showFeaturedOnly || template.featured;

    return matchesSearch && matchesCategory && matchesDifficulty && matchesFeatured;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'hr': return <Users className="h-4 w-4" />;
      case 'sales': return <DollarSign className="h-4 w-4" />;
      case 'finance': return <FileText className="h-4 w-4" />;
      case 'marketing': return <Mail className="h-4 w-4" />;
      case 'operations': return <CheckCircle className="h-4 w-4" />;
      case 'support': return <Users className="h-4 w-4" />;
      default: return <Workflow className="h-4 w-4" />;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const installTemplate = (templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      toast.success(`Installing "${template.name}" workflow template...`);
      // Here you would integrate with the workflow builder
    }
  };

  const previewTemplate = (templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      toast.info(`Previewing "${template.name}" workflow...`);
      // Here you would show a detailed preview modal
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Workflow className="h-6 w-6 text-primary" />
            Workflow Templates Library
          </h2>
          <p className="text-muted-foreground">
            Ready-to-use workflow templates to accelerate your automation
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Create Template
          </Button>
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Import Template
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search templates, tags, or descriptions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-input rounded-md bg-background text-sm"
          >
            {categories.map(category => (
              <option key={category.value} value={category.value}>
                {category.label} ({category.count})
              </option>
            ))}
          </select>
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="px-3 py-2 border border-input rounded-md bg-background text-sm"
          >
            <option value="all">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <Button
            variant={showFeaturedOnly ? "default" : "outline"}
            size="sm"
            onClick={() => setShowFeaturedOnly(!showFeaturedOnly)}
          >
            <Star className="h-4 w-4 mr-2" />
            Featured
          </Button>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map(template => (
          <Card key={template.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getCategoryIcon(template.category)}
                  <div>
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    {template.featured && (
                      <Badge variant="secondary" className="text-xs">
                        <Star className="h-3 w-3 mr-1" />
                        Featured
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{template.rating}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{template.usageCount} uses</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{template.description}</p>
              
              <div className="flex flex-wrap gap-1">
                {template.tags.slice(0, 3).map(tag => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
                {template.tags.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{template.tags.length - 3}
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Difficulty</p>
                  <Badge className={getDifficultyColor(template.difficulty)}>
                    {template.difficulty}
                  </Badge>
                </div>
                <div>
                  <p className="text-muted-foreground">Setup Time</p>
                  <p className="font-medium">{template.estimatedTime}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div>
                  <p className="text-xs text-muted-foreground">Triggers</p>
                  <div className="flex flex-wrap gap-1">
                    {template.triggers.slice(0, 2).map(trigger => (
                      <Badge key={trigger} variant="secondary" className="text-xs">
                        <Zap className="h-3 w-3 mr-1" />
                        {trigger.replace('_', ' ')}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div>
                  <p className="text-xs text-muted-foreground">Steps</p>
                  <p className="text-sm font-medium">{template.steps.length} automated steps</p>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button size="sm" onClick={() => previewTemplate(template.id)} variant="outline" className="flex-1">
                  Preview
                </Button>
                <Button size="sm" onClick={() => installTemplate(template.id)} className="flex-1">
                  <Plus className="h-4 w-4 mr-1" />
                  Install
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <Workflow className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-medium mb-2">No templates found</h3>
          <p className="text-muted-foreground">Try adjusting your search or filters</p>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{templates.length}</div>
            <p className="text-sm text-muted-foreground">Total Templates</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{templates.filter(t => t.featured).length}</div>
            <p className="text-sm text-muted-foreground">Featured</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{categories.length - 1}</div>
            <p className="text-sm text-muted-foreground">Categories</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">
              {templates.reduce((sum, t) => sum + t.usageCount, 0)}
            </div>
            <p className="text-sm text-muted-foreground">Total Installs</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default WorkflowTemplatesLibrary;