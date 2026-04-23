
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useHRData } from '../hooks/useHRData';
import EmployeeProfile from '../components/EmployeeProfile';
import { User } from 'lucide-react';

const MyHRProfile: React.FC = () => {
  const { user } = useAuth();
  const { employees, isLoading } = useHRData();
  
  const myProfile = employees.find(emp => emp.user_id === user?.id);

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="ml-3">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!myProfile) {
    return (
      <div className="container mx-auto p-6">
        <Helmet>
          <title>My HR Profile | WorkCentral</title>
        </Helmet>
        
        <Card>
          <CardContent className="p-12 text-center">
            <User className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h2 className="text-xl font-semibold mb-2">Profile Not Found</h2>
            <p className="text-gray-600 mb-4">
              Your employee profile hasn't been set up yet. Please contact your HR administrator.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Helmet>
        <title>My HR Profile | WorkCentral</title>
        <meta name="description" content="View and manage your employee profile, attendance, and leave information." />
      </Helmet>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground">
          View your employee information and HR details
        </p>
      </div>

      <EmployeeProfile 
        employee={myProfile}
        showSensitiveInfo={false} // Users can't see their own salary in this view
      />
    </div>
  );
};

export default MyHRProfile;
