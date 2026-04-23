import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BarChart3, 
  Shield, 
  Users, 
  Settings, 
  TrendingUp,
  Database,
  Bell,
  FileText,
  Zap,
  Monitor,
  Lock,
  Cpu,
  Target,
  Building2,
  Palette,
  UserCog,
  DollarSign,
  Wifi,
  AlertTriangle,
  Image,
  Server,
  Building,
  CreditCard
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

const navigationItems = [
  // Core Management
  { name: 'Dashboard', href: '/super-admin/dashboard', icon: LayoutDashboard, group: 'Core' },
  { name: 'Platform Analytics', href: '/super-admin/platform-analytics', icon: BarChart3, group: 'Core' },
  { name: 'User Management', href: '/super-admin/user-management', icon: Users, group: 'Core' },
  { name: 'Staff Access', href: '/super-admin/staff-access', icon: UserCog, group: 'Core' },
  { name: 'Workspace Management', href: '/super-admin/workspaces', icon: Building, group: 'Core' },
  { name: 'Backend Operations', href: '/super-admin/backend-operations', icon: Server, group: 'Core' },
  
  // Security & Monitoring
  { name: 'Security Center', href: '/super-admin/security', icon: Shield, group: 'Security' },
  { name: 'Alert System', href: '/super-admin/alerts', icon: Bell, group: 'Security' },
  { name: 'Mobile Security', href: '/super-admin/mobile-security', icon: Lock, group: 'Security' },
  
  // System Performance
  { name: 'Performance Monitor', href: '/super-admin/performance-monitoring', icon: Monitor, group: 'System' },
  { name: 'Optimization', href: '/super-admin/optimization', icon: Zap, group: 'System' },
  { name: 'Resource Manager', href: '/super-admin/resources', icon: Cpu, group: 'System' },
  
  // Integrations & APIs
  { name: 'API Integrations', href: '/super-admin/integrations', icon: Wifi, group: 'Integrations' },
  { name: 'Real-time Sync', href: '/super-admin/realtime', icon: Database, group: 'Integrations' },
  { name: 'Self-Healing AI', href: '/super-admin/ai-infrastructure', icon: Target, group: 'Integrations' },
  
  // Enterprise Features
  { name: 'Multi-Tenant', href: '/super-admin/multi-tenant', icon: Building2, group: 'Enterprise' },
  { name: 'White Label', href: '/super-admin/white-label', icon: Palette, group: 'Enterprise' },
  { name: 'Security Audit', href: '/super-admin/security-audit', icon: AlertTriangle, group: 'Enterprise' },
  
  // Financial & Reports
  { name: 'Financial Dashboard', href: '/super-admin/financial', icon: DollarSign, group: 'Analytics' },
  { name: 'Subscriptions', href: '/super-admin/subscription', icon: CreditCard, group: 'Analytics' },
  { name: 'Data Export', href: '/super-admin/data-export', icon: FileText, group: 'Analytics' },
  { name: 'Advanced Analytics', href: '/super-admin/analytics', icon: TrendingUp, group: 'Analytics' },
  
  // Configuration
  { name: 'Platform Settings', href: '/super-admin/settings', icon: Settings, group: 'Config' },
  { name: 'Image Gallery Manager', href: '/super-admin/image-gallery', icon: Image, group: 'Config' },
  { name: 'Profile', href: '/super-admin/profile', icon: UserCog, group: 'Config' },
];

const groups = [
  { name: 'Core', items: navigationItems.filter(item => item.group === 'Core') },
  { name: 'Security', items: navigationItems.filter(item => item.group === 'Security') },
  { name: 'System', items: navigationItems.filter(item => item.group === 'System') },
  { name: 'Integrations', items: navigationItems.filter(item => item.group === 'Integrations') },
  { name: 'Enterprise', items: navigationItems.filter(item => item.group === 'Enterprise') },
  { name: 'Analytics', items: navigationItems.filter(item => item.group === 'Analytics') },
  { name: 'Config', items: navigationItems.filter(item => item.group === 'Config') },
];

export function SuperAdminSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;

  const isActive = (path: string) => currentPath === path;
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive ? "bg-primary text-primary-foreground font-medium" : "hover:bg-muted/50";

  const isCollapsed = state === 'collapsed';

  return (
    <Sidebar
      className={isCollapsed ? "w-14" : "w-64"}
      collapsible="icon"
    >
      <SidebarContent className="px-2">
        {groups.map((group) => (
          <SidebarGroup key={group.name}>
            <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {!isCollapsed && group.name}
            </SidebarGroupLabel>
            
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton asChild>
                      <NavLink 
                        to={item.href} 
                        end 
                        className={getNavCls}
                        title={isCollapsed ? item.name : undefined}
                      >
                        <item.icon className={`h-4 w-4 ${isCollapsed ? 'mx-auto' : 'mr-2'}`} />
                        {!isCollapsed && <span className="text-sm">{item.name}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}