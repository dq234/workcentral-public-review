
import React, { useState } from 'react';
import { Sidebar, SidebarContent, SidebarTrigger, useSidebar } from '@/components/ui/sidebar';
import AdminSidebarNavigation from './navigation/AdminSidebarNavigation';
import AdminSidebarHeader from './navigation/AdminSidebarHeader';
import AdminSidebarUserProfile from './navigation/AdminSidebarUserProfile';

const AdminSidebar: React.FC = () => {
  return (
    <Sidebar className="w-64 border-r">
      <SidebarTrigger className="m-2 self-end" />
      
      <SidebarContent>
        <AdminSidebarHeader />
        <div className="flex-1 py-6 px-3 flex flex-col justify-between overflow-y-auto">
          <AdminSidebarNavigation />
          <AdminSidebarUserProfile />
        </div>
      </SidebarContent>
    </Sidebar>
  );
};

export default AdminSidebar;
