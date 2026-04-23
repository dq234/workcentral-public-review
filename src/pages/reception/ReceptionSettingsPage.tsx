import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings, Save, Bell, Shield, Camera, Key } from "lucide-react";
import ReceptionLayout from "./ReceptionLayout";

const ReceptionSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState({
    notifications: {
      emailNotifications: true,
      smsNotifications: false,
      desktopAlerts: true,
      overdueAlerts: true
    },
    security: {
      requirePhotos: true,
      backgroundChecks: false,
      accessControlIntegration: true,
      autoLockdown: false
    },
    workflow: {
      autoCheckout: 8,
      requireHost: true,
      allowSelfService: true,
      captureSignature: false
    }
  });

  const handleSave = () => {
    // Save settings logic here
    console.log("Settings saved:", settings);
  };

  return (
    <ReceptionLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Reception Settings</h1>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 mr-2" />
                Notification Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="email-notifications">Email Notifications</Label>
                <Switch
                  id="email-notifications"
                  checked={settings.notifications.emailNotifications}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      notifications: { ...prev.notifications, emailNotifications: checked }
                    }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="sms-notifications">SMS Notifications</Label>
                <Switch
                  id="sms-notifications"
                  checked={settings.notifications.smsNotifications}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      notifications: { ...prev.notifications, smsNotifications: checked }
                    }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="desktop-alerts">Desktop Alerts</Label>
                <Switch
                  id="desktop-alerts"
                  checked={settings.notifications.desktopAlerts}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      notifications: { ...prev.notifications, desktopAlerts: checked }
                    }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="overdue-alerts">Overdue Visitor Alerts</Label>
                <Switch
                  id="overdue-alerts"
                  checked={settings.notifications.overdueAlerts}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      notifications: { ...prev.notifications, overdueAlerts: checked }
                    }))
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Security Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Security Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="require-photos">Require Visitor Photos</Label>
                <Switch
                  id="require-photos"
                  checked={settings.security.requirePhotos}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      security: { ...prev.security, requirePhotos: checked }
                    }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="background-checks">Background Check Integration</Label>
                <Switch
                  id="background-checks"
                  checked={settings.security.backgroundChecks}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      security: { ...prev.security, backgroundChecks: checked }
                    }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="access-control">Access Control Integration</Label>
                <Switch
                  id="access-control"
                  checked={settings.security.accessControlIntegration}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      security: { ...prev.security, accessControlIntegration: checked }
                    }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="auto-lockdown">Emergency Auto-Lockdown</Label>
                <Switch
                  id="auto-lockdown"
                  checked={settings.security.autoLockdown}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      security: { ...prev.security, autoLockdown: checked }
                    }))
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Workflow Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Workflow Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="auto-checkout">Auto Checkout (hours)</Label>
                <Input
                  id="auto-checkout"
                  type="number"
                  value={settings.workflow.autoCheckout}
                  onChange={(e) =>
                    setSettings(prev => ({
                      ...prev,
                      workflow: { ...prev.workflow, autoCheckout: parseInt(e.target.value) }
                    }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="require-host">Require Host Assignment</Label>
                <Switch
                  id="require-host"
                  checked={settings.workflow.requireHost}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      workflow: { ...prev.workflow, requireHost: checked }
                    }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="self-service">Allow Self-Service Kiosk</Label>
                <Switch
                  id="self-service"
                  checked={settings.workflow.allowSelfService}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      workflow: { ...prev.workflow, allowSelfService: checked }
                    }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="capture-signature">Capture Digital Signature</Label>
                <Switch
                  id="capture-signature"
                  checked={settings.workflow.captureSignature}
                  onCheckedChange={(checked) =>
                    setSettings(prev => ({
                      ...prev,
                      workflow: { ...prev.workflow, captureSignature: checked }
                    }))
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Integration Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Key className="h-5 w-5 mr-2" />
                Integrations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Door Access System</Label>
                <Select defaultValue="none">
                  <SelectTrigger>
                    <SelectValue placeholder="Select system" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Not Connected</SelectItem>
                    <SelectItem value="hid">HID Access Control</SelectItem>
                    <SelectItem value="genetec">Genetec Security Center</SelectItem>
                    <SelectItem value="lenel">Lenel OnGuard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Camera System</Label>
                <Select defaultValue="none">
                  <SelectTrigger>
                    <SelectValue placeholder="Select system" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Not Connected</SelectItem>
                    <SelectItem value="axis">Axis Camera Station</SelectItem>
                    <SelectItem value="milestone">Milestone XProtect</SelectItem>
                    <SelectItem value="genetec-video">Genetec Security Center</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Employee Directory</Label>
                <Select defaultValue="active_directory">
                  <SelectTrigger>
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active_directory">Active Directory</SelectItem>
                    <SelectItem value="okta">Okta</SelectItem>
                    <SelectItem value="azure">Azure AD</SelectItem>
                    <SelectItem value="google">Google Workspace</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" variant="outline">
                Test Connections
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Company Information */}
        <Card>
          <CardHeader>
            <CardTitle>Company Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="company-name">Company Name</Label>
                <Input id="company-name" defaultValue="WorkCentral" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reception-phone">Reception Phone</Label>
                <Input id="reception-phone" defaultValue="+1 (555) 123-4567" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="welcome-message">Welcome Message</Label>
              <Textarea
                id="welcome-message"
                placeholder="Welcome to our office..."
                defaultValue="Welcome to WorkCentral! Please check in with reception and we'll notify your host."
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </ReceptionLayout>
  );
};

export default ReceptionSettingsPage;