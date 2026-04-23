
import React from 'react';
import { Outlet } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const AppUserDashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome to your WorkCentral dashboard
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Active Bookings</CardTitle>
              <CardDescription>Your current bookings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3</div>
              <p className="text-sm text-muted-foreground">Active bookings</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Services Used</CardTitle>
              <CardDescription>Services you're using</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2</div>
              <p className="text-sm text-muted-foreground">Active services</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>This Month</CardTitle>
              <CardDescription>Your monthly usage</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₦25K</div>
              <p className="text-sm text-muted-foreground">Total spend</p>
            </CardContent>
          </Card>
        </div>

        <Outlet />
      </div>
    </div>
  );
};

export default AppUserDashboard;
