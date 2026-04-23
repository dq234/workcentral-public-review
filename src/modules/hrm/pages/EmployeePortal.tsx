import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Calendar, Clock, GraduationCap, Settings, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useEnsureStaffProfile } from '@/hooks/useEnsureStaffProfile';
import AttendanceTracker from '../components/AttendanceTracker';
import LeaveManagement from '../components/LeaveManagement';
import EmployeeProfileCard from '../components/EmployeeProfileCard';
import EmployeeLearningDashboard from '../components/EmployeeLearningDashboard';
import NotificationSettings from '@/components/pwa/NotificationSettings';
import SyncStatusIndicator from '@/components/pwa/SyncStatusIndicator';
import { useHRData } from '../hooks/useHRData';

const EmployeePortal: React.FC = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const staffProfile = useEnsureStaffProfile(activeWorkspace?.id ?? null);
  const { employees } = useHRData();
  
  const currentEmployee = employees.find(emp => emp.user_id === user?.id) || employees[0];

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Helmet>
        <title>Employee Portal | WorkCentral</title>
        <meta name="description" content="Employee self-service portal for managing personal HR information." />
      </Helmet>

      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Employee Portal</h1>
          <p className="text-muted-foreground">
            Manage your profile, attendance, and leave requests
          </p>
        </div>
        <SyncStatusIndicator showLabel />
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-5">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="leave">Leave</TabsTrigger>
          <TabsTrigger value="learning">Learning</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          {staffProfile.status === 'loading' ? (
            <Card>
              <CardContent className="p-6 flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                <p className="text-muted-foreground">Provisioning your profile…</p>
              </CardContent>
            </Card>
          ) : currentEmployee ? (
            <EmployeeProfileCard employee={currentEmployee} />
          ) : staffProfile.status === 'error' ? (
            <Card>
              <CardContent className="p-6">
                <p className="text-destructive">Unable to load your employee profile. Please contact your administrator.</p>
                <p className="text-xs text-muted-foreground mt-1">{staffProfile.error}</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-6 flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                <p className="text-muted-foreground">Loading employee data…</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="attendance">
          <AttendanceTracker />
        </TabsContent>

        <TabsContent value="leave">
          <LeaveManagement />
        </TabsContent>

        <TabsContent value="learning">
          <EmployeeLearningDashboard />
        </TabsContent>

        <TabsContent value="settings">
          <div className="space-y-6">
            <NotificationSettings />
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Account Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Additional employee settings and preferences.</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EmployeePortal;
