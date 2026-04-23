
import React from 'react';
import { Outlet } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const AdminDashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your organization and team
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Team Members</CardTitle>
              <CardDescription>Active team members</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">28</div>
              <p className="text-sm text-muted-foreground">Active users</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Services</CardTitle>
              <CardDescription>Active services</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">5</div>
              <p className="text-sm text-muted-foreground">Services in use</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Monthly Usage</CardTitle>
              <CardDescription>Current month usage</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₦450K</div>
              <p className="text-sm text-muted-foreground">Total spend</p>
            </CardContent>
          </Card>
        </div>

        <Outlet />
      </div>
    </div>
  );
};

export default AdminDashboard;
