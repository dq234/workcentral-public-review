import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Shield, 
  Key, 
  Database, 
  FileText, 
  Users, 
  Settings,
  Eye,
  Edit,
  Trash2,
  Lock,
  AlertTriangle
} from 'lucide-react';

interface RolePermissionsSetupProps {
  invitation: any;
  onboardingData: any;
  updateOnboardingData: (key: string, value: any) => void;
  nextStep: () => void;
  previousStep: () => void;
  user: any;
}

export const RolePermissionsSetup: React.FC<RolePermissionsSetupProps> = ({
  invitation,
  onboardingData,
  updateOnboardingData,
  nextStep,
  previousStep,
  user
}) => {
  const [notificationPreferences, setNotificationPreferences] = useState(
    onboardingData.notificationPreferences || {
      email_updates: true,
      task_assignments: true,
      deadline_reminders: true,
      security_alerts: true,
      department_announcements: true
    }
  );

  const roleHierarchy = {
    'super_admin': {
      level: 5,
      title: 'Super Administrator',
      description: 'Full system access and administrative control',
      permissions: ['full_access', 'user_management', 'system_settings', 'financial_data', 'security_settings'],
      restrictions: []
    },
    'admin': {
      level: 4,
      title: 'Administrator',
      description: 'Department-wide administrative access',
      permissions: ['department_management', 'user_creation', 'reporting', 'workflow_management'],
      restrictions: ['system_settings', 'security_settings']
    },
    'manager': {
      level: 3,
      title: 'Manager',
      description: 'Team leadership and project management',
      permissions: ['team_management', 'project_oversight', 'performance_reviews', 'budget_approval'],
      restrictions: ['user_creation', 'system_settings', 'financial_data']
    },
    'member': {
      level: 2,
      title: 'Team Member',
      description: 'Standard employee access with role-specific permissions',
      permissions: ['department_access', 'task_management', 'collaboration_tools'],
      restrictions: ['user_management', 'financial_data', 'system_settings']
    },
    'trial': {
      level: 1,
      title: 'Trial User',
      description: 'Limited access for evaluation period',
      permissions: ['basic_access', 'limited_collaboration'],
      restrictions: ['data_export', 'user_management', 'financial_data', 'system_settings']
    }
  };

  const teamPermissions = {
    'sales_team': ['crm_access', 'lead_management', 'sales_reporting', 'customer_data'],
    'support_team': ['ticket_management', 'customer_communication', 'knowledge_base', 'escalation_procedures'],
    'finance_team': ['financial_reporting', 'invoice_management', 'expense_tracking', 'budget_access'],
    'hr_team': ['employee_records', 'recruitment_tools', 'performance_management', 'policy_access'],
    'legal_team': ['contract_management', 'compliance_tools', 'legal_documents', 'audit_access'],
    'executive_team': ['strategic_planning', 'company_metrics', 'board_reporting', 'all_department_overview']
  };

  const currentRole = roleHierarchy[invitation.app_role as keyof typeof roleHierarchy] || roleHierarchy.member;
  const currentTeamPerms = invitation.internal_team_role ? 
    teamPermissions[invitation.internal_team_role as keyof typeof teamPermissions] || [] : [];

  const handleNotificationChange = (key: string, value: boolean) => {
    const updated = { ...notificationPreferences, [key]: value };
    setNotificationPreferences(updated);
    updateOnboardingData('notificationPreferences', updated);
  };

  const handleContinue = () => {
    updateOnboardingData('permissionsSetup', {
      role: invitation.app_role,
      teamRole: invitation.internal_team_role,
      notifications: notificationPreferences,
      setupTimestamp: new Date().toISOString()
    });
    nextStep();
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
            <span>Step 3 of 4</span>
            <span>Permissions & Access</span>
          </div>
          <div className="w-full bg-secondary h-2 rounded-full">
            <div className="bg-primary h-2 rounded-full" style={{ width: '75%' }}></div>
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Access & Permissions Setup</h1>
          <p className="text-muted-foreground">
            Review your access level and configure your preferences
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Role & Access Level */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Your Access Level
              </CardTitle>
              <CardDescription>
                System access based on your role
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h3 className="font-medium">{currentRole.title}</h3>
                  <p className="text-sm text-muted-foreground">{currentRole.description}</p>
                </div>
                <Badge variant="outline">Level {currentRole.level}</Badge>
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">Permissions Granted</Label>
                <div className="mt-2 space-y-2">
                  {currentRole.permissions.map((permission) => (
                    <div key={permission} className="flex items-center space-x-2">
                      <Key className="h-4 w-4 text-green-600" />
                      <span className="text-sm capitalize">{permission.replace('_', ' ')}</span>
                    </div>
                  ))}
                </div>
              </div>

              {currentRole.restrictions.length > 0 && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Access Restrictions</Label>
                  <div className="mt-2 space-y-2">
                    {currentRole.restrictions.map((restriction) => (
                      <div key={restriction} className="flex items-center space-x-2">
                        <Lock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground capitalize">{restriction.replace('_', ' ')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {invitation.internal_team_role && (
                <div className="pt-4 border-t">
                  <Label className="text-sm font-medium text-muted-foreground">Team-Specific Access</Label>
                  <div className="mt-2">
                    <Badge variant="secondary" className="mb-2">
                      {invitation.internal_team_role.replace('_', ' ').replace('team', '').trim()}
                    </Badge>
                    <div className="space-y-1">
                      {currentTeamPerms.map((perm) => (
                        <div key={perm} className="flex items-center space-x-2">
                          <Database className="h-3 w-3 text-blue-600" />
                          <span className="text-xs capitalize">{perm.replace('_', ' ')}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notification Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Notification Preferences
              </CardTitle>
              <CardDescription>
                Configure how you want to stay informed
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="email_updates">Email Updates</Label>
                    <p className="text-sm text-muted-foreground">General company announcements</p>
                  </div>
                  <Switch
                    id="email_updates"
                    checked={notificationPreferences.email_updates}
                    onCheckedChange={(checked) => handleNotificationChange('email_updates', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="task_assignments">Task Assignments</Label>
                    <p className="text-sm text-muted-foreground">When tasks are assigned to you</p>
                  </div>
                  <Switch
                    id="task_assignments"
                    checked={notificationPreferences.task_assignments}
                    onCheckedChange={(checked) => handleNotificationChange('task_assignments', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="deadline_reminders">Deadline Reminders</Label>
                    <p className="text-sm text-muted-foreground">Upcoming deadlines and due dates</p>
                  </div>
                  <Switch
                    id="deadline_reminders"
                    checked={notificationPreferences.deadline_reminders}
                    onCheckedChange={(checked) => handleNotificationChange('deadline_reminders', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="security_alerts">Security Alerts</Label>
                    <p className="text-sm text-muted-foreground">Security-related notifications</p>
                  </div>
                  <Switch
                    id="security_alerts"
                    checked={notificationPreferences.security_alerts}
                    onCheckedChange={(checked) => handleNotificationChange('security_alerts', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="department_announcements">Department Announcements</Label>
                    <p className="text-sm text-muted-foreground">Updates from your department</p>
                  </div>
                  <Switch
                    id="department_announcements"
                    checked={notificationPreferences.department_announcements}
                    onCheckedChange={(checked) => handleNotificationChange('department_announcements', checked)}
                  />
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start space-x-2">
                  <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900">Important</h4>
                    <p className="text-sm text-blue-800">
                      Security alerts are strongly recommended to stay informed about account security.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button variant="outline" onClick={previousStep}>
            Previous
          </Button>
          <Button onClick={handleContinue}>
            Continue Setup
          </Button>
        </div>
      </div>
    </div>
  );
};