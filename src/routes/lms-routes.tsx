import React from 'react';
import { RouteObject, Outlet, Navigate, useLocation } from 'react-router-dom';
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import { LMSRouteHandler } from '@/components/routing/LMSRouteHandler';

// LMS Pages
import CourseWorkshops from '@/pages/lms/CourseWorkshops';

// ✅ Canonical verify page (marketing version) - SINGLE handler
import LearnVerifyPage from '@/pages/website/learn/LearnVerifyPage';

// Student Portal Pages
import StudentDashboard from '@/pages/student/Dashboard';
import StudentCourseView from '@/pages/student/CourseView';
import StudentEnrolledCourses from '@/pages/student/EnrolledCourses';
import StudentLessonView from '@/pages/student/LessonView';
import StudentCertificates from '@/pages/student/Certificates';
import StudentWorkshops from '@/pages/student/Workshops';
import StudentProfile from '@/pages/student/Profile';
import StudentAchievements from '@/pages/student/Achievements';

// Student Layout Component
import StudentNavigation from '@/components/student/navigation/StudentNavigation';

// Redirect component that preserves query params (SEO-safe)
const RedirectWithParams: React.FC<{ to: string }> = ({ to }) => {
  const location = useLocation();
  return <Navigate to={`${to}${location.search || ''}`} replace />;
};

const StudentLayout: React.FC = () => (
  <div className="min-h-screen bg-background">
    <StudentNavigation />
    <div className="container mx-auto px-4 py-6">
      <Outlet />
    </div>
  </div>
);

// Public LMS Routes (accessible to everyone)
export const publicLMSRoutes: RouteObject[] = [
  // ✅ SEO-safe alias: keep /courses alive but canonicalize to /learn/courses
  {
    path: '/courses',
    element: <RedirectWithParams to="/learn/courses" />
  },
  // Keep workshops route working (not redirected)
  {
    path: '/courses/:courseId/workshops',
    element: <WebsiteLayout><CourseWorkshops /></WebsiteLayout>
  },
  // ✅ SINGLE handler for payment verification (canonical)
  {
    path: '/learn/verify',
    element: <LearnVerifyPage />
  }
];

// Student Portal Routes (require authentication)
export const studentRoutes: RouteObject[] = [
  {
    path: '/student/*',
    element: (
      <LMSRouteHandler requireAuth={true} allowedRoles={['learner', 'instructor', 'training_admin', 'admin', 'super_admin']}>
        <StudentLayout />
      </LMSRouteHandler>
    ),
    children: [
      {
        index: true,
        element: <StudentDashboard />
      },
      {
        path: 'dashboard',
        element: <StudentDashboard />
      },
      {
        path: 'courses',
        element: <StudentEnrolledCourses />
      },
      {
        path: 'courses/:courseId',
        element: <StudentCourseView />
      },
      {
        path: 'courses/:courseId/lessons/:lessonId',
        element: <StudentLessonView />
      },
      {
        path: 'certificates',
        element: <StudentCertificates />
      },
      {
        path: 'workshops',
        element: <StudentWorkshops />
      },
      {
        path: 'achievements',
        element: <StudentAchievements />
      },
      {
        path: 'profile',
        element: <StudentProfile />
      }
    ]
  }
];
