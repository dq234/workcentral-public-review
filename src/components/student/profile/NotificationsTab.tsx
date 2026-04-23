import React from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Save, Bell, Mail, BookOpen } from 'lucide-react';

interface ProfileFormData {
  fullName: string;
  email: string;
  bio: string;
  receiveEmailNotifications: boolean;
  receiveCourseMaterials: boolean;
}

interface NotificationsTabProps {
  formData: ProfileFormData;
  handleSwitchChange: (name: string, checked: boolean) => void;
  handleUpdateProfile: () => Promise<void>;
}

const NotificationsTab: React.FC<NotificationsTabProps> = ({
  formData,
  handleSwitchChange,
  handleUpdateProfile
}) => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Email Notifications
          </CardTitle>
          <CardDescription>
            Choose what email notifications you'd like to receive
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="email-notifications">General Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Receive notifications about account activity and important updates
              </p>
            </div>
            <Switch
              id="email-notifications"
              checked={formData.receiveEmailNotifications}
              onCheckedChange={(checked) => 
                handleSwitchChange('receiveEmailNotifications', checked)
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="course-materials">Course Materials</Label>
              <p className="text-sm text-muted-foreground">
                Receive emails when new course materials are available
              </p>
            </div>
            <Switch
              id="course-materials"
              checked={formData.receiveCourseMaterials}
              onCheckedChange={(checked) => 
                handleSwitchChange('receiveCourseMaterials', checked)
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Push Notifications
          </CardTitle>
          <CardDescription>
            Manage browser and mobile push notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Course Reminders</Label>
              <p className="text-sm text-muted-foreground">
                Get reminded about upcoming lessons and deadlines
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>New Content</Label>
              <p className="text-sm text-muted-foreground">
                Be notified when new courses or content is available
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleUpdateProfile}>
          <Save className="mr-2 h-4 w-4" />
          Save Preferences
        </Button>
      </div>
    </div>
  );
};

export default NotificationsTab;