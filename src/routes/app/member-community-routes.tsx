
import React from 'react';
import { RouteObject } from 'react-router-dom';
import RequireAuth from '@/components/auth/RequireAuth';
import AppLayout from '@/components/layout/AppLayout';
import MemberCommunityPage from '@/pages/app/MemberCommunityPage';

export const memberCommunityRoutes: RouteObject[] = [
  {
    path: 'member-community',
    element: <MemberCommunityPage />,
  },
];
