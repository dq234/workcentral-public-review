import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { 
  BarChart3, 
  Home,
  Bell,
  Brain,
  Users,
  FolderKanban,
  GraduationCap,
  Target,
  ChevronRight,
  Building2,
  Zap,
  Newspaper
} from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { GlobalSearch } from '@/components/navigation/GlobalSearch';
import { useConsolidatedNavigationSearch } from '@/hooks/useConsolidatedNavigationSearch';
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface NavHub {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  roles: string[];
  description: string;
  subItems?: NavItem[];
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  roles: string[];
  description?: string;
}

// Consolidated Hub Structure
const navigationHubs: NavHub[] = [
  {
    name: 'Dashboard',
    href: '/internal',
    icon: Home,
    roles: ['super_admin', 'admin', 'manager'],
    description: 'Main dashboard overview and analytics'
  },
  {
    name: 'Core Operations Hub',
    href: '/internal/core-operations',
    icon: BarChart3,
    roles: ['super_admin', 'admin', 'manager'],
    description: 'System monitoring, analytics, and business intelligence',
    subItems: [
      {
        name: 'System Monitoring',
        href: '/internal/monitoring',
        icon: BarChart3,
        roles: ['super_admin', 'admin', 'manager']
      },
      {
        name: 'Analytics',
        href: '/internal/analytics',
        icon: BarChart3,
        roles: ['super_admin', 'admin', 'manager']
      },
      {
        name: 'Business Intelligence',
        href: '/insights',
        icon: BarChart3,
        roles: ['super_admin', 'admin', 'manager']
      }
    ]
  },
  {
    name: 'Intelligence & Automation',
    href: '/internal/intelligence-automation',
    icon: Brain,
    roles: ['super_admin', 'admin', 'manager'],
    description: 'AI operations, automation, and intelligent workflows',
    subItems: [
      {
        name: 'AI Operations',
        href: '/internal/ai-operations',
        icon: Brain,
        roles: ['super_admin', 'admin', 'manager']
      },
      {
        name: 'AI WhatsApp Assistant',
        href: '/internal/ai-whatsapp-assistant',
        icon: Brain,
        roles: ['super_admin', 'admin', 'manager']
      },
      {
        name: 'Workflow Automation',
        href: '/internal/workflows',
        icon: Brain,
        roles: ['super_admin', 'admin', 'manager']
      }
    ]
  },
  {
    name: 'Team Operations Hub',
    href: '/internal/team-operations',
    icon: Users,
    roles: ['super_admin', 'admin', 'manager', 'sales_team', 'support_team', 'finance_team', 'hr_team', 'legal_team'],
    description: 'All team-specific operations and management',
    subItems: [
      {
        name: 'CRM HQ',
        href: '/internal/crm',
        icon: Users,
        roles: ['super_admin', 'admin', 'manager', 'sales_team', 'support_team', 'finance_team', 'hr_team', 'legal_team']
      },
      {
        name: 'Client Management',
        href: '/internal/client-management',
        icon: Users,
        roles: ['super_admin', 'admin', 'manager', 'sales_team', 'support_team']
      },
      {
        name: 'Sales',
        href: '/internal/sales',
        icon: BarChart3,
        roles: ['super_admin', 'admin', 'sales_team']
      },
      {
        name: 'Customer Support',
        href: '/internal/support',
        icon: Users,
        roles: ['super_admin', 'admin', 'support_team']
      },
      {
        name: 'Finance',
        href: '/internal/finance',
        icon: BarChart3,
        roles: ['super_admin', 'admin', 'finance_team']
      },
      {
        name: 'HR',
        href: '/people',
        icon: Users,
        roles: ['super_admin', 'admin', 'hr_team']
      },
      {
        name: 'Legal',
        href: '/compliance',
        icon: Users,
        roles: ['super_admin', 'admin', 'legal_team']
      },
      {
        name: 'Recruitment ATS',
        href: '/internal/recruitment',
        icon: Users,
        roles: ['super_admin', 'admin', 'hr_team', 'recruiter']
      },
      {
        name: 'Reception & Visitors',
        href: '/internal/reception/manage',
        icon: Users,
        roles: ['super_admin', 'admin', 'support_team', 'reception_team']
      }
    ]
  },
  {
    name: 'Project & Collaboration',
    href: '/internal/project-collaboration',
    icon: FolderKanban,
    roles: ['super_admin', 'admin', 'manager'],
    description: 'Project management and team collaboration',
    subItems: [
      {
        name: 'Projects HQ',
        href: '/internal/projects',
        icon: FolderKanban,
        roles: ['super_admin', 'admin', 'manager']
      },
      {
        name: 'Collaboration HQ',
        href: '/internal/collaboration',
        icon: FolderKanban,
        roles: ['super_admin', 'admin', 'manager']
      }
    ]
  },
  {
    name: 'Learning & Marketing',
    href: '/internal/learning-marketing',
    icon: GraduationCap,
    roles: ['super_admin', 'admin', 'marketing_team', 'instructor', 'training_admin'],
    description: 'Learning management and marketing operations',
    subItems: [
      {
        name: 'LMS HQ',
        href: '/hq/lms',
        icon: GraduationCap,
        roles: ['super_admin', 'admin', 'instructor', 'training_admin']
      },
      {
        name: 'Marketing HQ',
        href: '/internal/marketing',
        icon: GraduationCap,
        roles: ['super_admin', 'admin', 'marketing_team']
      },
      {
        name: 'Blog Management',
        href: '/internal/blog',
        icon: Newspaper,
        roles: ['super_admin', 'admin', 'manager', 'marketing_team', 'operations_team']
      }
    ]
  },
  {
    name: 'Executive & Administration',
    href: '/internal/executive-admin',
    icon: Target,
    roles: ['super_admin', 'admin', 'executive_team'],
    description: 'Executive dashboard, user management, and administration',
    subItems: [
      {
        name: 'Executive',
        href: '/insights',
        icon: Target,
        roles: ['super_admin', 'executive_team']
      },
      {
        name: 'Users',
        href: '/internal/users',
        icon: Users,
        roles: ['super_admin', 'admin']
      },
      {
        name: 'Teams',
        href: '/internal/teams',
        icon: Users,
        roles: ['super_admin', 'admin']
      }
    ]
  }
];

export const ConsolidatedInternalNavMenu: React.FC = () => {
  const location = useLocation();
  const { currentUserRole } = useUnifiedRoleAccess();
  const { unreadCount } = useNotifications();
  const { allSearchableItems } = useConsolidatedNavigationSearch();
  const [openHubs, setOpenHubs] = React.useState<string[]>([]);

  const filteredHubs = navigationHubs.filter(hub => {
    if (!currentUserRole) return false;
    // Super admins can see everything
    if (currentUserRole === 'super_admin') return true;
    // For other roles, check if they're in the allowed roles list
    return hub.roles.includes(currentUserRole);
  });

  const toggleHub = (hubName: string) => {
    setOpenHubs(prev => 
      prev.includes(hubName) 
        ? prev.filter(name => name !== hubName)
        : [...prev, hubName]
    );
  };

  const isHubActive = (hub: NavHub) => {
    // Check if main hub route is active
    if (location.pathname === hub.href) return true;
    
    // Check if any sub-item is active
    if (hub.subItems) {
      return hub.subItems.some(subItem => 
        location.pathname === subItem.href || 
        location.pathname.startsWith(subItem.href + '/')
      );
    }
    
    return false;
  };

  // Auto-expand active hubs
  React.useEffect(() => {
    filteredHubs.forEach(hub => {
      if (isHubActive(hub) && !openHubs.includes(hub.name)) {
        setOpenHubs(prev => [...prev, hub.name]);
      }
    });
  }, [location.pathname, filteredHubs]);

  return (
    <div className="fixed inset-y-0 left-0 w-64 bg-card border-r border-border shadow-lg">
      <div className="flex flex-col h-full">
        {/* Fixed Header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-border bg-card/95 backdrop-blur-sm">
          <h1 className="text-xl font-bold text-foreground">Internal Ops</h1>
          {unreadCount > 0 && (
            <div className="relative">
              <Bell className="h-5 w-5 text-muted-foreground" />
              <Badge 
                variant="destructive" 
                className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
              >
                {unreadCount}
              </Badge>
            </div>
          )}
        </div>
        
        {/* Global Search */}
        <div className="px-4 py-3 border-b border-border">
          <GlobalSearch 
            items={allSearchableItems}
            placeholder="Search hubs & departments..."
          />
        </div>
        
        {/* Scrollable Navigation */}
        <div className="flex-1 min-h-0">
          <ScrollArea className="h-full px-4 py-6">
            <nav className="space-y-2 pr-4">
              {filteredHubs.map((hub) => {
                const Icon = hub.icon;
                const isActive = isHubActive(hub);
                const isOpen = openHubs.includes(hub.name);
                
                // If hub has no sub-items, render as simple link
                if (!hub.subItems || hub.subItems.length === 0) {
                  return (
                    <Link
                      key={hub.name}
                      to={hub.href}
                      className={cn(
                        "flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                        "hover:bg-accent hover:text-accent-foreground",
                        "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
                        isActive
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground"
                      )}
                    >
                      <Icon className="mr-3 h-5 w-5 flex-shrink-0" />
                      <span className="truncate">{hub.name}</span>
                    </Link>
                  );
                }
                
                // Render collapsible hub with sub-items
                return (
                  <Collapsible
                    key={hub.name}
                    open={isOpen}
                    onOpenChange={() => toggleHub(hub.name)}
                  >
                    <CollapsibleTrigger asChild>
                      <button
                        className={cn(
                          "flex items-center w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                          "hover:bg-accent hover:text-accent-foreground",
                          "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
                          isActive
                            ? "bg-primary/10 text-primary border border-primary/20"
                            : "text-muted-foreground"
                        )}
                      >
                        <Icon className="mr-3 h-5 w-5 flex-shrink-0" />
                        <span className="truncate flex-1 text-left">{hub.name}</span>
                        <ChevronRight 
                          className={cn(
                            "h-4 w-4 transition-transform duration-200",
                            isOpen && "rotate-90"
                          )} 
                        />
                      </button>
                    </CollapsibleTrigger>
                    
                    <CollapsibleContent className="ml-6 mt-1 space-y-1">
                      {hub.subItems.map((subItem) => {
                        const SubIcon = subItem.icon;
                        const isSubActive = location.pathname === subItem.href;
                        
                        return (
                          <Link
                            key={subItem.name}
                            to={subItem.href}
                            className={cn(
                              "flex items-center px-3 py-2 rounded-md text-sm transition-all duration-200",
                              "hover:bg-accent hover:text-accent-foreground",
                              "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
                              isSubActive
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : "text-muted-foreground"
                            )}
                          >
                            <SubIcon className="mr-3 h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{subItem.name}</span>
                          </Link>
                        );
                      })}
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}
            </nav>
          </ScrollArea>
        </div>
        
        {/* Fixed Footer */}
        <div className="px-4 py-4 border-t border-border bg-card/95 backdrop-blur-sm">
          <Link
            to="/app/dashboard"
            className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            ← Back to Main App
          </Link>
        </div>
      </div>
    </div>
  );
};