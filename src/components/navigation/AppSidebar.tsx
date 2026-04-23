import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Home, 
  Settings, 
  HelpCircle, 
  CreditCard,
  Users,
  Calendar,
  Building2,
  MapPin,
  Mail,
  LayoutGrid,
  Shield,
  BarChart3,
  Wrench,
  FileText,
  Warehouse,
  GraduationCap,
} from 'lucide-react';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { useWorkspace } from "@/hooks/useWorkspace";
import { OrganizationSwitcher } from "@/modules/dashboard/app/components/member/OrganizationSwitcher";

const mainItems = [
  { title: "Dashboard", url: "/app/dashboard", icon: Home },
  { title: "My Services", url: "/app/my-services", icon: LayoutGrid },
  { title: "My Bookings", url: "/app/bookings", icon: Calendar },
];

const accountItems = [
  { title: "Billing", url: "/app/billing", icon: CreditCard },
  { title: "Community", url: "/app/community", icon: Users },
  { title: "Support", url: "/app/support", icon: HelpCircle },
  { title: "Settings", url: "/app/settings", icon: Settings },
];

const adminItems = [
  { title: "Admin Dashboard", url: "/app/admin/dashboard", icon: Shield },
  { title: "User Management", url: "/app/admin/users", icon: Users },
  { title: "Services", url: "/app/admin/services", icon: Wrench },
  { title: "Billing", url: "/app/admin/billing", icon: CreditCard },
  { title: "Analytics", url: "/app/admin/analytics", icon: BarChart3 },
  { title: "Workspaces", url: "/app/admin/workspaces", icon: Building2 },
  { title: "Bookings", url: "/app/admin/bookings", icon: Calendar },
  { title: "Office Leases", url: "/app/admin/office-leases", icon: FileText },
  { title: "Inventory", url: "/app/admin/coworking-inventory", icon: Warehouse },
  { title: "LMS Admin", url: "/app/admin/learn", icon: GraduationCap },
  { title: "Admin Settings", url: "/app/admin/settings", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const { activeWorkspace, workspaces, workspaceMembers } = useWorkspace();
  const { hasRoleOrHigher } = useUnifiedRoleAccess();
  const collapsed = state === "collapsed";
  const isAdmin = hasRoleOrHigher('admin');

  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive ? "bg-primary text-primary-foreground font-medium" : "hover:bg-accent hover:text-accent-foreground";

  return (
    <Sidebar className={collapsed ? "w-14" : "w-60"} collapsible="icon">
      {/* Header with Organization Context */}
      {!collapsed && (
        <SidebarHeader className="border-b border-border">
          <div className="p-3 space-y-3">
            {activeWorkspace && (
              <div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Building2 className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm truncate">{activeWorkspace.name}</h3>
                    <p className="text-xs text-muted-foreground capitalize">
                      {activeWorkspace.status}
                    </p>
                  </div>
                </div>
                {workspaceMembers && workspaceMembers.length > 0 && (
                  <div className="mt-2 flex items-center gap-2">
                    <Users className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {workspaceMembers.length} team member{workspaceMembers.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </div>
            )}

            {workspaces && workspaces.length >= 2 && (
              <OrganizationSwitcher className="w-full" />
            )}
          </div>
        </SidebarHeader>
      )}

      <SidebarContent>
        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      end={item.url === "/app/dashboard"}
                      className={getNavCls}
                    >
                      <item.icon className="h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Account Section */}
        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {accountItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      className={getNavCls}
                    >
                      <item.icon className="h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Admin Section — visible only to admin+ roles */}
        {isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel>Admin</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink 
                        to={item.url} 
                        className={getNavCls}
                      >
                        <item.icon className="h-4 w-4" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      {/* Footer with Quick Contact */}
      {!collapsed && (
        <SidebarFooter className="border-t border-border">
          <div className="p-3">
            <div className="text-xs text-muted-foreground mb-2">Need Help?</div>
            <div className="space-y-1 text-xs">
              <a 
                href="mailto:support@workcentral.ng" 
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <Mail className="h-3 w-3" />
                support@workcentral.ng
              </a>
              <a 
                href="https://maps.google.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <MapPin className="h-3 w-3" />
                View Locations
              </a>
            </div>
          </div>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
