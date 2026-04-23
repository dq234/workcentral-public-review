
import React from 'react';
import { RouteObject } from 'react-router-dom';
import AuthGuard from '@/components/dashboard/AuthGuard';
import SuperAdminPortal from '@/portals/SuperAdminPortal';
import AppPortal from '@/portals/AppPortal';
import InternalPortal from '@/portals/InternalPortal';

// Super Admin Protected Routes
export const superAdminRoutes: RouteObject[] = [
  {
    path: '/super-admin/*',
    element: (
      <AuthGuard requiredRole="super_admin">
        <SuperAdminPortal />
      </AuthGuard>
    ),
  },
];

// Admin routes are now merged into AppPortal via RequireRole guard

// Internal Team Protected Routes
export const internalRoutes: RouteObject[] = [
  {
    path: '/internal/*',
    element: (
      <AuthGuard requiredRole="member">
        <InternalPortal />
      </AuthGuard>
    ),
  },
];

// App User Protected Routes
export const appUserRoutes: RouteObject[] = [
  {
    path: '/app/*',
    element: (
      <AuthGuard requiredRole="trial">
        <AppPortal />
      </AuthGuard>
    ),
  },
];
