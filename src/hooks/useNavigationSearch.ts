import { useMemo } from 'react';
import { 
  BarChart3, 
  HeadphonesIcon, 
  DollarSign, 
  Users, 
  FileText, 
  Target,
  Home,
  Brain,
  Workflow,
  Shield,
  FolderKanban,
  Megaphone,
  MessageSquare,
  Activity,
  TrendingUp,
  GraduationCap,
  UserCheck
} from 'lucide-react';

interface SearchableNavItem {
  id: string;
  title: string;
  description?: string;
  href: string;
  icon: React.ComponentType<any>;
  roles: string[];
  category: string;
  keywords?: string[];
}

export const useNavigationSearch = () => {
  const searchableItems: SearchableNavItem[] = useMemo(() => [
    // Core Operations
    {
      id: 'dashboard',
      title: 'Dashboard',
      description: 'Main dashboard overview and analytics',
      href: '/internal',
      icon: Home,
      roles: ['super_admin', 'admin', 'manager'],
      category: 'Core Operations',
      keywords: ['overview', 'analytics', 'main', 'home', 'summary']
    },
    {
      id: 'system-monitoring',
      title: 'System Monitoring',
      description: 'Monitor system health and performance',
      href: '/internal/monitoring',
      icon: Activity,
      roles: ['super_admin', 'admin', 'manager'],
      category: 'Core Operations',
      keywords: ['health', 'performance', 'monitoring', 'system', 'status']
    },
    {
      id: 'analytics',
      title: 'Analytics',
      description: 'Business analytics and reporting',
      href: '/internal/analytics',
      icon: BarChart3,
      roles: ['super_admin', 'admin', 'manager'],
      category: 'Core Operations',
      keywords: ['reports', 'data', 'metrics', 'insights', 'charts']
    },

    // Department HQs
    {
      id: 'crm-hq',
      title: 'CRM HQ',
      description: 'Customer relationship management center',
      href: '/internal/crm',
      icon: Users,
      roles: ['super_admin', 'admin', 'manager', 'sales_team', 'support_team', 'finance_team', 'hr_team', 'legal_team'],
      category: 'Department HQs',
      keywords: ['customers', 'contacts', 'relationships', 'pipeline', 'leads']
    },
    {
      id: 'projects-hq',
      title: 'Projects HQ',
      description: 'Project management and collaboration',
      href: '/internal/projects',
      icon: FolderKanban,
      roles: ['super_admin', 'admin', 'manager'],
      category: 'Department HQs',
      keywords: ['tasks', 'collaboration', 'management', 'kanban', 'teams']
    },
    {
      id: 'marketing-hq',
      title: 'Marketing HQ',
      description: 'Marketing campaigns and content management',
      href: '/internal/marketing',
      icon: Megaphone,
      roles: ['super_admin', 'admin', 'marketing_team'],
      category: 'Department HQs',
      keywords: ['campaigns', 'content', 'social', 'advertising', 'brand']
    },
    {
      id: 'collaboration-hq',
      title: 'Collaboration HQ',
      description: 'Team collaboration and communication',
      href: '/internal/collaboration',
      icon: MessageSquare,
      roles: ['super_admin', 'admin', 'manager'],
      category: 'Department HQs',
      keywords: ['chat', 'communication', 'team', 'messages', 'collaboration']
    },

    // Intelligence & Automation
    {
      id: 'business-intelligence',
      title: 'Business Intelligence',
      description: 'Advanced analytics and insights',
      href: '/insights',
      icon: TrendingUp,
      roles: ['super_admin', 'admin', 'manager'],
      category: 'Intelligence & Automation',
      keywords: ['insights', 'trends', 'intelligence', 'analysis', 'reporting']
    },
    {
      id: 'ai-operations',
      title: 'AI Operations',
      description: 'AI-powered automation and workflows',
      href: '/internal/ai-operations',
      icon: Brain,
      roles: ['super_admin', 'admin', 'manager'],
      category: 'Intelligence & Automation',
      keywords: ['artificial intelligence', 'automation', 'machine learning', 'ai']
    },
    {
      id: 'ai-whatsapp-assistant',
      title: 'AI WhatsApp Assistant',
      description: 'WhatsApp AI assistant management',
      href: '/internal/ai-whatsapp-assistant',
      icon: MessageSquare,
      roles: ['super_admin', 'admin', 'manager'],
      category: 'Intelligence & Automation',
      keywords: ['whatsapp', 'assistant', 'chat', 'messaging', 'automated']
    },
    {
      id: 'workflow-automation',
      title: 'Workflow Automation',
      description: 'Automated business processes',
      href: '/internal/workflows',
      icon: Workflow,
      roles: ['super_admin', 'admin', 'manager'],
      category: 'Intelligence & Automation',
      keywords: ['automation', 'processes', 'workflows', 'efficiency', 'tasks']
    },

    // Team Operations
    {
      id: 'sales',
      title: 'Sales',
      description: 'Sales team operations and pipeline',
      href: '/internal/sales',
      icon: BarChart3,
      roles: ['super_admin', 'admin', 'sales_team'],
      category: 'Team Operations',
      keywords: ['revenue', 'deals', 'pipeline', 'quotas', 'performance']
    },
    {
      id: 'customer-support',
      title: 'Customer Support',
      description: 'Customer support and ticket management',
      href: '/internal/support',
      icon: HeadphonesIcon,
      roles: ['super_admin', 'admin', 'support_team'],
      category: 'Team Operations',
      keywords: ['tickets', 'help', 'service', 'issues', 'resolution']
    },
    {
      id: 'reception-visitors',
      title: 'Reception & Visitors',
      description: 'Visitor management and reception',
      href: '/internal/reception/manage',
      icon: UserCheck,
      roles: ['super_admin', 'admin', 'support_team', 'reception_team'],
      category: 'Team Operations',
      keywords: ['visitors', 'reception', 'check-in', 'guests', 'security']
    },
    {
      id: 'finance',
      title: 'Finance',
      description: 'Financial operations and reporting',
      href: '/internal/finance',
      icon: DollarSign,
      roles: ['super_admin', 'admin', 'finance_team'],
      category: 'Team Operations',
      keywords: ['accounting', 'budget', 'invoicing', 'expenses', 'revenue']
    },
    {
      id: 'hr',
      title: 'HR',
      description: 'Human resources management',
      href: '/people',
      icon: Users,
      roles: ['super_admin', 'admin', 'hr_team'],
      category: 'Team Operations',
      keywords: ['employees', 'payroll', 'benefits', 'recruitment', 'performance']
    },
    {
      id: 'legal',
      title: 'Legal',
      description: 'Legal operations and compliance',
      href: '/compliance',
      icon: FileText,
      roles: ['super_admin', 'admin', 'legal_team'],
      category: 'Team Operations',
      keywords: ['contracts', 'compliance', 'regulations', 'legal', 'documents']
    },
    {
      id: 'recruitment-ats',
      title: 'Recruitment ATS',
      description: 'Applicant tracking and recruitment',
      href: '/internal/recruitment',
      icon: UserCheck,
      roles: ['super_admin', 'admin', 'hr_team', 'recruiter'],
      category: 'Team Operations',
      keywords: ['hiring', 'candidates', 'interviews', 'jobs', 'applications']
    },

    // Learning & Development
    {
      id: 'lms-hq',
      title: 'LMS HQ',
      description: 'Learning management system',
      href: '/hq/lms',
      icon: GraduationCap,
      roles: ['super_admin', 'admin', 'instructor', 'training_admin'],
      category: 'Learning & Development',
      keywords: ['courses', 'training', 'education', 'learning', 'certifications']
    },

    // Executive & Administration
    {
      id: 'executive',
      title: 'Executive',
      description: 'Executive dashboard and strategic insights',
      href: '/insights',
      icon: Target,
      roles: ['super_admin', 'executive_team'],
      category: 'Executive & Administration',
      keywords: ['strategy', 'leadership', 'decisions', 'kpis', 'executive']
    },
    {
      id: 'users',
      title: 'Users',
      description: 'User management and administration',
      href: '/internal/users',
      icon: Users,
      roles: ['super_admin', 'admin'],
      category: 'Executive & Administration',
      keywords: ['accounts', 'permissions', 'access', 'administration', 'profiles']
    },
    {
      id: 'teams',
      title: 'Teams',
      description: 'Team management and organization',
      href: '/internal/teams',
      icon: Shield,
      roles: ['super_admin', 'admin'],
      category: 'Executive & Administration',
      keywords: ['groups', 'roles', 'permissions', 'organization', 'structure']
    }
  ], []);

  return {
    searchableItems
  };
};