import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Camera, Save, Shield, Users, Settings } from 'lucide-react';

const AdminProfilePage: React.FC = () => {
  const { user } = useAuth();

  return (
    <>
      <Helmet>
        <title>Admin Profile | WorkCentral</title>
        <meta name="description" content="Manage your admin profile and organization settings" />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Profile</h1>
          <p className="text-muted-foreground">Manage your administrative profile and organization access</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Overview</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-4">
              <Avatar className="h-24 w-24">
                <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                  {user?.email?.slice(0, 2).toUpperCase() || 'A'}
                </AvatarFallback>
              </Avatar>
              <div className="text-center">
                <h3 className="font-semibold">{user?.user_metadata?.full_name || 'Admin User'}</h3>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
                <Badge variant="secondary" className="mt-2">
                  <Shield className="mr-1 h-3 w-3" />
                  Organization Admin
                </Badge>
              </div>
              <Button variant="outline" size="sm">
                <Camera className="mr-2 h-4 w-4" />
                Change Photo
              </Button>
            </CardContent>
          </Card>

          {/* Admin Information */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Administrative Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-name">Full Name</Label>
                  <Input 
                    id="admin-name" 
                    defaultValue={user?.user_metadata?.full_name || ''} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-title">Job Title</Label>
                  <Input id="admin-title" placeholder="e.g., Operations Manager" />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-phone">Phone Number</Label>
                  <Input id="admin-phone" type="tel" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-department">Department</Label>
                  <Input id="admin-department" placeholder="e.g., Administration" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin-email">Email Address</Label>
                <Input 
                  id="admin-email" 
                  type="email" 
                  defaultValue={user?.email || ''} 
                  disabled 
                />
              </div>
            </CardContent>
          </Card>

          {/* Admin Permissions */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="mr-2 h-5 w-5" />
                Administrative Permissions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm">User Management</span>
                  <Badge variant="default">Full Access</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm">Service Management</span>
                  <Badge variant="default">Full Access</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm">Billing Management</span>
                  <Badge variant="default">Full Access</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm">System Configuration</span>
                  <Badge variant="secondary">View Only</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm">Analytics & Reports</span>
                  <Badge variant="default">Full Access</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm">Team Management</span>
                  <Badge variant="default">Full Access</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end">
          <Button>
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </div>
    </>
  );
};

export default AdminProfilePage;