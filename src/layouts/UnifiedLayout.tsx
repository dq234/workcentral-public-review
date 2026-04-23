import React from 'react';
import { Outlet } from 'react-router-dom';
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { UnifiedSidebar, NavGroup } from '@/components/navigation/UnifiedSidebar';
import { Toaster } from '@/components/ui/toaster';
import { Separator } from '@/components/ui/separator';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import PortalNavigator from '@/components/navigation/PortalNavigator';
import UserProfileDropdown from '@/components/navigation/UserProfileDropdown';
import { ProductionBadge } from '@/components/ui/ProductionBadge';
import { SystemStatusBanner } from '@/components/ux/SystemStatusBanner';

interface UnifiedLayoutProps {
  title: string;
  navigation: NavGroup[];
  userRole?: string | string[];
  unreadCount?: number;
  backLink?: {
    label: string;
    href: string;
  };
  breadcrumbs?: {
    label: string;
    href?: string;
  }[];
  children?: React.ReactNode;
  mobileNav?: React.ReactNode;
}

export function UnifiedLayout({ 
  title,
  navigation,
  userRole,
  unreadCount = 0,
  backLink,
  breadcrumbs,
  children,
  mobileNav
}: UnifiedLayoutProps) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <UnifiedSidebar
          title={title}
          navigation={navigation}
          userRole={userRole}
          unreadCount={unreadCount}
          backLink={backLink}
        />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 h-4" />
              {breadcrumbs && (
                <Breadcrumb className="hidden sm:flex">
                  <BreadcrumbList>
                    {breadcrumbs.map((crumb, index) => (
                      <React.Fragment key={`breadcrumb-${index}`}>
                        {index > 0 && <BreadcrumbSeparator />}
                        <BreadcrumbItem>
                          {crumb.href ? (
                            <BreadcrumbLink href={crumb.href}>
                              {crumb.label}
                            </BreadcrumbLink>
                          ) : (
                            <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                          )}
                        </BreadcrumbItem>
                      </React.Fragment>
                    ))}
                  </BreadcrumbList>
                </Breadcrumb>
              )}
            </div>
            <div className="ml-auto flex items-center gap-4 px-4">
              <ProductionBadge className="hidden md:flex" />
              <PortalNavigator />
              <UserProfileDropdown />
            </div>
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4 pt-0 pb-20 md:pb-4">
            <SystemStatusBanner className="mt-4" />
            {children || <Outlet />}
          </div>
        </SidebarInset>
      </div>
      {/* Mobile Bottom Navigation */}
      {mobileNav}
      <Toaster />
    </SidebarProvider>
  );
}

export default UnifiedLayout;