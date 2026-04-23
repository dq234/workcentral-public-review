import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Users, 
  TrendingUp, 
  HeadphonesIcon, 
  DollarSign, 
  UserCheck, 
  Scale, 
  Crown,
  Monitor,
  FileText,
  MessageSquare,
  Settings,
  ShieldCheck
} from 'lucide-react';

interface DepartmentSpecificSetupProps {
  invitation: any;
  onboardingData: any;
  updateOnboardingData: (key: string, value: any) => void;
  nextStep: () => void;
  previousStep: () => void;
  user: any;
}

export const DepartmentSpecificSetup: React.FC<DepartmentSpecificSetupProps> = ({
  invitation,
  onboardingData,
  updateOnboardingData,
  nextStep,
  previousStep,
  user
}) => {
  const [selectedTools, setSelectedTools] = useState<string[]>(
    onboardingData.selectedTools || []
  );

  const departmentConfigs = {
    'Sales': {
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      tools: [
        { id: 'crm', name: 'CRM & Lead Management', description: 'Manage leads and customer relationships' },
        { id: 'sales_analytics', name: 'Sales Analytics', description: 'Track performance and forecasts' },
        { id: 'email_sequences', name: 'Email Sequences', description: 'Automated email marketing' },
        { id: 'proposal_builder', name: 'Proposal Builder', description: 'Create professional proposals' }
      ],
      welcome: 'Welcome to the Sales team! You\'ll drive revenue growth and build lasting customer relationships.',
      responsibilities: [
        'Generate and qualify leads',
        'Manage customer relationships',
        'Close sales deals',
        'Meet quarterly targets',
        'Collaborate with marketing team'
      ]
    },
    'Support': {
      icon: HeadphonesIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      tools: [
        { id: 'helpdesk', name: 'Helpdesk System', description: 'Manage customer support tickets' },
        { id: 'knowledge_base', name: 'Knowledge Base', description: 'Access and maintain help articles' },
        { id: 'chat_support', name: 'Live Chat Support', description: 'Real-time customer assistance' },
        { id: 'customer_feedback', name: 'Customer Feedback', description: 'Collect and analyze feedback' }
      ],
      welcome: 'Welcome to the Support team! You\'ll ensure our customers have the best experience possible.',
      responsibilities: [
        'Respond to customer inquiries',
        'Resolve technical issues',
        'Maintain knowledge base',
        'Escalate complex problems',
        'Gather customer feedback'
      ]
    },
    'Finance': {
      icon: DollarSign,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
      tools: [
        { id: 'accounting', name: 'Accounting System', description: 'Manage financial records' },
        { id: 'invoicing', name: 'Invoicing & Billing', description: 'Create and manage invoices' },
        { id: 'expense_management', name: 'Expense Management', description: 'Track and approve expenses' },
        { id: 'financial_reporting', name: 'Financial Reporting', description: 'Generate financial reports' }
      ],
      welcome: 'Welcome to the Finance team! You\'ll ensure our financial health and compliance.',
      responsibilities: [
        'Manage financial records',
        'Process invoices and payments',
        'Monitor budgets and expenses',
        'Ensure regulatory compliance',
        'Prepare financial reports'
      ]
    },
    'HR': {
      icon: UserCheck,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      tools: [
        { id: 'employee_management', name: 'Employee Management', description: 'Manage employee records' },
        { id: 'recruitment', name: 'Recruitment System', description: 'Manage hiring process' },
        { id: 'performance_reviews', name: 'Performance Reviews', description: 'Conduct employee evaluations' },
        { id: 'training_management', name: 'Training Management', description: 'Organize employee training' }
      ],
      welcome: 'Welcome to the HR team! You\'ll support our people and build a great workplace culture.',
      responsibilities: [
        'Manage employee lifecycle',
        'Recruit and onboard new hires',
        'Handle employee relations',
        'Ensure policy compliance',
        'Organize training programs'
      ]
    },
    'Legal': {
      icon: Scale,
      color: 'text-slate-600',
      bgColor: 'bg-slate-50',
      borderColor: 'border-slate-200',
      tools: [
        { id: 'contract_management', name: 'Contract Management', description: 'Manage legal contracts' },
        { id: 'compliance_tracking', name: 'Compliance Tracking', description: 'Monitor regulatory compliance' },
        { id: 'document_review', name: 'Document Review', description: 'Review legal documents' },
        { id: 'legal_research', name: 'Legal Research', description: 'Research legal matters' }
      ],
      welcome: 'Welcome to the Legal team! You\'ll ensure our compliance and protect our interests.',
      responsibilities: [
        'Review and draft contracts',
        'Ensure regulatory compliance',
        'Handle legal disputes',
        'Provide legal guidance',
        'Manage intellectual property'
      ]
    },
    'Executive': {
      icon: Crown,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      tools: [
        { id: 'executive_dashboard', name: 'Executive Dashboard', description: 'High-level business metrics' },
        { id: 'strategic_planning', name: 'Strategic Planning', description: 'Long-term strategy tools' },
        { id: 'board_reporting', name: 'Board Reporting', description: 'Board meeting materials' },
        { id: 'company_analytics', name: 'Company Analytics', description: 'Company-wide insights' }
      ],
      welcome: 'Welcome to the Executive team! You\'ll drive strategy and lead our organization.',
      responsibilities: [
        'Set strategic direction',
        'Lead organizational initiatives',
        'Make key business decisions',
        'Oversee department performance',
        'Represent the company'
      ]
    }
  };

  const config = departmentConfigs[invitation.department as keyof typeof departmentConfigs] || departmentConfigs['Sales'];
  const IconComponent = config.icon;

  const handleToolToggle = (toolId: string) => {
    const updatedTools = selectedTools.includes(toolId)
      ? selectedTools.filter(t => t !== toolId)
      : [...selectedTools, toolId];
    
    setSelectedTools(updatedTools);
    updateOnboardingData('selectedTools', updatedTools);
  };

  const handleContinue = () => {
    updateOnboardingData('departmentSetup', {
      tools: selectedTools,
      department: invitation.department,
      role: invitation.app_role
    });
    nextStep();
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
            <span>Step 2 of 4</span>
            <span>Department Setup</span>
          </div>
          <div className="w-full bg-secondary h-2 rounded-full">
            <div className="bg-primary h-2 rounded-full" style={{ width: '50%' }}></div>
          </div>
        </div>

        {/* Department Welcome */}
        <Card className={`mb-8 ${config.borderColor} ${config.bgColor}`}>
          <CardContent className="pt-6">
            <div className="flex items-center mb-4">
              <div className={`p-3 rounded-full ${config.bgColor} mr-4`}>
                <IconComponent className={`h-8 w-8 ${config.color}`} />
              </div>
              <div>
                <h1 className="text-2xl font-bold">{invitation.department} Department</h1>
                <p className={`${config.color} font-medium`}>{invitation.position}</p>
              </div>
            </div>
            <p className="text-muted-foreground">{config.welcome}</p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Tools & Systems */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Tools & Systems Access
              </CardTitle>
              <CardDescription>
                Select the tools you'll need for your role
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {config.tools.map((tool) => (
                <div
                  key={tool.id}
                  className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer"
                  onClick={() => handleToolToggle(tool.id)}
                >
                  <Checkbox
                    checked={selectedTools.includes(tool.id)}
                    onChange={() => handleToolToggle(tool.id)}
                  />
                  <div className="flex-1">
                    <h4 className="font-medium">{tool.name}</h4>
                    <p className="text-sm text-muted-foreground">{tool.description}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Role Responsibilities */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <ShieldCheck className="h-5 w-5 mr-2" />
                Your Responsibilities
              </CardTitle>
              <CardDescription>
                Key areas you'll be working on
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {config.responsibilities.map((responsibility, index) => (
                  <li key={index} className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0"></div>
                    <span className="text-sm">{responsibility}</span>
                  </li>
                ))}
              </ul>
              
              {invitation.internal_team_role && (
                <div className="mt-6 pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">Team Assignment</p>
                  <Badge variant="secondary">
                    {invitation.internal_team_role.replace('_', ' ').replace('team', '').trim()}
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button variant="outline" onClick={previousStep}>
            Previous
          </Button>
          <Button onClick={handleContinue} disabled={selectedTools.length === 0}>
            Continue Setup
          </Button>
        </div>
      </div>
    </div>
  );
};