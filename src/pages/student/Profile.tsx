
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { UserCircle, Settings, Bell } from 'lucide-react';
import { useProfileData } from '@/hooks/student/useProfileData';
import ProfileSummary from '@/components/student/profile/ProfileSummary';
import PersonalInfoTab from '@/components/student/profile/PersonalInfoTab';
import NotificationsTab from '@/components/student/profile/NotificationsTab';
import SecurityTab from '@/components/student/profile/SecurityTab';

const StudentProfile: React.FC = () => {
  const {
    user,
    loading,
    formData,
    handleInputChange,
    handleSwitchChange,
    handleUpdateProfile
  } = useProfileData();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <Card className="mx-auto max-w-lg mt-8">
        <CardHeader>
          <CardTitle>Authentication Required</CardTitle>
          <CardDescription>
            Please log in to view your profile
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <>
      <Helmet>
        <title>My Profile | Recraft LMS</title>
      </Helmet>

      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Profile</h1>
          <p className="text-muted-foreground">
            Manage your profile information and settings
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Summary Card */}
          <ProfileSummary user={user} />

          {/* Profile Settings Tabs */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>
                Update your personal information and preferences
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <Tabs defaultValue="personal">
                <TabsList className="mb-4">
                  <TabsTrigger value="personal" className="flex items-center gap-2">
                    <UserCircle className="h-4 w-4" />
                    Personal Info
                  </TabsTrigger>
                  <TabsTrigger value="notifications" className="flex items-center gap-2">
                    <Bell className="h-4 w-4" />
                    Notifications
                  </TabsTrigger>
                  <TabsTrigger value="security" className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Security
                  </TabsTrigger>
                </TabsList>
                
                {/* Personal Info Tab */}
                <TabsContent value="personal">
                  <PersonalInfoTab 
                    formData={formData}
                    handleInputChange={handleInputChange}
                    handleUpdateProfile={handleUpdateProfile}
                  />
                </TabsContent>
                
                {/* Notifications Tab */}
                <TabsContent value="notifications">
                  <NotificationsTab 
                    formData={formData}
                    handleSwitchChange={handleSwitchChange}
                    handleUpdateProfile={handleUpdateProfile}
                  />
                </TabsContent>
                
                {/* Security Tab */}
                <TabsContent value="security">
                  <SecurityTab />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default StudentProfile;
