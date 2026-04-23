
import React from 'react';
import { RouteObject } from 'react-router-dom';
import { 
  HRHomePage, 
  EmployeePortal, 
  MyHRProfile,
  AttendanceTracker,
  LeaveManagement,
  PerformanceReviewComponent,
  PolicyDocumentsViewer
} from '@/modules/hrm';

export const hrmRoutes: RouteObject[] = [
  {
    path: 'hrm',
    children: [
      {
        index: true,
        element: <HRHomePage />
      },
      {
        path: 'dashboard',
        element: <HRHomePage />
      },
      {
        path: 'employee-portal',
        element: <EmployeePortal />
      },
      {
        path: 'my-profile',
        element: <MyHRProfile />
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
        path: 'documents',
        element: <PolicyDocumentsViewer />
      }
    ]
  }
];
