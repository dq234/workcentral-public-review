
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import EmployeeDirectory from '../components/EmployeeDirectory';
import AttendanceTracker from '../components/AttendanceTracker';
import LeaveManagement from '../components/LeaveManagement';
import HRAnalyticsDashboard from '../components/HRAnalyticsDashboard';
import EmployeeProfile from '../components/EmployeeProfile';
import PerformanceReviewWorkflow from '../components/PerformanceReviewWorkflow';
import EmployeeOnboarding from '../components/EmployeeOnboarding';
import DocumentManagement from '../components/DocumentManagement';
import HRNotifications from '../components/HRNotifications';
import { Employee } from '../types';

const HRHomePage: React.FC = () => {
  const { currentUserRole, isSuperAdmin, isAdmin } = useUnifiedRoleAccess();
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Check if user has HR management permissions
  const canViewSensitiveInfo = isSuperAdmin() || isAdmin() || currentUserRole === 'admin' || currentUserRole === 'manager';

  const handleViewEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setActiveTab('profile');
  };

  if (selectedEmployee && activeTab === 'profile') {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Helmet>
          <title>Employee Profile - HR Management | WorkCentral</title>
        </Helmet>
        
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => {
              setSelectedEmployee(null);
              setActiveTab('overview');
            }}
            className="text-blue-600 hover:text-blue-800"
          >
            ← Back to HR Dashboard
          </button>
        </div>

        <EmployeeProfile 
          employee={selectedEmployee}
          showSensitiveInfo={canViewSensitiveInfo}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Helmet>
        <title>HR Management | WorkCentral</title>
        <meta name="description" content="Comprehensive HR management dashboard with employee directory, attendance tracking, leave management, and AI-powered insights." />
      </Helmet>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Human Resources</h1>
        <p className="text-muted-foreground">
          Manage your workforce with comprehensive HR tools and AI-powered insights
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 md:grid-cols-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="employees">Employees</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="leave">Leave</TabsTrigger>
          <TabsTrigger value="onboarding">Onboarding</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <HRAnalyticsDashboard />
        </TabsContent>

        <TabsContent value="employees" className="space-y-6">
          <EmployeeDirectory onViewEmployee={handleViewEmployee} />
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <PerformanceReviewWorkflow />
        </TabsContent>

        <TabsContent value="attendance" className="space-y-6">
          <AttendanceTracker />
        </TabsContent>

        <TabsContent value="leave" className="space-y-6">
          <LeaveManagement />
        </TabsContent>

        <TabsContent value="onboarding" className="space-y-6">
          <EmployeeOnboarding />
        </TabsContent>

        <TabsContent value="documents" className="space-y-6">
          <DocumentManagement />
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <HRNotifications />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default HRHomePage;
