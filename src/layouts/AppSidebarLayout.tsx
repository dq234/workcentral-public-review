import React from 'react';
import { Outlet } from 'react-router-dom';
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from '@/components/navigation/AppSidebar';
import { Toaster } from '@/components/ui/toaster';
import { Separator } from '@/components/ui/separator';
import PortalNavigator from '@/components/navigation/PortalNavigator';
import UserProfileDropdown from '@/components/navigation/UserProfileDropdown';
import { NotificationBell } from '@/components/portal/NotificationBell';
import { AppBottomNav } from '@/components/navigation/AppBottomNav';
import { ProductionBadge } from '@/components/ui/ProductionBadge';
import { SystemStatusBanner } from '@/components/ux/SystemStatusBanner';

interface AppSidebarLayoutProps {
  children?: React.ReactNode;
}

export function AppSidebarLayout({ children }: AppSidebarLayoutProps) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 h-4" />
            </div>
            <div className="ml-auto flex items-center gap-4 px-4">
              <ProductionBadge className="hidden md:flex" />
              <PortalNavigator />
              <NotificationBell />
              <UserProfileDropdown />
            </div>
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4 pt-0 pb-20 md:pb-4">
            <SystemStatusBanner className="mt-4" />
            {children || <Outlet />}
          </div>
        </SidebarInset>
      </div>
      <AppBottomNav />
      <Toaster />
    </SidebarProvider>
  );
}

export default AppSidebarLayout;