
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { 
  BarChart3, 
  HeadphonesIcon, 
  DollarSign, 
  Users, 
  FileText, 
  Target,
  Home,
  Bell,
  Brain,
  Workflow,
  Shield,
  FolderKanban,
  Megaphone,
  MessageSquare,
  Activity,
  TrendingUp,
  GraduationCap,
  BookOpen,
  Settings,
  UserCheck,
  Building
} from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { GlobalSearch } from '@/components/navigation/GlobalSearch';
import { useNavigationSearch } from '@/hooks/useNavigationSearch';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
  roles: string[];
}

const navigationItems: NavItem[] = [
  {
    name: 'Dashboard',
    href: '/internal',
    icon: Home,
    roles: ['super_admin', 'admin', 'manager']
  },
  {
    name: 'CRM HQ',
    href: '/internal/crm',
    icon: Users,
    roles: ['super_admin', 'admin', 'manager', 'sales_team', 'support_team', 'finance_team', 'hr_team', 'legal_team']
  },
  {
    name: 'Contacts',
    href: '/internal/crm/contacts',
    icon: Users,
    roles: ['super_admin', 'admin', 'manager', 'sales_team', 'support_team']
  },
  {
    name: 'Accounts',
    href: '/internal/crm/accounts',
    icon: Building,
    roles: ['super_admin', 'admin', 'manager', 'sales_team', 'finance_team']
  },
  {
    name: 'Deals',
    href: '/internal/crm/deals',
    icon: Target,
    roles: ['super_admin', 'admin', 'manager', 'sales_team']
  },
  {
    name: 'CRM Calendar',
    href: '/internal/crm/calendar',
    icon: Activity,
    roles: ['super_admin', 'admin', 'manager', 'sales_team', 'support_team']
  },
  {
    name: 'Client Management',
    href: '/internal/client-management',
    icon: Users,
    roles: ['super_admin', 'admin', 'manager', 'sales_team', 'support_team']
  },
  {
    name: 'Projects HQ',
    href: '/internal/projects',
    icon: FolderKanban,
    roles: ['super_admin', 'admin', 'manager']
  },
  {
    name: 'Marketing HQ',
    href: '/internal/marketing',
    icon: Megaphone,
    roles: ['super_admin', 'admin', 'marketing_team']
  },
  {
    name: 'Collaboration HQ',
    href: '/internal/collaboration',
    icon: MessageSquare,
    roles: ['super_admin', 'admin', 'manager']
  },
  {
    name: 'Business Intelligence',
    href: '/insights',
    icon: TrendingUp,
    roles: ['super_admin', 'admin', 'manager']
  },
  {
    name: 'LMS HQ',
    href: '/hq/lms',
    icon: GraduationCap,
    roles: ['super_admin', 'admin', 'instructor', 'training_admin']
  },
  {
    name: 'Recruitment ATS',
    href: '/internal/recruitment',
    icon: UserCheck,
    roles: ['super_admin', 'admin', 'hr_team', 'recruiter']
  },
  {
    name: 'System Monitoring',
    href: '/internal/monitoring',
    icon: Activity,
    roles: ['super_admin', 'admin', 'manager']
  },
  {
    name: 'Analytics',
    href: '/internal/analytics',
    icon: BarChart3,
    roles: ['super_admin', 'admin', 'manager']
  },
  {
    name: 'AI Operations',
    href: '/internal/ai-operations',
    icon: Brain,
    roles: ['super_admin', 'admin', 'manager']
  },
  {
    name: 'AI WhatsApp Assistant',
    href: '/internal/ai-whatsapp-assistant',
    icon: MessageSquare,
    roles: ['super_admin', 'admin', 'manager']
  },
  {
    name: 'Workflow Automation',
    href: '/internal/workflows',
    icon: Workflow,
    roles: ['super_admin', 'admin', 'manager']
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
    icon: HeadphonesIcon,
    roles: ['super_admin', 'admin', 'support_team']
  },
  {
    name: 'Reception & Visitors',
    href: '/internal/reception/manage',
    icon: UserCheck,
    roles: ['super_admin', 'admin', 'support_team', 'reception_team']
  },
  {
    name: 'Finance',
    href: '/internal/finance',
    icon: DollarSign,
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
    icon: FileText,
    roles: ['super_admin', 'admin', 'legal_team']
  },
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
    icon: Shield,
    roles: ['super_admin', 'admin']
  }
];

export const InternalNavMenu: React.FC = () => {
  const location = useLocation();
  const { currentUserRole } = useUnifiedRoleAccess();
  const { unreadCount } = useNotifications();
  const { searchableItems } = useNavigationSearch();

  const filteredItems = navigationItems.filter(item => {
    if (!currentUserRole) return false;
    // Super admins can see everything
    if (currentUserRole === 'super_admin') return true;
    // For other roles, check if they're in the allowed roles list
    return item.roles.includes(currentUserRole);
  });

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
            items={searchableItems}
            placeholder="Search departments..."
          />
        </div>
        
        {/* Scrollable Navigation */}
        <div className="flex-1 min-h-0">
          <ScrollArea className="h-full px-4 py-6">
            <nav className="space-y-2 pr-4">
              {filteredItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                
                return (
                  <Link
                    key={item.name}
                    to={item.href}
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
                    <span className="truncate">{item.name}</span>
                  </Link>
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
