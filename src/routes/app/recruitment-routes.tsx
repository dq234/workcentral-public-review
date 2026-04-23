import React, { lazy } from 'react';
import { RouteObject } from 'react-router-dom';
import InternalRecruitmentDashboard from '@/pages/internal/recruitment/InternalRecruitmentDashboard';
const AIMatchingDashboard = lazy(() => import('@/components/recruitment/enhanced/AIMatchingDashboard'));
import InterviewScheduler from '@/components/recruitment/enhanced/InterviewScheduler';
const ZohoImportPage = lazy(() => import('@/pages/app/recruitment/ZohoImportPage'));

export const recruitmentRoutes: RouteObject[] = [
  {
    path: 'recruitment',
    children: [
      {
        index: true,
        element: <InternalRecruitmentDashboard />
      },
      {
        path: 'dashboard',
        element: <InternalRecruitmentDashboard />
      },
      {
        path: 'ai-matching',
        element: <AIMatchingDashboard />
      },
      {
        path: 'interviews',
        element: <InterviewScheduler />
      },
      {
        path: 'import/zoho',
        element: <ZohoImportPage />
      },
      {
        path: 'settings',
        element: <InternalRecruitmentDashboard />
      }
    ]
  }
];