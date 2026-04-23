import { useMemo } from 'react';
import { 
  BarChart3, 
  Home,
  Brain,
  Users,
  FolderKanban,
  GraduationCap,
  Target,
  Building2,
  Zap
} from 'lucide-react';

interface ConsolidatedSearchableNavItem {
  id: string;
  title: string;
  description?: string;
  href: string;
  icon: React.ComponentType<any>;
  roles: string[];
  category: string;
  keywords?: string[];
  isHub?: boolean;
  subItems?: Array<{
    id: string;
    title: string;
    href: string;
    description?: string;
  }>;
}

export const useConsolidatedNavigationSearch = () => {
  const consolidatedSearchableItems: ConsolidatedSearchableNavItem[] = useMemo(() => [
    // Main Dashboard
    {
      id: 'dashboard',
      title: 'Dashboard',
      description: 'Main dashboard overview and analytics',
      href: '/internal',
      icon: Home,
      roles: ['super_admin', 'admin', 'manager'],
      category: 'Core',
      keywords: ['overview', 'analytics', 'main', 'home', 'summary']
    },

    // Core Operations Hub
    {
      id: 'core-operations-hub',
      title: 'Core Operations Hub',
      description: 'System monitoring, analytics, and business intelligence',
      href: '/internal/core-operations',
      icon: BarChart3,
      roles: ['super_admin', 'admin', 'manager'],
      category: 'Operations Hubs',
      keywords: ['monitoring', 'analytics', 'intelligence', 'metrics', 'performance'],
      isHub: true,
      subItems: [
        {
          id: 'system-monitoring',
          title: 'System Monitoring',
          href: '/internal/monitoring',
          description: 'Monitor system health and performance'
        },
        {
          id: 'analytics',
          title: 'Analytics',
          href: '/internal/analytics',
          description: 'Business analytics and reporting'
        },
        {
          id: 'business-intelligence',
          title: 'Business Intelligence',
          href: '/insights',
          description: 'Advanced analytics and insights'
        }
      ]
    },

    // Intelligence & Automation
    {
      id: 'intelligence-automation',
      title: 'Intelligence & Automation',
      description: 'AI operations, automation, and intelligent workflows',
      href: '/internal/intelligence-automation',
      icon: Brain,
      roles: ['super_admin', 'admin', 'manager'],
      category: 'Operations Hubs',
      keywords: ['ai', 'automation', 'workflows', 'intelligence', 'machine learning'],
      isHub: true,
      subItems: [
        {
          id: 'ai-operations',
          title: 'AI Operations',
          href: '/internal/ai-operations',
          description: 'AI-powered automation and workflows'
        },
        {
          id: 'ai-whatsapp-assistant',
          title: 'AI WhatsApp Assistant',
          href: '/internal/ai-whatsapp-assistant',
          description: 'WhatsApp AI assistant management'
        },
        {
          id: 'workflow-automation',
          title: 'Workflow Automation',
          href: '/internal/workflows',
          description: 'Automated business processes'
        }
      ]
    },

    // Team Operations Hub
    {
      id: 'team-operations-hub',
      title: 'Team Operations Hub',
      description: 'All team-specific operations and management',
      href: '/internal/team-operations',
      icon: Users,
      roles: ['super_admin', 'admin', 'manager', 'sales_team', 'support_team', 'finance_team', 'hr_team', 'legal_team'],
      category: 'Operations Hubs',
      keywords: ['teams', 'departments', 'crm', 'sales', 'support', 'finance', 'hr', 'legal'],
      isHub: true,
      subItems: [
        {
          id: 'crm-hq',
          title: 'CRM HQ',
          href: '/internal/crm',
          description: 'Customer relationship management center'
        },
        {
          id: 'sales',
          title: 'Sales',
          href: '/internal/sales',
          description: 'Sales team operations and pipeline'
        },
        {
          id: 'customer-support',
          title: 'Customer Support',
          href: '/internal/support',
          description: 'Customer support and ticket management'
        },
        {
          id: 'finance',
          title: 'Finance',
          href: '/internal/finance',
          description: 'Financial operations and reporting'
        },
        {
          id: 'hr',
          title: 'HR',
          href: '/people',
          description: 'Human resources management'
        },
        {
          id: 'legal',
          title: 'Legal',
          href: '/compliance',
          description: 'Legal operations and compliance'
        },
        {
          id: 'recruitment-ats',
          title: 'Recruitment ATS',
          href: '/internal/recruitment',
          description: 'Applicant tracking and recruitment'
        },
        {
          id: 'reception-visitors',
          title: 'Reception & Visitors',
          href: '/internal/reception/manage',
          description: 'Visitor management and reception'
        }
      ]
    },

    // Project & Collaboration
    {
      id: 'project-collaboration',
      title: 'Project & Collaboration',
      description: 'Project management and team collaboration',
      href: '/internal/project-collaboration',
      icon: FolderKanban,
      roles: ['super_admin', 'admin', 'manager'],
      category: 'Operations Hubs',
      keywords: ['projects', 'collaboration', 'teams', 'kanban', 'management'],
      isHub: true,
      subItems: [
        {
          id: 'projects-hq',
          title: 'Projects HQ',
          href: '/internal/projects',
          description: 'Project management and collaboration'
        },
        {
          id: 'collaboration-hq',
          title: 'Collaboration HQ',
          href: '/internal/collaboration',
          description: 'Team collaboration and communication'
        }
      ]
    },

    // Learning & Marketing
    {
      id: 'learning-marketing',
      title: 'Learning & Marketing',
      description: 'Learning management and marketing operations',
      href: '/internal/learning-marketing',
      icon: GraduationCap,
      roles: ['super_admin', 'admin', 'marketing_team', 'instructor', 'training_admin'],
      category: 'Operations Hubs',
      keywords: ['learning', 'marketing', 'training', 'education', 'campaigns'],
      isHub: true,
      subItems: [
        {
          id: 'lms-hq',
          title: 'LMS HQ',
          href: '/hq/lms',
          description: 'Learning management system'
        },
        {
          id: 'marketing-hq',
          title: 'Marketing HQ',
          href: '/internal/marketing',
          description: 'Marketing campaigns and content management'
        }
      ]
    },

    // Executive & Administration
    {
      id: 'executive-admin',
      title: 'Executive & Administration',
      description: 'Executive dashboard, user management, and administration',
      href: '/internal/executive-admin',
      icon: Target,
      roles: ['super_admin', 'admin', 'executive_team'],
      category: 'Operations Hubs',
      keywords: ['executive', 'administration', 'users', 'teams', 'management'],
      isHub: true,
      subItems: [
        {
          id: 'executive',
          title: 'Executive',
          href: '/insights',
          description: 'Executive dashboard and strategic insights'
        },
        {
          id: 'users',
          title: 'Users',
          href: '/internal/users',
          description: 'User management and administration'
        },
        {
          id: 'teams',
          title: 'Teams',
          href: '/internal/teams',
          description: 'Team management and organization'
        }
      ]
    }
  ], []);

  // Also include individual items for direct search access
  const allSearchableItems = useMemo(() => {
    const hubItems = [...consolidatedSearchableItems];
    
    // Add individual sub-items as searchable
    consolidatedSearchableItems.forEach(hub => {
      if (hub.subItems) {
        hub.subItems.forEach(subItem => {
          hubItems.push({
            id: subItem.id,
            title: subItem.title,
            description: subItem.description,
            href: subItem.href,
            icon: hub.icon, // Use hub icon for sub-items
            roles: hub.roles,
            category: `${hub.title}`,
            keywords: [hub.title.toLowerCase(), subItem.title.toLowerCase()]
          });
        });
      }
    });
    
    return hubItems;
  }, [consolidatedSearchableItems]);

  return {
    consolidatedSearchableItems,
    allSearchableItems
  };
};