
import React from 'react';
import { RouteObject } from 'react-router-dom';
import { 
  AdminHRPanel, 
  HRReports, 
  HRHomePage,
  EmployeeDirectory,
  AttendanceTracker,
  LeaveManagement,
  PerformanceReviewComponent,
  PayrollManager,
  HRAnalyticsDashboard,
  OnboardingWorkflow,
  OffboardingWorkflow,
  PolicyDocumentsViewer,
  OrganizationChart
} from '@/modules/hrm';

export const superAdminHRMRoutes: RouteObject[] = [
  {
    path: 'hrm',
    children: [
      {
        index: true,
        element: <AdminHRPanel />
      },
      {
        path: 'dashboard',
        element: <AdminHRPanel />
      },
      {
        path: 'overview',
        element: <HRHomePage />
      },
      {
        path: 'reports',
        element: <HRReports />
      },
      {
        path: 'employees',
        element: <EmployeeDirectory />
      },
      {
        path: 'attendance',
        element: <AttendanceTracker />
      },
      {
        path: 'leave',
        element: <LeaveManagement />
      },
      {
        path: 'performance',
        element: <PerformanceReviewComponent />
      },
      {
        path: 'payroll',
        element: <PayrollManager />
      },
      {
        path: 'onboarding',
        element: <OnboardingWorkflow />
      },
      {
        path: 'offboarding',
        element: <OffboardingWorkflow />
      },
      {
        path: 'analytics',
        element: <HRAnalyticsDashboard />
      },
      {
        path: 'policies',
        element: <PolicyDocumentsViewer />
      },
      {
        path: 'system-analytics',
        element: <HRAnalyticsDashboard />
      },
      {
        path: 'global-policies',
        element: <PolicyDocumentsViewer />
      },
      {
        path: 'org-chart',
        element: <OrganizationChart />
      }
    ]
  }
];
